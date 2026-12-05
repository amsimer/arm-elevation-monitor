import { ElevationProcessor } from "@/models/algorithms/ElevationProcessor";
import type { CsvExporter } from "@/models/export/CsvExporter";
import { SensorError } from "@/models/sensors/SensorError";
import type {
  SampleListener,
  SensorSource,
} from "@/models/sensors/SensorSource";
import { MeasurementViewModel } from "@/viewmodels/MeasurementViewModel";
import { START_ERROR_TEXT } from "@/viewmodels/StartErrorText";

/** A controllable fake sensor: tests decide when start() settles and emit samples. */
class FakeSensorSource implements SensorSource {
  readonly sensorName = "fake";
  listener: SampleListener | null = null;
  stop = jest.fn();
  isAvailable = jest.fn(async () => true);
  startImpl: () => Promise<void> = async () => {};

  async start(onSample: SampleListener): Promise<void> {
    this.listener = onSample;
    await this.startImpl();
  }

  emitAccelerationG(x: number, y: number, z: number, timestampMs = 0) {
    this.listener?.({
      timestampMs,
      accelerationG: { x, y, z },
      angularVelocityRadPerSec: { x: 0, y: 0, z: 0 },
    });
  }
}

let source: FakeSensorSource;
let exporter: { exportRecording: jest.Mock<Promise<void>> };
let viewModel: MeasurementViewModel;

beforeEach(() => {
  source = new FakeSensorSource();
  // No file or share sheet in tests: the fake only records what it receives.
  exporter = { exportRecording: jest.fn(async () => {}) };
  viewModel = new MeasurementViewModel(
    source,
    new ElevationProcessor(),
    exporter as CsvExporter,
  );
});

