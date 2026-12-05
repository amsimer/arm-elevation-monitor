import type { ElevationSample } from "../types/ElevationSample";
import type { SensorSample } from "../types/SensorSample";
import type { Vector3 } from "../types/Vector3";
import { ComplementaryFilter } from "./ComplementaryFilter";
import { EwmaFilter } from "./EwmaFilter";

/**
 * Below this total acceleration (in g) a reading cannot tell where "down" is
 * (free fall, or an empty/broken reading), so it is dropped. At rest the
 * magnitude is ~1 g; 0.1 g leaves wide room for arm movement.
 */
export const MIN_VALID_ACCELERATION_G = 0.1;

/**
 * Below this tilt (sin 1°) the arm hangs almost straight down, so the
 * direction it is tilting in, and with it the rotation axis that raises the
 * arm, is undefined. The gyro rate is then treated as 0 and the acceleration
 * angle alone moves Algorithm 2 for that sample.
 */
export const MIN_TILT_FOR_GYRO_RATE = Math.sin(Math.PI / 180);

const DEGREES_PER_RADIAN = 180 / Math.PI;

/**
 * Turns sensor samples from any SensorSource into elevation angles: the raw
 * acceleration angle, Algorithm 1 (EWMA) and Algorithm 2 (complementary).
 * Stateful (the filters remember their previous output): use one instance
 * per measurement and call reset() before a new one.
 */
export class ElevationProcessor {
  constructor(
    private readonly ewmaFilter: EwmaFilter = new EwmaFilter(),
    private readonly complementaryFilter: ComplementaryFilter = new ComplementaryFilter(),
  ) {}

  /**
   * Computes the elevation for one sample.
   * @returns the ElevationSample, or null if the sample is invalid
   *          (non-finite values or near-zero acceleration). An invalid
   *          sample reaches neither filter, so it cannot disturb them.
   */
  process(sample: SensorSample): ElevationSample | null {
    const { accelerationG, angularVelocityRadPerSec, timestampMs } = sample;
    const rawAngleDegrees = computeAccelerationElevationDegrees(accelerationG);
    if (rawAngleDegrees === null || !isFiniteVector(angularVelocityRadPerSec)) {
      return null;
    }
    const elevationRateDegPerSec = computeElevationRateDegPerSec(
      accelerationG,
      angularVelocityRadPerSec,
    );
    return {
      timestampMs,
      rawAngleDegrees,
      ewmaAngleDegrees: this.ewmaFilter.filter(rawAngleDegrees),
      complementaryAngleDegrees: this.complementaryFilter.filter(
        rawAngleDegrees,
        elevationRateDegPerSec,
        timestampMs,
      ),
    };
  }

  /** Clears both filters so a new measurement starts fresh. */
  reset(): void {
    this.ewmaFilter.reset();
    this.complementaryFilter.reset();
  }
}

/**
 * Angle between the arm and the downward vertical, from gravity alone.
 *
 * The phone is strapped to the outer upper arm in portrait, top toward the
 * shoulder (SPEC OQ-01), so the y-axis lies along the arm. With the arm down
 * gravity reads along −y; with the arm horizontal it reads in the x–z plane.
 * Combining x and z makes the result independent of which way the screen
 * faces:  angle = atan2(√(x² + z²), −y)
 * @returns degrees, or null for a non-finite or near-zero reading.
 */
export function computeAccelerationElevationDegrees(
  accelerationG: Vector3,
): number | null {
  if (!isFiniteVector(accelerationG)) return null;
  const { x, y, z } = accelerationG;

  // Also guards Math.atan2(0, -0) === π, which would show an empty reading as 180°.
  if (Math.hypot(x, y, z) < MIN_VALID_ACCELERATION_G) return null;

  return Math.atan2(Math.hypot(x, z), -y) * DEGREES_PER_RADIAN;
}

/**
 * How fast the elevation angle changes according to the gyroscope, in deg/s.
 *
 * Only the rotation that tilts the arm away from vertical counts: the
 * rotation about the axis that is perpendicular to both the arm (y) and the
 * direction the arm is tilted in. The acceleration gives that direction
 * (d = normalised acceleration = "down" in device axes), so, like the
 * acceleration angle, the result does not depend on where the screen faces
 * or which arm is used. Twisting around the arm (ω_y) is ignored.
 *
 *   rate = (d_z·ω_x − d_x·ω_z) / √(d_x² + d_z²)
 *
 * (From d·(−y) = cos θ and ḋ = d × ω for a vector fixed in the world.)
 * Inputs must be valid (finite, non-zero acceleration).
 */
export function computeElevationRateDegPerSec(
  accelerationG: Vector3,
  angularVelocityRadPerSec: Vector3,
): number {
  const magnitude = Math.hypot(
    accelerationG.x,
    accelerationG.y,
    accelerationG.z,
  );
  const downX = accelerationG.x / magnitude;
  const downZ = accelerationG.z / magnitude;
  const tilt = Math.hypot(downX, downZ); // sin of the elevation angle
  if (tilt < MIN_TILT_FOR_GYRO_RATE) return 0;

  const { x: rateX, z: rateZ } = angularVelocityRadPerSec;
  return ((downZ * rateX - downX * rateZ) / tilt) * DEGREES_PER_RADIAN;
}

function isFiniteVector({ x, y, z }: Vector3): boolean {
  return [x, y, z].every(Number.isFinite);
}
