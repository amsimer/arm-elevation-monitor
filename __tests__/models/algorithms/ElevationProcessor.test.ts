import { ComplementaryFilter } from "@/models/algorithms/ComplementaryFilter";
import {
  computeElevationRateDegPerSec,
  ElevationProcessor,
} from "@/models/algorithms/ElevationProcessor";
import { EwmaFilter } from "@/models/algorithms/EwmaFilter";
import type { Vector3 } from "@/models/types/Vector3";

const NO_ROTATION: Vector3 = { x: 0, y: 0, z: 0 };
const ONE_RAD_PER_SEC_IN_DEG = 180 / Math.PI; // ≈ 57.3

function angleFor(accelerationG: Vector3): number | undefined {
  return new ElevationProcessor().process({
    timestampMs: 0,
    accelerationG,
    angularVelocityRadPerSec: NO_ROTATION,
  })?.rawAngleDegrees;
}

describe("ElevationProcessor", () => {
  // P1
  test("process_armDown_returnsZeroDegrees", () => {
    expect(angleFor({ x: 0, y: -1, z: 0 })).toBeCloseTo(0);
  });

  // P2
  test.each([
    { x: 0, y: 0, z: 1 },
    { x: 0, y: 0, z: -1 },
    { x: 1, y: 0, z: 0 },
    { x: -1, y: 0, z: 0 },
  ])("process_armHorizontal_returnsNinetyDegrees %o", (acceleration) => {
    expect(angleFor(acceleration)).toBeCloseTo(90);
  });

  // P3
  test("process_armHalfwayUp_returnsFortyFiveDegrees", () => {
    expect(angleFor({ x: 0, y: -Math.SQRT1_2, z: -Math.SQRT1_2 })).toBeCloseTo(
      45,
    );
  });

  // P4
  test("process_angleIsIndependentOfMagnitude", () => {
    expect(angleFor({ x: 0, y: -2, z: 0 })).toBeCloseTo(0);
  });

  // P5
  test.each([
    { acceleration: { x: 0, y: 0, z: 0 }, rotation: NO_ROTATION },
    { acceleration: { x: 0.01, y: -0.02, z: 0.01 }, rotation: NO_ROTATION },
    { acceleration: { x: NaN, y: -1, z: 0 }, rotation: NO_ROTATION },
    { acceleration: { x: 0, y: Infinity, z: 0 }, rotation: NO_ROTATION },
    { acceleration: { x: 0, y: -1, z: 0 }, rotation: { x: NaN, y: 0, z: 0 } },
    {
      acceleration: { x: 0, y: -1, z: 0 },
      rotation: { x: 0, y: Infinity, z: 0 },
    },
  ])("process_invalidSample_returnsNull %o", ({ acceleration, rotation }) => {
    expect(
      new ElevationProcessor().process({
        timestampMs: 0,
        accelerationG: acceleration,
        angularVelocityRadPerSec: rotation,
      }),
    ).toBeNull();
  });

  // P6
  test("process_passesTimestampThrough", () => {
    const result = new ElevationProcessor().process({
      timestampMs: 123456.7,
      accelerationG: { x: 0, y: -1, z: 0 },
      angularVelocityRadPerSec: NO_ROTATION,
    });
    expect(result?.timestampMs).toBe(123456.7);
  });

  describe("Algorithm 1 (EWMA, α = 0.2)", () => {
    const ARM_DOWN = { x: 0, y: -1, z: 0 }; // 0°
    const ARM_HORIZONTAL = { x: 1, y: 0, z: 0 }; // 90°
    const INVALID = { x: 0, y: 0, z: 0 };
    let processor: ElevationProcessor;
    const processAt = (accelerationG: Vector3, timestampMs = 0) =>
      processor.process({
        timestampMs,
        accelerationG,
        angularVelocityRadPerSec: NO_ROTATION,
      });

    beforeEach(() => {
      processor = new ElevationProcessor(new EwmaFilter(0.2));
    });

    // P7
    test("process_returnsRawAndEwmaAngle", () => {
      processAt(ARM_DOWN);
      const result = processAt(ARM_HORIZONTAL);
      expect(result?.rawAngleDegrees).toBeCloseTo(90);
      expect(result?.ewmaAngleDegrees).toBeCloseTo(18); // 0.2·90 + 0.8·0
    });

    // P8
    test("process_invalidSample_doesNotUpdateFilter", () => {
      // Starts at 90°, not 0°: an invalid sample leaking in as 0° (0.2·null
      // is 0 in JS) would then pull the output down and be detected.
      processAt(ARM_HORIZONTAL);
      expect(processAt(INVALID)).toBeNull();
      expect(processAt(ARM_HORIZONTAL)?.ewmaAngleDegrees).toBeCloseTo(90);
    });

    // P9
    test("reset_seedsBothFiltersFromNextSample", () => {
      processAt(ARM_DOWN, 0);
      processor.reset();
      // 100 ms later: without the reset, Algorithm 2 would integrate from 0°
      // (0.02·90 + 0.98·0 = 1.8) instead of seeding at 90°.
      const result = processAt(ARM_HORIZONTAL, 100);
      expect(result?.ewmaAngleDegrees).toBeCloseTo(90);
      expect(result?.complementaryAngleDegrees).toBeCloseTo(90);
    });
  });

  describe("Algorithm 2 (complementary)", () => {
    // Arm raised 45°, tilted toward +z (down = (0, −√½, √½) in device axes).
    const TILTED_45_TOWARD_Z = { x: 0, y: -Math.SQRT1_2, z: Math.SQRT1_2 };

    // P10
    test.each([
      {
        label: "tilt +z, ω_x +1 (raising)",
        acceleration: TILTED_45_TOWARD_Z,
        rotation: { x: 1, y: 0, z: 0 },
        expected: ONE_RAD_PER_SEC_IN_DEG,
      },
      {
        label: "tilt +z, ω_x −1 (lowering)",
        acceleration: TILTED_45_TOWARD_Z,
        rotation: { x: -1, y: 0, z: 0 },
        expected: -ONE_RAD_PER_SEC_IN_DEG,
      },
      {
        label: "tilt +x, ω_z +1",
        acceleration: { x: Math.SQRT1_2, y: -Math.SQRT1_2, z: 0 },
        rotation: { x: 0, y: 0, z: 1 },
        expected: -ONE_RAD_PER_SEC_IN_DEG,
      },
      {
        label: "twist around the arm (ω_y only)",
        acceleration: TILTED_45_TOWARD_Z,
        rotation: { x: 0, y: 1, z: 0 },
        expected: 0,
      },
      {
        label: "arm straight down",
        acceleration: { x: 0, y: -1, z: 0 },
        rotation: { x: 1, y: 0, z: 1 },
        expected: 0,
      },
    ])(
      "computeElevationRateDegPerSec ($label)",
      ({ acceleration, rotation, expected }) => {
        expect(
          computeElevationRateDegPerSec(acceleration, rotation),
        ).toBeCloseTo(expected);
      },
    );

    // P11
    test("process_returnsComplementaryAngle", () => {
      const processor = new ElevationProcessor(
        new EwmaFilter(),
        new ComplementaryFilter(0.5),
      );
      processor.process({
        timestampMs: 0,
        accelerationG: TILTED_45_TOWARD_Z,
        angularVelocityRadPerSec: NO_ROTATION,
      });
      const result = processor.process({
        timestampMs: 100,
        accelerationG: TILTED_45_TOWARD_Z,
        angularVelocityRadPerSec: { x: 1, y: 0, z: 0 },
      });
      // x₂ = 45 + 57.3°/s · 0.1 s = 50.73 → y = 0.5·45 + 0.5·50.73 = 47.86
      expect(result?.complementaryAngleDegrees).toBeCloseTo(47.86, 2);
    });

    // P12
    test("process_invalidGyro_doesNotReachComplementaryFilter", () => {
      const processor = new ElevationProcessor();
      const ARM_HORIZONTAL = { x: 1, y: 0, z: 0 };
      processor.process({
        timestampMs: 0,
        accelerationG: ARM_HORIZONTAL,
        angularVelocityRadPerSec: NO_ROTATION,
      });
      expect(
        processor.process({
          timestampMs: 20,
          accelerationG: ARM_HORIZONTAL,
          angularVelocityRadPerSec: { x: NaN, y: 0, z: 0 },
        }),
      ).toBeNull();
      // A leaked NaN would make every later output NaN.
      const result = processor.process({
        timestampMs: 40,
        accelerationG: ARM_HORIZONTAL,
        angularVelocityRadPerSec: NO_ROTATION,
      });
      expect(result?.complementaryAngleDegrees).toBeCloseTo(90);
    });
  });
});
