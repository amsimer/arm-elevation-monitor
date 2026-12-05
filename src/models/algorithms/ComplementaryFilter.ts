/**
 * Filter factor α for Algorithm 2 (SPEC OQ-04): the weight of the
 * acceleration angle. At 50 Hz (20 ms per sample) the time constant is
 * ≈ 20 ms · (1 − α) / α ≈ 1 s: within one quick 0°→90°→0° motion the
 * gyroscope dominates (no lag, full peak), while over a few seconds the
 * acceleration angle pulls back any gyro drift. A gyro bias of ~1°/s leaves
 * only ~1° of error. Kept after the exported slow/quick plots at M4
 * (2026-12-05).
 */
export const DEFAULT_COMPLEMENTARY_ALPHA = 0.02;

/**
 * Longest time step (in seconds) the gyro rate is integrated over. A longer
 * gap (samples dropped, app paused) means y(n − 1) is no longer the current
 * angle, so the filter reseeds from the acceleration angle instead of
 * turning one stale rate into a large jump.
 */
export const MAX_GYRO_STEP_SECONDS = 0.5;

const MS_PER_SECOND = 1000;

/**
 * Algorithm 2 sensor fusion (B-04): a complementary filter.
 *
 * y(n) = α·x₁(n) + (1 − α)·x₂(n)
 *   x₁(n) = elevation angle from the linear acceleration
 *   x₂(n) = y(n − 1) + elevationRate·Δt   (angle integrated from the gyroscope)
 *
 * Δt comes from the samples' own timestamps (SPEC OQ-02), never the nominal
 * 20 ms. The first input seeds the filter (y(0) = x₁(0)), as in EwmaFilter.
 * Inputs must be finite: ElevationProcessor drops invalid samples first.
 */
export class ComplementaryFilter {
  /** y(n − 1); null until the first input (or after reset()). */
  private previousOutput: number | null = null;
  /** Timestamp of y(n − 1), in milliseconds. */
  private previousTimestampMs = 0;

  /**
   * @param alpha filter factor α, 0 < α ≤ 1 (α = 1: acceleration only;
   *              α = 0 would never correct gyro drift, so it is rejected).
   * @throws RangeError if α is outside (0, 1] or not a number.
   */
  constructor(private readonly alpha: number = DEFAULT_COMPLEMENTARY_ALPHA) {
    if (!(alpha > 0 && alpha <= 1)) {
      throw new RangeError(
        `Complementary alpha must be in (0, 1], got ${alpha}.`,
      );
    }
  }

  /**
   * Adds one sample and returns the fused output y(n).
   * @param accelerationAngleDegrees x₁(n), the angle from acceleration.
   * @param elevationRateDegPerSec rate of change of the angle from the gyroscope.
   * @param timestampMs time of the sample, in milliseconds.
   */
  filter(
    accelerationAngleDegrees: number,
    elevationRateDegPerSec: number,
    timestampMs: number,
  ): number {
    const previousOutput = this.previousOutput;
    const stepSeconds =
      (timestampMs - this.previousTimestampMs) / MS_PER_SECOND;

    let output: number;
    if (
      previousOutput !== null &&
      stepSeconds > 0 &&
      stepSeconds <= MAX_GYRO_STEP_SECONDS
    ) {
      const gyroAngleDegrees =
        previousOutput + elevationRateDegPerSec * stepSeconds; // x₂(n)
      output =
        this.alpha * accelerationAngleDegrees +
        (1 - this.alpha) * gyroAngleDegrees;
    } else {
      // Seed: first sample, after reset(), or Δt unusable (≤ 0 or a gap).
      output = accelerationAngleDegrees;
    }

    this.previousOutput = output;
    this.previousTimestampMs = timestampMs;
    return output;
  }

  /** Forgets y(n − 1), so the next input seeds the filter again. */
  reset(): void {
    this.previousOutput = null;
  }
}
