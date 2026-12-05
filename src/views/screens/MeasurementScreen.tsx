import { router } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  MeasurementViewModel,
  type MeasurementState,
  type MeasurementStatus,
} from "@/viewmodels/MeasurementViewModel";
import { ActionButton } from "@/views/components/ActionButton";
import { AngleReading, formatAngle } from "@/views/components/AngleReading";
import { ElevationChart } from "@/views/components/ElevationChart";
import { StatePanel } from "@/views/components/StatePanel";
import { useViewModelState } from "@/views/hooks/useViewModelState";
import { COLORS, FONT_SIZES, SPACING } from "@/views/theme";

/** A Record, so TypeScript refuses to compile until every status has its text. */
const STATUS_TEXT: Record<MeasurementStatus, string> = {
  starting: "Starting sensor…",
  measuring: "Measuring",
  stopped: "Stopped",
  noData: "No data",
  error: "Could not start",
};

/**
 * One measurement: while starting/measuring the graph (F-01), Algorithm 1 and
 * 2 and the raw angle with a Stop button (B-02); after Stop the whole graph
 * with Export CSV (B-06), Measure again and Back. The no-data and error states
 * replace the graph and numbers with a panel saying what happened.
 */
export function MeasurementScreen() {
  const [viewModel] = useState(() => new MeasurementViewModel());
  const state = useViewModelState(viewModel);
  const { status, startError, canExport, isExporting, exportErrorMessage } =
    state;

  // Start when the screen opens; always release the sensor when it closes.
  useEffect(() => {
    viewModel.start();
    return () => viewModel.dispose();
  }, [viewModel]);

  const isRunning = status === "starting" || status === "measuring";
  const backToHome = (
    <ActionButton
      label="Back to home"
      variant="neutral"
      onPress={() => router.back()}
    />
  );

  return (
    // SafeAreaView keeps the buttons clear of the home indicator.
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      {/* Middle: takes the free space and centres the content. */}
      <View style={styles.content}>
        {status === "error" && startError !== null ? (
          <StatePanel
            tone="error"
            title={startError.title}
            message={startError.advice}
          />
        ) : status === "noData" ? (
          <StatePanel
            tone="neutral"
            title="No data recorded"
            message="Stop was pressed before the first sample arrived, so there is nothing to export."
          />
        ) : (
          <MeasurementReadout viewModelState={state} />
        )}
      </View>

      {/* Bottom: actions within thumb reach. */}
      <View style={styles.actions}>
        {isRunning && (
          <ActionButton
            label="Stop"
            variant="danger"
            onPress={() => viewModel.stop()}
          />
        )}
        {status === "error" && (
          <ActionButton label="Try again" onPress={() => viewModel.start()} />
        )}
        {exportErrorMessage !== null && (
          <Text style={styles.error} accessibilityRole="alert">
            {exportErrorMessage}
          </Text>
        )}
        {canExport && (
          <ActionButton
            label={isExporting ? "Exporting…" : "Export CSV"}
            variant="success"
            disabled={isExporting}
            onPress={() => viewModel.exportRecording()}
          />
        )}
        {(status === "stopped" || status === "noData") && (
          <ActionButton
            label="Measure again"
            disabled={isExporting}
            onPress={() => viewModel.start()}
          />
        )}
        {!isRunning && backToHome}
      </View>
    </SafeAreaView>
  );
}

/** Status line, graph and numbers: starting, measuring and stopped with data. */
function MeasurementReadout({
  viewModelState: { status, latestElevation, chartWindow },
}: {
  viewModelState: MeasurementState;
}) {
  return (
    <>
      <View style={styles.statusRow}>
        {status === "starting" && (
          <ActivityIndicator size="small" color={COLORS.textMuted} />
        )}
        <Text style={styles.status}>{STATUS_TEXT[status]}</Text>
      </View>
      <ElevationChart chartWindow={chartWindow} />
      <View style={styles.algorithms}>
        <AngleReading
          angleDegrees={latestElevation?.ewmaAngleDegrees}
          caption={"Algorithm 1\nEWMA"}
          accessibilityLabel="Algorithm 1 elevation angle"
        />
        <AngleReading
          angleDegrees={latestElevation?.complementaryAngleDegrees}
          caption={"Algorithm 2\nComplementary"}
          accessibilityLabel="Algorithm 2 elevation angle"
        />
      </View>
      <Text style={styles.rawAngle} accessibilityLabel="Raw elevation angle">
        Raw: {formatAngle(latestElevation?.rawAngleDegrees)}
      </Text>
    </>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.m,
  },
  content: { flex: 1, justifyContent: "center", gap: SPACING.m },
  actions: { gap: SPACING.m },
  statusRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: SPACING.s,
  },
  // Subtle: the state is secondary to the graph and the numbers.
  status: {
    fontSize: FONT_SIZES.caption,
    fontWeight: "500",
    color: COLORS.textMuted,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  algorithms: { flexDirection: "row", gap: SPACING.m },
  rawAngle: {
    fontSize: FONT_SIZES.large,
    color: COLORS.textSecondary,
    textAlign: "center",
    fontVariant: ["tabular-nums"],
  },
  error: {
    fontSize: FONT_SIZES.body,
    color: COLORS.danger,
    textAlign: "center",
  },
});
