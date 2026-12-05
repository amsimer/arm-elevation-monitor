/**
 * Shared spacing, colours and font sizes for every screen (H-02: consistent
 * spacing). Structure only: the values are the ones used before M6; the
 * visual design is chosen at M8 and changed here, in one place.
 */

/** Spacing scale in points; layouts use only these steps. */
export const SPACING = {
  xs: 4,
  s: 8,
  m: 12,
  l: 16,
  xl: 24,
} as const;

export const COLORS = {
  textSecondary: "#666",
  textMuted: "#888",
  onAction: "#fff",
  primary: "#208AEF",
  danger: "#C62828",
  success: "#2E7D32",
  neutral: "#616161",
  panelNeutral: "#F2F2F2",
  panelError: "#FDECEA",
} as const;

export const FONT_SIZES = {
  caption: 13,
  label: 14,
  body: 16,
  large: 18,
  heading: 20,
  title: 28,
  angle: 64,
} as const;
