import { EwmaFilter } from "@/models/algorithms/EwmaFilter";

describe("EwmaFilter", () => {
  // E1
  test("filter_firstInput_returnsInputUnchanged", () => {
    expect(new EwmaFilter(0.2).filter(42)).toBe(42);
  });

  // E2
  test("filter_appliesEwmaFormula", () => {
    const ewma = new EwmaFilter(0.2);
    expect(ewma.filter(0)).toBeCloseTo(0);
    expect(ewma.filter(10)).toBeCloseTo(2); // 0.2·10 + 0.8·0
    expect(ewma.filter(10)).toBeCloseTo(3.6); // 0.2·10 + 0.8·2
  });

  // E3
  test("filter_withAlphaOne_returnsInput", () => {
    const ewma = new EwmaFilter(1);
    ewma.filter(0);
    expect(ewma.filter(90)).toBe(90);
  });

  // E4
  test("reset_makesNextInputSeedAgain", () => {
    const ewma = new EwmaFilter(0.2);
    ewma.filter(0);
    ewma.reset();
    expect(ewma.filter(90)).toBe(90);
  });

  // E5
  test.each([0, -0.1, 1.1, NaN])(
    "constructor_withAlphaOutOfRange_throws %p",
    (alpha) => {
      expect(() => new EwmaFilter(alpha)).toThrow(RangeError);
    },
  );
});
