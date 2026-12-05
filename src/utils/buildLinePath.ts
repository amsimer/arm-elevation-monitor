import type { ElevationSample } from "../models/types/ElevationSample";

/** Lowest angle on the chart's fixed y-axis (arm straight down). */
export const CHART_MIN_ANGLE_DEGREES = 0;
/** Highest angle on the chart's fixed y-axis (arm straight up). */
export const CHART_MAX_ANGLE_DEGREES = 180;

/** The time span shown across the chart width, in sensor milliseconds. */
export interface ChartTimeRange {
  startMs: number;
  endMs: number;
}

/** Drawing area in pixels. */
export interface ChartSize {
  width: number;
  height: number;
}

/** Picks one series (raw, Algorithm 1 or Algorithm 2) from a sample. */
export type AngleSelector = (sample: ElevationSample) => number;

/**
 * Builds an SVG path ("M x,y L x,y …") for one series of the elevation chart
 * (F-01). Time maps to x across `timeRange`; the angle maps to y on a fixed
 * 0–180° axis, inverted because SVG y grows downwards. Angles outside the axis
 * are drawn at its edge.
 *
 * When there are more samples than two per pixel column (a long recording
 * after Stop), only each column's lowest and highest sample is kept, in time
 * order: the line looks the same, the drawing cost stays bounded by the width,
 * and short peaks (the quick 1 s motion) are not lost.
 *
 * @returns "" when there is nothing to draw (no samples or no size yet).
 */
export function buildLinePath(
  samples: readonly ElevationSample[],
  selectAngle: AngleSelector,
  timeRange: ChartTimeRange,
  size: ChartSize,
): string {
  if (samples.length === 0 || size.width <= 0 || size.height <= 0) return "";

  const durationMs = timeRange.endMs - timeRange.startMs;
  // A single-sample window has no duration: draw at the left edge, not NaN.
  const toX = (timestampMs: number) =>
    durationMs > 0
      ? ((timestampMs - timeRange.startMs) / durationMs) * size.width
      : 0;
  const toY = (angleDegrees: number) => {
    const clamped = Math.min(
      CHART_MAX_ANGLE_DEGREES,
      Math.max(CHART_MIN_ANGLE_DEGREES, angleDegrees),
    );
    const fraction =
      (clamped - CHART_MIN_ANGLE_DEGREES) /
      (CHART_MAX_ANGLE_DEGREES - CHART_MIN_ANGLE_DEGREES);
    return size.height - fraction * size.height;
  };

  const kept =
    samples.length > 2 * size.width
      ? keepMinMaxPerColumn(samples, selectAngle, toX, size.width)
      : samples;

  const points = kept.map(
    (sample) =>
      `${round(toX(sample.timestampMs))},${round(toY(selectAngle(sample)))}`,
  );
  return `M${points.join(" L")}`;
}

/**
 * Keeps, for every pixel column, the samples with the lowest and the highest
 * angle, in their original (time) order. Samples must be in time order.
 */
function keepMinMaxPerColumn(
  samples: readonly ElevationSample[],
  selectAngle: AngleSelector,
  toX: (timestampMs: number) => number,
  width: number,
): ElevationSample[] {
  const kept: ElevationSample[] = [];
  let column = -1;
  let minIndex = 0;
  let maxIndex = 0;
  const flushColumn = () => {
    if (column < 0) return;
    kept.push(samples[Math.min(minIndex, maxIndex)]);
    if (minIndex !== maxIndex) kept.push(samples[Math.max(minIndex, maxIndex)]);
  };

  samples.forEach((sample, index) => {
    const sampleColumn = Math.min(
      width - 1,
      Math.max(0, Math.floor(toX(sample.timestampMs))),
    );
    if (sampleColumn !== column) {
      flushColumn();
      column = sampleColumn;
      minIndex = index;
      maxIndex = index;
      return;
    }
    const angle = selectAngle(sample);
    if (angle < selectAngle(samples[minIndex])) minIndex = index;
    if (angle > selectAngle(samples[maxIndex])) maxIndex = index;
  });
  flushColumn();
  return kept;
}

/** Two decimals are far below a pixel and keep the path string short. */
function round(value: number): number {
  return Math.round(value * 100) / 100;
}
