import { ElevationProcessor } from "../models/algorithms/ElevationProcessor";
import { CsvExporter } from "../models/export/CsvExporter";
import { InternalSensorSource } from "../models/sensors/InternalSensorSource";
import type { SensorSource } from "../models/sensors/SensorSource";
import type { ElevationSample } from "../models/types/ElevationSample";
import { Recording } from "../models/types/Recording";
import type { SensorSample } from "../models/types/SensorSample";
import { ChartWindowBuilder, type ChartWindow } from "./ChartWindowBuilder";
import { ObservableViewModel } from "./ObservableViewModel";
import { toStartErrorText, type StartErrorText } from "./StartErrorText";

/**
 * Where the measurement is: the sensor is starting, samples are arriving,
 * stopped with data, stopped before any sample arrived ("noData"), or the
 * sensor could not start ("error"). Each one has its own designed screen state.
 */
export type MeasurementStatus =
  "starting" | "measuring" | "stopped" | "noData" | "error";

/** Everything the measurement screen renders. */
export interface MeasurementState {
  status: MeasurementStatus;
  /**
   * Latest raw angle plus Algorithm 1 and Algorithm 2 (one ElevationSample,
   * so adding an algorithm did not change the state); null until the first
   * valid sample of the current measurement.
   */
  latestElevation: ElevationSample | null;
  /** What to tell the user when status is "error"; null otherwise. */
  startError: StartErrorText | null;
  /** True after Stop when the recording holds at least one sample (B-06). */
  canExport: boolean;
  /** True while the CSV is being written and the share sheet is open. */
  isExporting: boolean;
  /** User-facing message when the last export failed; null otherwise. */
  exportErrorMessage: string | null;
  /**
   * The chart's data (F-01): the last 10 s while measuring (refreshed every
   * 100 ms of sample time), the whole recording after Stop; null until the
   * first sample.
   */
  chartWindow: ChartWindow | null;
}

const EXPORT_ERROR_MESSAGE =
  "The CSV could not be exported. Tap Export CSV to try again.";

/**
 * Runs one measurement (B-02, B-05, B-06): connects the sensor source to the
 * processor, exposes the live angle, keeps every sample in a Recording and
 * exports it after Stop. It coordinates only — the math lives in
 * ElevationProcessor, the sensor access in the SensorSource, the CSV format
 * in CsvExporter and the chart's window in ChartWindowBuilder.
 */
export class MeasurementViewModel extends ObservableViewModel<MeasurementState> {
  /**
   * Increases on every start/stop. A pending start() compares it after
   * awaiting, so a stop() pressed while starting wins (race guard, oral Q12).
   */
  private startToken = 0;
  /** The current measurement's samples; replaced by every start() (OQ-12). */
  private recording: Recording | null = null;
  private readonly chartWindowBuilder = new ChartWindowBuilder();

  constructor(
    private readonly sensorSource: SensorSource = new InternalSensorSource(),
    private readonly processor: ElevationProcessor = new ElevationProcessor(),
    private readonly exporter: CsvExporter = new CsvExporter(),
  ) {
    super({
      status: "starting",
      latestElevation: null,
      startError: null,
      canExport: false,
      isExporting: false,
      exportErrorMessage: null,
      chartWindow: null,
    });
  }

  /**
   * Starts a new measurement (also "Try again" and "Measure again"); on
   * failure moves to the "error" state with text chosen by the failure kind.
   */
  async start(): Promise<void> {
    const token = ++this.startToken;
    // A new measurement must not continue the previous one's filter state,
    // recording or chart.
    this.processor.reset();
    this.recording = new Recording(this.sensorSource.sensorName, new Date());
    this.chartWindowBuilder.reset();
    this.setState({
      status: "starting",
      latestElevation: null,
      startError: null,
      canExport: false,
      exportErrorMessage: null,
      chartWindow: null,
    });
    try {
      await this.sensorSource.start(this.handleSample);
    } catch (error) {
      if (token !== this.startToken) return;
      this.setState({ status: "error", startError: toStartErrorText(error) });
      return;
    }
    if (token !== this.startToken) {
      // stop() was called while the sensor was starting: undo the start.
      this.sensorSource.stop();
      return;
    }
    this.setState({ status: "measuring" });
  }

  /**
   * Stops the measurement. With data the last angle stays visible and the
   * chart shows the whole recording ("stopped"); without any ("noData").
   */
  stop(): void {
    this.startToken++;
    this.sensorSource.stop();
    if (this.state.status === "error") return;
    const hasData = this.recording !== null && !this.recording.isEmpty;
    this.setState({
      status: hasData ? "stopped" : "noData",
      canExport: hasData,
      chartWindow: this.chartWindowBuilder.buildFullWindow(
        this.recording?.samples ?? [],
      ),
    });
  }

  /**
   * Exports the stopped recording as CSV (B-06). Ignored unless export is
   * possible and no export is running (double taps); a failure keeps
   * canExport true so the user can retry.
   */
  async exportRecording(): Promise<void> {
    const recording = this.recording;
    if (!this.state.canExport || this.state.isExporting || !recording) return;
    this.setState({ isExporting: true, exportErrorMessage: null });
    try {
      await this.exporter.exportRecording(recording);
    } catch {
      this.setState({ exportErrorMessage: EXPORT_ERROR_MESSAGE });
    } finally {
      this.setState({ isExporting: false });
    }
  }

  /** Releases the sensor when the screen goes away. */
  dispose(): void {
    this.startToken++;
    this.sensorSource.stop();
  }

  private handleSample = (sample: SensorSample): void => {
    if (this.state.status !== "measuring" || this.recording === null) return;
    const elevation = this.processor.process(sample);
    if (elevation === null) return;
    this.recording.add(elevation);
    // One setState per sample: the chart window rides along when it is due.
    const chartWindow = this.chartWindowBuilder.buildLiveWindowIfDue(
      this.recording.samples,
    );
    this.setState(
      chartWindow
        ? { latestElevation: elevation, chartWindow }
        : { latestElevation: elevation },
    );
  };
}
