import type { Vector3 } from "./Vector3";

/**
 * One raw motion reading, in the same shape for every sensor source
 * (internal phone sensors now, the Polar sensor in M7), so the processor
 * never needs to know where a sample came from.
 */
export interface SensorSample {
  /** Time of the measurement, in milliseconds. */
  timestampMs: number;
  /** Acceleration including gravity, in g (1 g = 9.81 m/s²). */
  accelerationG: Vector3;
  /**
   * Rotation rate from the gyroscope, in rad/s, in the same device axes as
   * accelerationG (right-hand rule: positive = counterclockwise when looking
   * from the tip of the axis toward the origin).
   */
  angularVelocityRadPerSec: Vector3;
}
