import {
  SensorError,
  type SensorErrorKind,
} from "../models/sensors/SensorError";

/** User-facing text for a sensor that could not start. */
export interface StartErrorText {
  /** Short headline, e.g. "Motion access denied". */
  title: string;
  /** One line on what the user can do about it. */
  advice: string;
}

/**
 * The text shown per failure kind. The ViewModel chooses it from
 * SensorError.kind, so the Model's own (developer) message never reaches the
 * screen; "unknown" covers anything that is not a SensorError.
 */
export const START_ERROR_TEXT: Record<
  SensorErrorKind | "unknown",
  StartErrorText
> = {
  unavailable: {
    title: "Motion sensors not available",
    advice:
      "This device has no accelerometer or gyroscope, so it can't measure arm elevation.",
  },
  permissionDenied: {
    title: "Motion access denied",
    advice: "Allow motion access for this app in Settings, then tap Try again.",
  },
  unknown: {
    title: "Couldn't start the sensor",
    advice:
      "Something went wrong while starting the motion sensors. Tap Try again.",
  },
};

/** Picks the text for whatever start() rejected with. */
export function toStartErrorText(error: unknown): StartErrorText {
  return START_ERROR_TEXT[
    error instanceof SensorError ? error.kind : "unknown"
  ];
}