describe("MeasurementViewModel", () => {
  // M1
  test("start_thenSample_measuringWithCurrentAngle", async () => {
    await viewModel.start();
    expect(viewModel.state.status).toBe("measuring");

    source.emitAccelerationG(1, 0, 0);
    expect(viewModel.state.latestElevation?.rawAngleDegrees).toBeCloseTo(90);
    // The first sample seeds both filters, so Algorithms 1 and 2 equal raw.
    expect(viewModel.state.latestElevation?.ewmaAngleDegrees).toBeCloseTo(90);
    expect(
      viewModel.state.latestElevation?.complementaryAngleDegrees,
    ).toBeCloseTo(90);
  });

  // M2
  test("stop_stopsSourceAndIgnoresLaterSamples", async () => {
    await viewModel.start();
    source.emitAccelerationG(0, -1, 0);
    viewModel.stop();

    expect(source.stop).toHaveBeenCalled();
    expect(viewModel.state.status).toBe("stopped");

    source.emitAccelerationG(1, 0, 0);
    expect(viewModel.state.latestElevation?.rawAngleDegrees).toBeCloseTo(0);
  });

  // M3 (M6: text chosen by the ViewModel from SensorError.kind)
  test.each([
    {
      error: new SensorError("permissionDenied", "developer text"),
      expected: START_ERROR_TEXT.permissionDenied,
    },
    {
      error: new SensorError("unavailable", "developer text"),
      expected: START_ERROR_TEXT.unavailable,
    },
    { error: new Error("boom"), expected: START_ERROR_TEXT.unknown },
  ])(
    "start_whenSourceRejects_setsErrorTextForKind ($expected.title)",
    async ({ error, expected }) => {
      source.startImpl = async () => {
        throw error;
      };
      await viewModel.start();

      expect(viewModel.state.status).toBe("error");
      expect(viewModel.state.startError).toEqual(expected);
    },
  );

  // M4 (M6: no sample arrived, so "noData")
  test("stop_duringPendingStart_endsNoDataWithSensorStopped", async () => {
    let finishStart!: () => void;
    source.startImpl = () =>
      new Promise<void>((resolve) => {
        finishStart = resolve;
      });

    const pendingStart = viewModel.start();
    viewModel.stop();
    source.stop.mockClear();
    finishStart();
    await pendingStart;

    expect(viewModel.state.status).toBe("noData");
    expect(source.stop).toHaveBeenCalledTimes(1);
  });

  // M5
  test("start_again_resetsFilterAndClearsLatestElevation", async () => {
    await viewModel.start();
    source.emitAccelerationG(0, -1, 0); // 0°
    viewModel.stop();

    const pendingStart = viewModel.start();
    expect(viewModel.state.latestElevation).toBeNull();
    await pendingStart;

    source.emitAccelerationG(1, 0, 0); // 90°
    // Exactly 90 (seeded): the old measurement's 0° does not drag the new one.
    expect(viewModel.state.latestElevation?.ewmaAngleDegrees).toBeCloseTo(90);
  });

  // M6
  test("stop_afterSamples_exportsRecordingWithAllSamplesInOrder", async () => {
    await viewModel.start();
    source.emitAccelerationG(0, -1, 0); // 0°
    source.emitAccelerationG(1, 0, 0); // 90°
    const lastElevation = viewModel.state.latestElevation;
    viewModel.stop();
    expect(viewModel.state.canExport).toBe(true);

    await viewModel.exportRecording();

    expect(exporter.exportRecording).toHaveBeenCalledTimes(1);
    const recording = exporter.exportRecording.mock.calls[0][0];
    expect(recording.sensorName).toBe("fake");
    expect(recording.samples).toHaveLength(2);
    expect(recording.samples[0].rawAngleDegrees).toBeCloseTo(0);
    // The saved values are exactly what the processor produced (both algorithms).
    expect(recording.samples[1]).toEqual(lastElevation);
  });

  // M7
  test("exportRecording_whenEmptyOrMeasuring_doesNotExport", async () => {
    await viewModel.start();
    viewModel.stop();
    expect(viewModel.state.status).toBe("noData");
    expect(viewModel.state.canExport).toBe(false);
    await viewModel.exportRecording();

    await viewModel.start();
    source.emitAccelerationG(1, 0, 0);
    await viewModel.exportRecording(); // still measuring

    expect(exporter.exportRecording).not.toHaveBeenCalled();
  });

  // M8
  test("exportRecording_whenExporterRejects_setsErrorAndAllowsRetry", async () => {
    exporter.exportRecording.mockRejectedValueOnce(new Error("disk full"));
    await viewModel.start();
    source.emitAccelerationG(1, 0, 0);
    viewModel.stop();

    await viewModel.exportRecording();

    expect(viewModel.state.exportErrorMessage).not.toBeNull();
    expect(viewModel.state.isExporting).toBe(false);
    expect(viewModel.state.canExport).toBe(true);
  });

  /** Emits a 90° sample every 100 ms from 0 to 12 000 ms (121 samples). */
  function emitTwelveSeconds() {
    for (let timestampMs = 0; timestampMs <= 12000; timestampMs += 100) {
      source.emitAccelerationG(1, 0, 0, timestampMs);
    }
  }

  // M9
  test("chartWindow_updatesOnlyEvery100MsOfSampleTime", async () => {
    await viewModel.start();
    expect(viewModel.state.chartWindow).toBeNull();

    source.emitAccelerationG(1, 0, 0, 0);
    const firstWindow = viewModel.state.chartWindow;
    expect(firstWindow?.samples).toHaveLength(1);

    source.emitAccelerationG(1, 0, 0, 50);
    expect(viewModel.state.chartWindow).toBe(firstWindow); // not redrawn

    source.emitAccelerationG(1, 0, 0, 100);
    expect(viewModel.state.chartWindow).not.toBe(firstWindow);
    expect(viewModel.state.chartWindow?.samples).toHaveLength(3);
  });

  // M10
  test("chartWindow_whileMeasuring_showsOnlyTheLast10Seconds", async () => {
    await viewModel.start();
    emitTwelveSeconds();

    const chartWindow = viewModel.state.chartWindow;
    expect(chartWindow?.originMs).toBe(0);
    expect(chartWindow?.startMs).toBe(2000);
    expect(chartWindow?.endMs).toBe(12000);
    expect(chartWindow?.samples[0].timestampMs).toBeGreaterThanOrEqual(2000);
  });

  // M11
  test("chartWindow_afterStop_showsTheWholeRecording", async () => {
    await viewModel.start();
    emitTwelveSeconds();
    viewModel.stop();

    const chartWindow = viewModel.state.chartWindow;
    expect(chartWindow?.samples).toHaveLength(121);
    expect(chartWindow?.startMs).toBe(0);
    expect(chartWindow?.endMs).toBe(12000);
  });

  // M12
  test("start_afterError_retriesAndMeasures", async () => {
    source.startImpl = async () => {
      throw new SensorError("unavailable", "developer text");
    };
    await viewModel.start();
    expect(viewModel.state.status).toBe("error");

    source.startImpl = async () => {}; // "Try again" succeeds
    await viewModel.start();

    expect(viewModel.state.status).toBe("measuring");
    expect(viewModel.state.startError).toBeNull();
    source.emitAccelerationG(1, 0, 0);
    expect(viewModel.state.latestElevation?.rawAngleDegrees).toBeCloseTo(90);
  });
});
