import { router } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { HomeViewModel } from "@/viewmodels/HomeViewModel";
import { ActionButton } from "@/views/components/ActionButton";
import { StatePanel } from "@/views/components/StatePanel";
import { useViewModelState } from "@/views/hooks/useViewModelState";
import { COLORS, FONT_SIZES, SPACING } from "@/views/theme";

/**
 * Home (B-01): how to strap the phone, whether its sensors are ready
 * (checking / ready / not available) and the Start button.
 */
export function HomeScreen() {
  const [viewModel] = useState(() => new HomeViewModel());
  const { sensorStatus } = useViewModelState(viewModel);

  useEffect(() => {
    viewModel.checkSensor();
  }, [viewModel]);

  return (
    // No header on Home: the title below is the top of the hierarchy.
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <View style={styles.intro}>
        <Text style={styles.title} accessibilityRole="header">
          Arm Elevation Monitor
        </Text>
        <Text style={styles.instructions}>
          Strap the phone to the outside of your upper arm, top of the phone
          toward the shoulder. Let the arm hang down, then press Start.
        </Text>
      </View>

      <View style={styles.status}>
        {sensorStatus === "checking" && (
          <View style={styles.statusRow}>
            <ActivityIndicator color={COLORS.textSecondary} />
            <Text style={styles.statusText}>Checking the motion sensors…</Text>
          </View>
        )}
        {sensorStatus === "available" && (
          <Text style={styles.statusText}>Phone sensors ready</Text>
        )}
        {sensorStatus === "unavailable" && (
          <StatePanel
            tone="error"
            title="Motion sensors not available"
            message="This device has no accelerometer or gyroscope, so it can't measure arm elevation."
          />
        )}
      </View>

      {/* Bottom: actions within thumb reach, as on the measurement screen. */}
      <View style={styles.actions}>
        {sensorStatus === "unavailable" && (
          <ActionButton
            label="Check again"
            variant="neutral"
            onPress={() => viewModel.checkSensor()}
          />
        )}
        <ActionButton
          label="Start measurement"
          disabled={sensorStatus !== "available"}
          onPress={() => router.push("/measurement")}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.m,
  },
  intro: { gap: SPACING.m, paddingTop: SPACING.xl },
  title: { fontSize: FONT_SIZES.title, fontWeight: "700" },
  instructions: {
    fontSize: FONT_SIZES.body,
    lineHeight: 22,
    color: COLORS.textSecondary,
  },
  status: { flex: 1, justifyContent: "center" },
  statusRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: SPACING.s,
  },
  statusText: {
    fontSize: FONT_SIZES.body,
    fontWeight: "600",
    textAlign: "center",
  },
  actions: { gap: SPACING.m },
});
