/**
 * Filter factor α for Algorithm 1 (SPEC OQ-03). At 50 Hz (20 ms per sample)
 * the time constant is ≈ 20 ms · (1 − α) / α ≈ 180 ms, so a step settles to
 * 95% in ≈ 0.55 s: very smooth, but it lags on the quick 1 s 0°→90°→0°
 * motion and lowers its peak. Chosen on the iPhone over 0.2 and 0.3
 * (2026-12-04): the reading flickers least, so changes in the angle are easy
 * to follow. Kept after the exported slow/quick plots at M4 (2026-12-05).
 */
export const DEFAULT_EWMA_ALPHA = 0.1;

/**
 * Algorithm 1 smoothing (B-03): an exponentially weighted moving average.
 *
 * EWMA: y(n) = α·x(n) + (1 − α)·y(n − 1)
 *
 * The first input seeds the filter (y(0) = x(0)), so the output does not
 * ramp up from 0° when a measurement starts with the arm already raised.
 * Inputs must be finite: ElevationProcessor drops invalid samples before
 * they reach the filter.
 */
export class EwmaFilter {
  /** y(n − 1); null until the first input (or after reset()). */
  private previousOutput: number | null = null;

  /**
   * @param alpha filter factor α, 0 < α ≤ 1 (α = 1: no filtering;
   *              α = 0 would freeze the output, so it is rejected).
   * @throws RangeError if α is outside (0, 1] or not a number.
   */
  constructor(private readonly alpha: number = DEFAULT_EWMA_ALPHA) {
    if (!(alpha > 0 && alpha <= 1)) {
      throw new RangeError(`EWMA alpha must be in (0, 1], got ${alpha}.`);
    }
  }

  /**
   * Adds one input x(n) and returns the filtered output y(n).
   * @param input x(n), e.g. the raw elevation angle in degrees.
   */
  filter(input: number): number {
    const output =
      this.previousOutput === null
        ? input
        : this.alpha * input + (1 - this.alpha) * this.previousOutput;
    this.previousOutput = output;
    return output;
  }

  /** Forgets y(n − 1), so the next input seeds the filter again. */
  reset(): void {
    this.previousOutput = null;
  }
}
