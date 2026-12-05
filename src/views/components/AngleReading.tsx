import { StyleSheet, Text, View } from "react-native";

import { COLORS, FONT_SIZES, SPACING } from "@/views/theme";

/** One algorithm's angle as a large number with its caption. */
export function AngleReading({
  angleDegrees,
  caption,
  accessibilityLabel,
}: {
  angleDegrees: number | undefined;
  caption: string;
  accessibilityLabel: string;
}) {
  return (
    <View style={styles.reading}>
      <Text style={styles.angle} accessibilityLabel={accessibilityLabel}>
        {formatAngle(angleDegrees)}
      </Text>
      <Text style={styles.caption}>{caption}</Text>
    </View>
  );
}

/** Whole degrees, or a dash before the first valid sample. */
export function formatAngle(angleDegrees: number | undefined): string {
  return angleDegrees === undefined ? "–" : `${angleDegrees.toFixed(0)}°`;
}

const styles = StyleSheet.create({
  reading: { flex: 1, alignItems: "center", gap: SPACING.xs },
  angle: {
    fontSize: FONT_SIZES.angle,
    fontWeight: "700",
    textAlign: "center",
    fontVariant: ["tabular-nums"],
  },
  caption: {
    fontSize: FONT_SIZES.label,
    color: COLORS.textSecondary,
    textAlign: "center",
  },
});
