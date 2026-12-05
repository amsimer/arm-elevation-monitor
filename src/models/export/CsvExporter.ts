import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";

import type { Recording } from "../types/Recording";

/**
 * Column names (SPEC OQ-05): time from the first sample, then the raw angle
 * and both algorithms, so one Excel chart can compare them on one time axis.
 */
export const CSV_HEADER =
  "time_s,raw_deg,algorithm1_ewma_deg,algorithm2_complementary_deg";

/** RFC 4180 line ending; Excel reads it on Windows and macOS. */
const LINE_END = "\r\n";
/** 1 ms resolution: the sensor delivers a sample every ~20 ms. */
const TIME_DECIMALS = 3;
/** 0.01° is far below the sensor noise; more digits only grow the file. */
const ANGLE_DECIMALS = 2;
const MS_PER_SECOND = 1000;

const CSV_MIME_TYPE = "text/csv";
/** iOS type identifier for CSV, so the share sheet offers apps that open CSV. */
const CSV_UTI = "public.comma-separated-values-text";

/**
 * Turns a recording into CSV text: standard ',' separator and '.' decimal
 * mark (OQ-05), one row per sample, time in seconds from the first sample.
 * An empty recording gives only the header line.
 */
export function toCsv(recording: Recording): string {
  const samples = recording.samples;
  const firstTimestampMs = samples[0]?.timestampMs ?? 0;
  const rows = samples.map((sample) =>
    [
      ((sample.timestampMs - firstTimestampMs) / MS_PER_SECOND).toFixed(
        TIME_DECIMALS,
      ),
      sample.rawAngleDegrees.toFixed(ANGLE_DECIMALS),
      sample.ewmaAngleDegrees.toFixed(ANGLE_DECIMALS),
      sample.complementaryAngleDegrees.toFixed(ANGLE_DECIMALS),
    ].join(","),
  );
  return [CSV_HEADER, ...rows].join(LINE_END) + LINE_END;
}

/**
 * File name from the sensor and the local start time, e.g.
 * `elevation_internal_2026-12-05_09-03-07.csv` — unique per measurement,
 * sorts by time, and has no ':' (not allowed in file names).
 */
export function buildFileName(recording: Recording): string {
  const time = recording.startedAt;
  const date = [
    time.getFullYear(),
    pad(time.getMonth() + 1),
    pad(time.getDate()),
  ].join("-");
  const clock = [time.getHours(), time.getMinutes(), time.getSeconds()]
    .map(pad)
    .join("-");
  return `elevation_${recording.sensorName}_${date}_${clock}.csv`;
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

/**
 * Exports a recording (B-06): writes the CSV as a temporary file in the cache
 * folder and opens the system share sheet with it (Files, AirDrop, Mail, …).
 */
export class CsvExporter {
  /**
   * Resolves when the share sheet is closed (also when the user cancels).
   * Rejects if sharing is not available or the file cannot be written.
   */
  async exportRecording(recording: Recording): Promise<void> {
    if (!(await Sharing.isAvailableAsync())) {
      throw new Error("Sharing is not available on this device.");
    }
    const file = new File(Paths.cache, buildFileName(recording));
    // Same name twice (two exports in one second) replaces the old copy.
    file.create({ overwrite: true });
    await file.write(toCsv(recording));
    await Sharing.shareAsync(file.uri, {
      mimeType: CSV_MIME_TYPE,
      UTI: CSV_UTI,
    });
  }
}
