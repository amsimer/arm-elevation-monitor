import { StyleSheet, Text, View } from "react-native";

import { COLORS, FONT_SIZES, SPACING } from "@/views/theme";

/**
 * A designed error or empty state (H-02): a headline and one line on what
 * happened or what to do. Shown in place of content that would be
 * meaningless (an empty graph, "–" numbers); the actions stay in the screen's
 * button area.
 */
export function StatePanel({
  title,
  message,
  tone,
}: {
  title: string;
  message: string;
  tone: "error" | "neutral";
}) {
  return (
    <View
      accessibilityRole={tone === "error" ? "alert" : undefined}
      style={[styles.panel, tone === "error" ? styles.error : styles.neutral]}
    >
      <Text
        style={[styles.title, tone === "error" && styles.errorTitle]}
        accessibilityRole="header"
      >
        {title}
      </Text>
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    padding: SPACING.xl,
    borderRadius: SPACING.m,
    gap: SPACING.s,
  },
  neutral: { backgroundColor: COLORS.panelNeutral },
  error: { backgroundColor: COLORS.panelError },
  title: {
    fontSize: FONT_SIZES.heading,
    fontWeight: "700",
    textAlign: "center",
  },
  errorTitle: { color: COLORS.danger },
  message: {
    fontSize: FONT_SIZES.body,
    lineHeight: 22,
    color: COLORS.textSecondary,
    textAlign: "center",
  },
});
