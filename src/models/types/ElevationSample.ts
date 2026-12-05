/** The arm elevation computed from one SensorSample. */
export interface ElevationSample {
  /** Time of the underlying sensor measurement, in milliseconds. */
  timestampMs: number;
  /**
   * Unfiltered elevation from acceleration only, in degrees:
   * 0° = arm along the body, 90° = arm horizontal.
   */
  rawAngleDegrees: number;
  /** Algorithm 1: the raw angle smoothed by the EWMA filter, in degrees. */
  ewmaAngleDegrees: number;
  /**
   * Algorithm 2: the acceleration angle fused with the integrated gyroscope
   * rate by the complementary filter, in degrees.
   */
  complementaryAngleDegrees: number;
}
