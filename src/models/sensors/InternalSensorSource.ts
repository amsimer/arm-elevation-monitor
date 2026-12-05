import {
  Accelerometer,
  Gyroscope,
  type AccelerometerMeasurement,
  type GyroscopeMeasurement,
} from "expo-sensors";
import type { EventSubscription } from "expo";

import type { SensorSample } from "../types/SensorSample";
import type { Vector3 } from "../types/Vector3";
import { SensorError } from "./SensorError";
import type { SampleListener, SensorSource } from "./SensorSource";

/**
 * Update interval for the phone's sensors: 20 ms = 50 Hz (SPEC OQ-02).
 * Chosen to give ~50 points for the quick 1 s motion and to match the
 * Polar Verity Sense's 52 Hz, so both sensors are compared on similar data.
 * The real interval jitters on iOS, so consumers must use each sample's timestamp.
 */
export const INTERNAL_SAMPLE_INTERVAL_MS = 20;

const MS_PER_SECOND = 1000;

/**
 * Reads the phone's built-in accelerometer and gyroscope through expo-sensors.
 *
 * The two sensors arrive as separate, unsynchronised streams (same clock).
 * The accelerometer drives the output: each accelerometer reading is emitted
 * together with the latest gyroscope reading (at most ~20 ms old), so the
 * sample rate and timestamps stay those of the accelerometer. Accelerometer
 * readings that arrive before the first gyroscope reading are dropped.
 */
export class InternalSensorSource implements SensorSource {
  readonly sensorName = "internal";

  private accelerometerSubscription: EventSubscription | null = null;
  private gyroscopeSubscription: EventSubscription | null = null;
  private latestAngularVelocityRadPerSec: Vector3 | null = null;
  /**
   * Set synchronously when start() begins, before its awaits, so a second
   * start() while the first is still checking does not subscribe twice.
   */
  private isStarted = false;
  /** Increases on every stop(); a pending start() that sees it change does not subscribe. */
  private stopCount = 0;

  async isAvailable(): Promise<boolean> {
    const [hasAccelerometer, hasGyroscope] = await Promise.all([
      Accelerometer.isAvailableAsync(),
      Gyroscope.isAvailableAsync(),
    ]);
    return hasAccelerometer && hasGyroscope;
  }

  async start(onSample: SampleListener): Promise<void> {
    if (this.isStarted) return;
    this.isStarted = true;
    const stopCountAtStart = this.stopCount;

    try {
      await this.checkAvailabilityAndPermissions();
    } catch (error) {
      // Only clear the flag if no stop() (and maybe a new start()) came in between.
      if (this.stopCount === stopCountAtStart) this.isStarted = false;
      throw error;
    }
    // stop() was called while checking: the caller no longer wants samples.
    if (this.stopCount !== stopCountAtStart) return;

    this.latestAngularVelocityRadPerSec = null;
    Accelerometer.setUpdateInterval(INTERNAL_SAMPLE_INTERVAL_MS);
    Gyroscope.setUpdateInterval(INTERNAL_SAMPLE_INTERVAL_MS);
    this.gyroscopeSubscription = Gyroscope.addListener((measurement) => {
      this.latestAngularVelocityRadPerSec = toVector3(measurement);
    });
    this.accelerometerSubscription = Accelerometer.addListener(
      (measurement) => {
        const angularVelocity = this.latestAngularVelocityRadPerSec;
        if (angularVelocity === null) return; // no gyroscope reading yet
        onSample(toSensorSample(measurement, angularVelocity));
      },
    );
  }

  stop(): void {
    this.stopCount++;
    this.isStarted = false;
    this.accelerometerSubscription?.remove();
    this.gyroscopeSubscription?.remove();
    this.accelerometerSubscription = null;
    this.gyroscopeSubscription = null;
    this.latestAngularVelocityRadPerSec = null;
  }

  /** Rejects with a SensorError unless both sensors exist and may be used. */
  private async checkAvailabilityAndPermissions(): Promise<void> {
    if (!(await this.isAvailable())) {
      throw new SensorError(
        "unavailable",
        "The phone's motion sensors are not available.",
      );
    }
    const [accelerometerPermission, gyroscopePermission] = await Promise.all([
      Accelerometer.requestPermissionsAsync(),
      Gyroscope.requestPermissionsAsync(),
    ]);
    if (!accelerometerPermission.granted || !gyroscopePermission.granted) {
      throw new SensorError(
        "permissionDenied",
        "Permission to use the motion sensors was denied.",
      );
    }
  }
}

/**
 * Parses an accelerometer measurement (timestamp in seconds, x/y/z in g)
 * plus the latest gyroscope rates (rad/s) into our model.
 */
function toSensorSample(
  measurement: AccelerometerMeasurement,
  angularVelocityRadPerSec: Vector3,
): SensorSample {
  return {
    timestampMs: measurement.timestamp * MS_PER_SECOND,
    accelerationG: toVector3(measurement),
    angularVelocityRadPerSec,
  };
}

function toVector3({
  x,
  y,
  z,
}: AccelerometerMeasurement | GyroscopeMeasurement): Vector3 {
  return { x, y, z };
}
