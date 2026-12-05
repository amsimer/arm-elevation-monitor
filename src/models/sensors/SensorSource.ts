import type { SensorSample } from "../types/SensorSample";

/** Callback that receives each new sample from a SensorSource. */
export type SampleListener = (sample: SensorSample) => void;

/**
 * Anything that delivers motion samples: the phone's internal sensors
 * (InternalSensorSource) or, from M7, the Polar sensor (PolarSensorSource).
 * Consumers depend only on this interface, so a new sensor means one new class.
 */
export interface SensorSource {
  /**
   * Short lowercase name of the sensor ("internal", "polar"); stored in the
   * Recording and used in the CSV file name.
   */
  readonly sensorName: string;

  /** Resolves to true if the sensor can be used on this device. */
  isAvailable(): Promise<boolean>;

  /**
   * Starts streaming samples to `onSample`.
   * Rejects with a SensorError if the sensor is unavailable or permission is denied.
   * Calling start() while already running has no effect.
   */
  start(onSample: SampleListener): Promise<void>;

  /** Stops streaming. Safe to call when not running. */
  stop(): void;
}
