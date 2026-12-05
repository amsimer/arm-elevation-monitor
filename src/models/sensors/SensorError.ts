/** Why a sensor source could not start. */
export type SensorErrorKind = "unavailable" | "permissionDenied";

/**
 * Error raised by a SensorSource when it cannot deliver samples.
 * The `kind` lets the ViewModel choose a user-facing message without
 * parsing error text.
 */
export class SensorError extends Error {
  readonly kind: SensorErrorKind;

  constructor(kind: SensorErrorKind, message: string) {
    super(message);
    this.name = "SensorError";
    this.kind = kind;
  }
}
