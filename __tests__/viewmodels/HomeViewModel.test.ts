import type { SensorSource } from "@/models/sensors/SensorSource";
import { HomeViewModel } from "@/viewmodels/HomeViewModel";

function sourceWith(isAvailable: SensorSource["isAvailable"]): SensorSource {
  return { sensorName: "fake", isAvailable, start: jest.fn(), stop: jest.fn() };
}

describe("HomeViewModel", () => {
  // H1
  test("checkSensor_whenAvailable_setsAvailable", async () => {
    const viewModel = new HomeViewModel(sourceWith(async () => true));
    await viewModel.checkSensor();
    expect(viewModel.state.sensorStatus).toBe("available");
  });

  // H2
  test.each([
    ["returns false", async () => false],
    [
      "throws",
      async (): Promise<boolean> => {
        throw new Error("boom");
      },
    ],
  ])(
    "checkSensor_whenIsAvailable%s_setsUnavailable",
    async (_, isAvailable) => {
      const viewModel = new HomeViewModel(sourceWith(isAvailable));
      await viewModel.checkSensor();
      expect(viewModel.state.sensorStatus).toBe("unavailable");
    },
  );
});
