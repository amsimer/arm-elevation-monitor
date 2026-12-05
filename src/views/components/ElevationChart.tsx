import { memo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { G, Line, Path, Text as SvgText } from "react-native-svg";

import type { ElevationSample } from "@/models/types/ElevationSample";
import {
  buildLinePath,
  CHART_MAX_ANGLE_DEGREES,
  CHART_MIN_ANGLE_DEGREES,
  type AngleSelector,
} from "@/utils/buildLinePath";
import type { ChartWindow } from "@/viewmodels/ChartWindowBuilder";

const GRID_ANGLES_DEGREES = [0, 45, 90, 135, 180];
/** Room for the angle labels (left) and the time labels (bottom). */
const PLOT_LEFT = 36;
const PLOT_RIGHT = 8;
const PLOT_TOP = 8;
const PLOT_BOTTOM = 20;

interface Series {
  label: string;
  color: string;
  strokeWidth: number;
  selectAngle: AngleSelector;
}

/** Raw first so it is drawn behind the two algorithms. */
const SERIES: Series[] = [
  {
    label: "Raw",
    color: "#9E9E9E",
    strokeWidth: 1,
    selectAngle: (sample: ElevationSample) => sample.rawAngleDegrees,
  },
  {
    label: "Alg 1 · EWMA",
    color: "#208AEF",
    strokeWidth: 2,
    selectAngle: (sample: ElevationSample) => sample.ewmaAngleDegrees,
  },
  {
    label: "Alg 2 · Complementary",
    color: "#EF6C00",
    strokeWidth: 2,
    selectAngle: (sample: ElevationSample) => sample.complementaryAngleDegrees,
  },
];

/**
 * Elevation graph (F-01): raw angle, Algorithm 1 and Algorithm 2 over time on
 * a fixed 0–180° axis. Shows whatever window the ViewModel publishes — the
 * last 10 s live, the whole recording after Stop. Wrapped in `memo`, so the
 * 50 Hz re-renders of the numbers skip the chart until the window changes
 * (~10× per second).
 */
export const ElevationChart = memo(function ElevationChart({
  chartWindow,
  height = 220,
}: {
  chartWindow: ChartWindow | null;
  height?: number;
}) {
  const [width, setWidth] = useState(0);
  const plotWidth = Math.max(0, width - PLOT_LEFT - PLOT_RIGHT);
  const plotHeight = height - PLOT_TOP - PLOT_BOTTOM;
  const toY = (angleDegrees: number) =>
    plotHeight -
    ((angleDegrees - CHART_MIN_ANGLE_DEGREES) /
      (CHART_MAX_ANGLE_DEGREES - CHART_MIN_ANGLE_DEGREES)) *
      plotHeight;

  // Null only while starting or before the first sample: the error and
  // no-data states replace the chart with a panel.
  return (
    <View accessibilityLabel="Elevation graph">
      <View
        style={{ height }}
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      >
        {width > 0 && (
          <Svg width={width} height={height}>
            <G transform={`translate(${PLOT_LEFT}, ${PLOT_TOP})`}>
              {GRID_ANGLES_DEGREES.map((angle) => (
                <G key={angle}>
                  <Line
                    x1={0}
                    x2={plotWidth}
                    y1={toY(angle)}
                    y2={toY(angle)}
                    stroke="#E0E0E0"
                    strokeWidth={1}
                  />
                  <SvgText
                    x={-6}
                    y={toY(angle) + 4}
                    fontSize={11}
                    fill="#666"
                    textAnchor="end"
                  >
                    {`${angle}°`}
                  </SvgText>
                </G>
              ))}
              {chartWindow === null ? (
                <SvgText
                  x={plotWidth / 2}
                  y={plotHeight / 2}
                  fontSize={14}
                  fill="#999"
                  textAnchor="middle"
                >
                  Waiting for data…
                </SvgText>
              ) : (
                <>
                  {SERIES.map((series) => (
                    <Path
                      key={series.label}
                      d={buildLinePath(
                        chartWindow.samples,
                        series.selectAngle,
                        chartWindow,
                        { width: plotWidth, height: plotHeight },
                      )}
                      stroke={series.color}
                      strokeWidth={series.strokeWidth}
                      strokeLinejoin="round"
                      fill="none"
                    />
                  ))}
                  <SvgText
                    x={0}
                    y={plotHeight + 15}
                    fontSize={11}
                    fill="#666"
                    textAnchor="start"
                  >
                    {formatSeconds(chartWindow.startMs - chartWindow.originMs)}
                  </SvgText>
                  <SvgText
                    x={plotWidth}
                    y={plotHeight + 15}
                    fontSize={11}
                    fill="#666"
                    textAnchor="end"
                  >
                    {formatSeconds(chartWindow.endMs - chartWindow.originMs)}
                  </SvgText>
                </>
              )}
            </G>
          </Svg>
        )}
      </View>
      <View style={styles.legend}>
        {SERIES.map((series) => (
          <View key={series.label} style={styles.legendItem}>
            <View
              style={[styles.legendSwatch, { backgroundColor: series.color }]}
            />
            <Text style={styles.legendText}>{series.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
});

/** Seconds from the first sample, like the CSV's time_s column. */
function formatSeconds(durationMs: number): string {
  return `${(durationMs / 1000).toFixed(1)} s`;
}

const styles = StyleSheet.create({
  legend: {
    flexDirection: "row",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: 12,
  },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  legendSwatch: { width: 14, height: 3, borderRadius: 2 },
  legendText: { fontSize: 12, color: "#666" },
});
