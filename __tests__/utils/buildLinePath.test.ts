import type { ElevationSample } from "@/models/types/ElevationSample";
import { buildLinePath } from "@/utils/buildLinePath";

/** A sample where all three series have the same angle. */
function sampleAt(timestampMs: number, angleDegrees: number): ElevationSample {
  return {
    timestampMs,
    rawAngleDegrees: angleDegrees,
    ewmaAngleDegrees: angleDegrees,
    complementaryAngleDegrees: angleDegrees,
  };
}

const selectRaw = (sample: ElevationSample) => sample.rawAngleDegrees;

/** "M0,180 L50,90" → [[0, 180], [50, 90]] */
function parsePoints(path: string): number[][] {
  return path
    .slice(1)
    .split(" L")
    .map((point) => point.split(",").map(Number));
}

describe("buildLinePath", () => {
  // G1
  test("buildLinePath_mapsTimeToXAndAngleToInvertedY", () => {
    const samples = [sampleAt(0, 0), sampleAt(5000, 90), sampleAt(10000, 180)];

    const path = buildLinePath(
      samples,
      selectRaw,
      { startMs: 0, endMs: 10000 },
      { width: 100, height: 180 },
    );

    expect(path).toBe("M0,180 L50,90 L100,0");
  });

  // G2
  test("buildLinePath_anglesOutsideAxis_drawnAtTheEdge", () => {
    const samples = [sampleAt(0, -5), sampleAt(10000, 200)];

    const path = buildLinePath(
      samples,
      selectRaw,
      { startMs: 0, endMs: 10000 },
      { width: 100, height: 180 },
    );

    expect(path).toBe("M0,180 L100,0");
  });

  // G3
  test("buildLinePath_manySamples_keepsAtMostTwoPerPixelAndThePeak", () => {
    const samples = Array.from({ length: 1000 }, (_, index) =>
      sampleAt(index, index === 500 ? 90 : 0),
    );

    const points = parsePoints(
      buildLinePath(
        samples,
        selectRaw,
        { startMs: 0, endMs: 1000 },
        { width: 10, height: 180 },
      ),
    );

    expect(points.length).toBeLessThanOrEqual(20);
    // y = 90 px is the 90° spike: a short peak must survive downsampling.
    expect(points.some(([, y]) => y === 90)).toBe(true);
  });

  // G4
  test("buildLinePath_emptyOrSingleSample_noPathOrNoNaN", () => {
    const size = { width: 100, height: 180 };
    expect(
      buildLinePath([], selectRaw, { startMs: 0, endMs: 10000 }, size),
    ).toBe("");

    // After Stop with one sample the window has no duration (startMs = endMs).
    const path = buildLinePath(
      [sampleAt(5000, 90)],
      selectRaw,
      { startMs: 5000, endMs: 5000 },
      size,
    );
    expect(path).toBe("M0,90");
  });
});
