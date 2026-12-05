import { Stack } from "expo-router";

/**
 * Root navigator: a stack of Home → Measurement. Navigation setup only, no
 * logic (STYLE §8). Home hides the header because its own title heads the
 * screen; its `title` is still used as the back-button label on Measurement.
 */
export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{ title: "Home", headerShown: false }}
      />
      <Stack.Screen name="measurement" options={{ title: "Measurement" }} />
    </Stack>
  );
}
