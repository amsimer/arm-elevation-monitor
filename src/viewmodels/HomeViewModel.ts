import { InternalSensorSource } from "../models/sensors/InternalSensorSource";
import type { SensorSource } from "../models/sensors/SensorSource";
import { ObservableViewModel } from "./ObservableViewModel";

/** Whether the internal sensor can be used: still checking, ready, or not. */
export type SensorStatus = "checking" | "available" | "unavailable";

/** Everything the home screen renders. */
export interface HomeState {
  sensorStatus: SensorStatus;
}

/** State of the home screen: is the phone's sensor ready to measure? (B-01) */
export class HomeViewModel extends ObservableViewModel<HomeState> {
  constructor(
    private readonly sensorSource: SensorSource = new InternalSensorSource(),
  ) {
    super({ sensorStatus: "checking" });
  }

  /**
   * Checks sensor availability (on mount, and again on "Check again"); any
   * failure counts as unavailable.
   */
  async checkSensor(): Promise<void> {
    this.setState({ sensorStatus: "checking" });
    let isAvailable = false;
    try {
      isAvailable = await this.sensorSource.isAvailable();
    } catch {
      isAvailable = false;
    }
    this.setState({ sensorStatus: isAvailable ? "available" : "unavailable" });
  }
}
