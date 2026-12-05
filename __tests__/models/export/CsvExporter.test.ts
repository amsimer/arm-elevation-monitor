import { buildFileName, toCsv } from "@/models/export/CsvExporter";
import { Recording } from "@/models/types/Recording";

describe("CsvExporter", () => {
  // X1
  test("toCsv_writesHeaderAndRowsWithTimeFromFirstSample", () => {
    const recording = new Recording("internal", new Date(2026, 11, 5));
    recording.add({
      timestampMs: 1000,
      rawAngleDegrees: 12.3456,
      ewmaAngleDegrees: 90,
      complementaryAngleDegrees: 45.5,
    });
    recording.add({
      timestampMs: 1020.4,
      rawAngleDegrees: -1.234,
      ewmaAngleDegrees: 0.1,
      complementaryAngleDegrees: 7,
    });

    expect(toCsv(recording)).toBe(
      "time_s,raw_deg,algorithm1_ewma_deg,algorithm2_complementary_deg\r\n" +
        "0.000,12.35,90.00,45.50\r\n" +
        "0.020,-1.23,0.10,7.00\r\n",
    );
  });

  // X2
  test("buildFileName_usesSensorAndZeroPaddedLocalStartTime", () => {
    const recording = new Recording("internal", new Date(2026, 11, 5, 9, 3, 7));

    expect(buildFileName(recording)).toBe(
      "elevation_internal_2026-12-05_09-03-07.csv",
    );
  });
});
