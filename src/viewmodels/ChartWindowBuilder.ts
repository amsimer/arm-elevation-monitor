import type { ElevationSample } from "../models/types/ElevationSample";

/** What the elevation chart shows (F-01): the samples and the time span. */
export interface ChartWindow {
  /** Samples inside the window, oldest first. */
  samples: readonly ElevationSample[];
  /** First sample of the measurement: the axis counts seconds from here (like the CSV's time_s). */
  originMs: number;
  /** Time at the chart's left edge (sensor ms). */
  startMs: number;
  /** Time at the chart's right edge (sensor ms). */
  endMs: number;
}

/** Live chart span: a whole slow 10 s motion fits on screen. */
export const LIVE_CHART_WINDOW_MS = 10_000;
/**
 * Minimum sample time between two live chart updates. The numbers update on
 * every sample (50 Hz); redrawing the chart 10× per second looks just as
 * smooth and costs a fifth of the work.
 */
export const CHART_REFRESH_INTERVAL_MS = 100;

/**
 * Decides what the elevation chart shows (F-01): the last 10 s while
 * measuring, refreshed every 100 ms of sample time, and the whole recording
 * after Stop. Split out of MeasurementViewModel (M6) so the ViewModel only
 * coordinates. Stateful: use one instance per ViewModel and call reset()
 * when a new measurement starts.
 */
export class ChartWindowBuilder {
  /** Index of the oldest sample still inside the live window. */
  private liveWindowStartIndex = 0;
  /** Sample time of the last live window; null before the first one. */
  private lastChartUpdateMs: number | null = null;

  /** Forgets the previous measurement's window position and refresh time. */
  reset(): void {
    this.liveWindowStartIndex = 0;
    this.lastChartUpdateMs = null;
  }

  /**
   * The last 10 s of `samples` (all samples of the measurement, oldest
   * first), or null when less than 100 ms of sample time has passed since the
   * last window. The line grows from the left edge until 10 s are filled,
   * then scrolls.
   */
  buildLiveWindowIfDue(
    samples: readonly ElevationSample[],
  ): ChartWindow | null {
    if (samples.length === 0) return null;
    const latestMs = samples[samples.length - 1].timestampMs;
    if (
      this.lastChartUpdateMs !== null &&
      latestMs - this.lastChartUpdateMs < CHART_REFRESH_INTERVAL_MS
    ) {
      return null;
    }
    this.lastChartUpdateMs = latestMs;

    const originMs = samples[0].timestampMs;
    const startMs = Math.max(originMs, latestMs - LIVE_CHART_WINDOW_MS);
    // Samples are in time order, so the window's start only moves forward:
    // advance past the samples that left it instead of searching every time.
    while (
      this.liveWindowStartIndex < samples.length - 1 &&
      samples[this.liveWindowStartIndex].timestampMs < startMs
    ) {
      this.liveWindowStartIndex++;
    }
    return {
      samples: samples.slice(this.liveWindowStartIndex),
      originMs,
      startMs,
      endMs: startMs + LIVE_CHART_WINDOW_MS,
    };
  }

  /** All of `samples`, first to last timestamp; null when there are none. */
  buildFullWindow(samples: readonly ElevationSample[]): ChartWindow | null {
    if (samples.length === 0) return null;
    const originMs = samples[0].timestampMs;
    return {
      samples: samples.slice(),
      originMs,
      startMs: originMs,
      endMs: samples[samples.length - 1].timestampMs,
    };
  }
}
