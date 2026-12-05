import { Accelerometer, Gyroscope } from "expo-sensors";

import {
  INTERNAL_SAMPLE_INTERVAL_MS,
  InternalSensorSource,
} from "@/models/sensors/InternalSensorSource";
import type { SensorSample } from "@/models/types/SensorSample";

jest.mock("expo-sensors", () => {
  const mockSensor = () => ({
    isAvailableAsync: jest.fn(),
    requestPermissionsAsync: jest.fn(),
    setUpdateInterval: jest.fn(),
    addListener: jest.fn(),
  });
  return { Accelerometer: mockSensor(), Gyroscope: mockSensor() };
});

type Measurement = { x: number; y: number; z: number; timestamp: number };

const mockAccelerometer = jest.mocked(Accelerometer);
const mockGyroscope = jest.mocked(Gyroscope);
const removeAccelerometerSubscription = jest.fn();
const removeGyroscopeSubscription = jest.fn();
let emitAcceleration: (m: Measurement) => void;
let emitRotation: (m: Measurement) => void;

beforeEach(() => {
  jest.clearAllMocks();
  for (const sensor of [mockAccelerometer, mockGyroscope]) {
    sensor.isAvailableAsync.mockResolvedValue(true);
    sensor.requestPermissionsAsync.mockResolvedValue({
      granted: true,
    } as never);
  }
  mockAccelerometer.addListener.mockImplementation((listener) => {
    emitAcceleration = listener;
    return { remove: removeAccelerometerSubscription };
  });
  mockGyroscope.addListener.mockImplementation((listener) => {
    emitRotation = listener;
    return { remove: removeGyroscopeSubscription };
  });
});

describe("InternalSensorSource", () => {
  // I1
  test("start_setsTwentyMsInterval_andMapsMeasurementsToSensorSample", async () => {
    const samples: SensorSample[] = [];
    await new InternalSensorSource().start((s) => samples.push(s));

    expect(INTERNAL_SAMPLE_INTERVAL_MS).toBe(20);
    expect(mockAccelerometer.setUpdateInterval).toHaveBeenCalledWith(20);
    expect(mockGyroscope.setUpdateInterval).toHaveBeenCalledWith(20);

    emitRotation({ x: 0.5, y: -0.25, z: 1.5, timestamp: 12.49 });
    emitAcceleration({ x: 0.1, y: -0.9, z: 0.2, timestamp: 12.5 });
    expect(samples).toEqual([
      {
        timestampMs: 12500,
        accelerationG: { x: 0.1, y: -0.9, z: 0.2 },
        angularVelocityRadPerSec: { x: 0.5, y: -0.25, z: 1.5 },
      },
    ]);
  });

  // I2
  test("stop_removesBothSubscriptions_andIsNoOpWhenNotStarted", async () => {
    const source = new InternalSensorSource();
    expect(() => source.stop()).not.toThrow();
    expect(removeAccelerometerSubscription).not.toHaveBeenCalled();
    expect(removeGyroscopeSubscription).not.toHaveBeenCalled();

    await source.start(jest.fn());
    source.stop();
    expect(removeAccelerometerSubscription).toHaveBeenCalledTimes(1);
    expect(removeGyroscopeSubscription).toHaveBeenCalledTimes(1);
  });

  // I3
  test.each([
    { label: "accelerometer", sensor: mockAccelerometer },
    { label: "gyroscope", sensor: mockGyroscope },
  ])(
    "start_whenSensorUnavailable_rejectsWithUnavailable ($label)",
    async ({ sensor }) => {
      sensor.isAvailableAsync.mockResolvedValue(false);

      await expect(
        new InternalSensorSource().start(jest.fn()),
      ).rejects.toMatchObject({ kind: "unavailable" });
      expect(mockAccelerometer.addListener).not.toHaveBeenCalled();
      expect(mockGyroscope.addListener).not.toHaveBeenCalled();
    },
  );

  // I4
  test.each([
    { label: "accelerometer", sensor: mockAccelerometer },
    { label: "gyroscope", sensor: mockGyroscope },
  ])(
    "start_whenPermissionDenied_rejectsWithPermissionDenied ($label)",
    async ({ sensor }) => {
      sensor.requestPermissionsAsync.mockResolvedValue({
        granted: false,
      } as never);

      await expect(
        new InternalSensorSource().start(jest.fn()),
      ).rejects.toMatchObject({ kind: "permissionDenied" });
      expect(mockAccelerometer.addListener).not.toHaveBeenCalled();
      expect(mockGyroscope.addListener).not.toHaveBeenCalled();
    },
  );

  // I5
  test("start_pairsEachAccelerationWithLatestRotation_dropsBeforeFirstRotation", async () => {
    const samples: SensorSample[] = [];
    await new InternalSensorSource().start((s) => samples.push(s));

    emitAcceleration({ x: 0, y: -1, z: 0, timestamp: 1.0 });
    expect(samples).toHaveLength(0); // no gyroscope reading yet

    emitRotation({ x: 1, y: 0, z: 0, timestamp: 1.01 });
    emitRotation({ x: 2, y: 0, z: 0, timestamp: 1.015 });
    emitAcceleration({ x: 0, y: -1, z: 0, timestamp: 1.02 });
    expect(samples).toHaveLength(1);
    expect(samples[0].timestampMs).toBeCloseTo(1020);
    expect(samples[0].angularVelocityRadPerSec).toEqual({ x: 2, y: 0, z: 0 });
  });

  // I6
  test("start_calledTwiceWhileStarting_subscribesOnce", async () => {
    const source = new InternalSensorSource();
    // Second call before the first has finished its availability check.
    await Promise.all([source.start(jest.fn()), source.start(jest.fn())]);

    expect(mockAccelerometer.addListener).toHaveBeenCalledTimes(1);
    expect(mockGyroscope.addListener).toHaveBeenCalledTimes(1);
  });

  // I7
  test("stop_duringPendingStart_neverSubscribes", async () => {
    const source = new InternalSensorSource();
    const pendingStart = source.start(jest.fn());
    source.stop(); // while start() is still checking
    await pendingStart;

    expect(mockAccelerometer.addListener).not.toHaveBeenCalled();
    expect(mockGyroscope.addListener).not.toHaveBeenCalled();
  });
});
