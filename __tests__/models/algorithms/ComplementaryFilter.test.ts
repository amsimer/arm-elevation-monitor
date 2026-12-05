import { ComplementaryFilter } from "@/models/algorithms/ComplementaryFilter";

describe("ComplementaryFilter", () => {
  // C1
  test("filter_firstInput_returnsAccelerationAngle", () => {
    expect(new ComplementaryFilter().filter(42, 500, 1000)).toBe(42);
  });

  // C2
  test("filter_integratesGyroRateOverTimestampDelta", () => {
    const filter = new ComplementaryFilter(0.02);
    filter.filter(0, 0, 0);
    // x₂ = 0 + 90°/s · 0.1 s = 9 → y = 0.02·0 + 0.98·9 = 8.82.
    // Δt is 100 ms here, not the nominal 20 ms, so the timestamps must be used.
    expect(filter.filter(0, 90, 100)).toBeCloseTo(8.82);
  });

  // C3
  test("filter_withoutRotation_pullsTowardAccelerationAngle", () => {
    const filter = new ComplementaryFilter(0.5);
    filter.filter(0, 0, 0);
    expect(filter.filter(10, 0, 20)).toBeCloseTo(5); // 0.5·10 + 0.5·0
    expect(filter.filter(10, 0, 40)).toBeCloseTo(7.5); // 0.5·10 + 0.5·5
  });

  // C4
  test.each([
    { label: "same timestamp", nextMs: 1000 },
    { label: "earlier timestamp", nextMs: 980 },
    { label: "gap of 600 ms (> MAX_GYRO_STEP_SECONDS)", nextMs: 1000 + 600 },
  ])("filter_unusableTimeStep_reseeds ($label)", ({ nextMs }) => {
    const filter = new ComplementaryFilter(0.02);
    filter.filter(0, 0, 1000);
    expect(filter.filter(40, 1000, nextMs)).toBe(40);
  });

  // C5
  test("reset_seedsFromNextInput", () => {
    const filter = new ComplementaryFilter(0.02);
    filter.filter(0, 0, 0);
    filter.reset();
    expect(filter.filter(90, 0, 20)).toBe(90);
  });

  // C6
  test.each([0, -0.1, 1.1, NaN])(
    "constructor_alphaOutOfRange_throws %p",
    (alpha) => {
      expect(() => new ComplementaryFilter(alpha)).toThrow(RangeError);
    },
  );
});
