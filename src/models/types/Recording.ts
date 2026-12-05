import type { ElevationSample } from "./ElevationSample";

/**
 * All elevation samples of one measurement (B-05): raw angle, Algorithm 1 and
 * Algorithm 2 with their timestamps, in arrival order. Lives in memory only;
 * a new measurement starts a new Recording (SPEC OQ-12).
 */
export class Recording {
  private readonly recordedSamples: ElevationSample[] = [];

  /**
   * @param sensorName Sensor that produced the samples (SensorSource.sensorName).
   * @param startedAt Wall-clock time the measurement was started (used in the
   *   file name; sensor timestamps are device uptime, not clock time).
   */
  constructor(
    readonly sensorName: string,
    readonly startedAt: Date,
  ) {}

  /** Appends one sample; samples are assumed valid (the processor drops bad ones). */
  add(sample: ElevationSample): void {
    this.recordedSamples.push(sample);
  }

  /** The recorded samples, oldest first. */
  get samples(): readonly ElevationSample[] {
    return this.recordedSamples;
  }

  /** True until the first sample is added. */
  get isEmpty(): boolean {
    return this.recordedSamples.length === 0;
  }
}
