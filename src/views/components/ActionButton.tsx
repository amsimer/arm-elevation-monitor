import { Pressable, StyleSheet, Text } from "react-native";

import { COLORS, FONT_SIZES, SPACING } from "@/views/theme";

/** What the button does: the main action, a stop, a save/export, or a secondary one. */
export type ActionButtonVariant = "primary" | "danger" | "success" | "neutral";

const BACKGROUND: Record<ActionButtonVariant, string> = {
  primary: COLORS.primary,
  danger: COLORS.danger,
  success: COLORS.success,
  neutral: COLORS.neutral,
};

/**
 * Full-width action button used by every screen, so all actions share one
 * size, shape and pressed/disabled look.
 */
export function ActionButton({
  label,
  onPress,
  variant = "primary",
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  variant?: ActionButtonVariant;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: BACKGROUND[variant] },
        disabled && styles.disabled,
        pressed && styles.pressed,
      ]}
    >
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: SPACING.l,
    borderRadius: SPACING.m,
    alignItems: "center",
  },
  disabled: { opacity: 0.45 },
  pressed: { opacity: 0.8 },
  label: {
    color: COLORS.onAction,
    fontSize: FONT_SIZES.large,
    fontWeight: "600",
  },
});
