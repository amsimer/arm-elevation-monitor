# TEST_REPORT.md

**Appendix A of the Lab B:3 submission.** Lists which parts of the logic were tested, which test cases were written, and the results; the **test files are attached** to this appendix in the submission. All testing is done on the physical iPhone — a browser preview does not count.

Proves the tests were run, what they test, and that key tests can be made to fail (mutation test).
The AI may draft Jest results; **the student confirms them** and records the on-device results.

---

## 1. Unit tests (Jest)

| Component | Test name | Requirement | Result | Confirmed by student |
|---|---|---|---|---|
| InternalSensorSource | I1 `start_setsTwentyMsInterval_andMapsMeasurementToSensorSample` (M1 name; updated in M3, see below) | B-01, OQ-02 | Pass (2026-12-03) | ☑ Santiago (2026-12-03) |
| InternalSensorSource | I2 `stop_removesSubscription_andIsNoOpWhenNotStarted` | B-02 | Pass | ☑ Santiago (2026-12-03) |
| InternalSensorSource | I3 `start_whenSensorUnavailable_rejectsWithUnavailable` | B-01 | Pass | ☑ Santiago (2026-12-03) |
| InternalSensorSource | I4 `start_whenPermissionDenied_rejectsWithPermissionDenied` | B-01 | Pass | ☑ Santiago (2026-12-03) |
| ElevationProcessor | P1 `process_armDown_returnsZeroDegrees` | OQ-01 | Pass | ☑ Santiago (2026-12-03) |
| ElevationProcessor | P2 `process_armHorizontal_returnsNinetyDegrees` (4 cases) | OQ-01 | Pass | ☑ Santiago (2026-12-03) |
| ElevationProcessor | P3 `process_armHalfwayUp_returnsFortyFiveDegrees` | OQ-01 | Pass | ☑ Santiago (2026-12-03) |
| ElevationProcessor | P4 `process_angleIsIndependentOfMagnitude` | OQ-01 | Pass | ☑ Santiago (2026-12-03) |
| ElevationProcessor | P5 `process_invalidAcceleration_returnsNull` (4 cases) | Q-03 (oral Q4) | Pass | ☑ Santiago (2026-12-03) |
| ElevationProcessor | P6 `process_passesTimestampThrough` | B-05 (prep) | Pass | ☑ Santiago (2026-12-03) |
| ObservableViewModel | O1 `setState_notifiesListeners_untilTheyUnsubscribe` | Q-04 | Pass | ☑ Santiago (2026-12-03) |
| HomeViewModel | H1 `checkSensor_whenAvailable_setsAvailable` | B-01 | Pass | ☑ Santiago (2026-12-03) |
| HomeViewModel | H2 `checkSensor_whenIsAvailable…_setsUnavailable` (returns false / throws) | B-01 | Pass | ☑ Santiago (2026-12-03) |
| MeasurementViewModel | M1 `start_thenSample_measuringWithCurrentAngle` | B-01 | Pass | ☑ Santiago (2026-12-03) |
| MeasurementViewModel | M2 `stop_stopsSourceAndIgnoresLaterSamples` | B-02 | Pass | ☑ Santiago (2026-12-03) |
| MeasurementViewModel | M3 `start_whenSourceRejects_setsErrorWithMessage` | B-01 | Pass | ☑ Santiago (2026-12-03) |
| MeasurementViewModel | M4 `stop_duringPendingStart_endsStoppedWithSensorStopped` | B-02 (oral Q12) | Pass | ☑ Santiago (2026-12-03) |
| EwmaFilter | E1 `filter_firstInput_returnsInputUnchanged` | B-03 | Pass (2026-12-04) | ☑ Santiago (2026-12-04) |
| EwmaFilter | E2 `filter_appliesEwmaFormula` (α = 0.2: 0, 10, 10 → 0, 2, 3.6) | B-03 | Pass | ☑ Santiago (2026-12-04) |
| EwmaFilter | E3 `filter_withAlphaOne_returnsInput` | B-03 | Pass | ☑ Santiago (2026-12-04) |
| EwmaFilter | E4 `reset_makesNextInputSeedAgain` | B-03 | Pass | ☑ Santiago (2026-12-04) |
| EwmaFilter | E5 `constructor_withAlphaOutOfRange_throws` (4 cases) | B-03 | Pass | ☑ Santiago (2026-12-04) |
| ElevationProcessor | P7 `process_returnsRawAndEwmaAngle` | B-03 | Pass | ☑ Santiago (2026-12-04) |
| ElevationProcessor | P8 `process_invalidSample_doesNotUpdateFilter` (90°, invalid, 90° → 90) | B-03 (oral Q4) | Pass | ☑ Santiago (2026-12-04) |
| ElevationProcessor | P9 `reset_seedsFilterFromNextSample` | B-03 | Pass | ☑ Santiago (2026-12-04) |
| MeasurementViewModel | M1, M2 updated for `latestElevation` (M1 also checks EWMA = raw on the first sample) | B-01, B-02, B-03 | Pass | ☑ Santiago (2026-12-04) |
| MeasurementViewModel | M5 `start_again_resetsFilterAndClearsLatestElevation` | B-03 (oral Q11) | Pass | ☑ Santiago (2026-12-04) |
| ComplementaryFilter | C1 `filter_firstInput_returnsAccelerationAngle` | B-04 | Pass (2026-12-04) | ☑ Santiago (2026-12-04) |
| ComplementaryFilter | C2 `filter_integratesGyroRateOverTimestampDelta` (α = 0.02: seed 0°, then 0°, 90°/s, Δt 100 ms → 8.82) | B-04, OQ-02 | Pass | ☑ Santiago (2026-12-04) |
| ComplementaryFilter | C3 `filter_withoutRotation_pullsTowardAccelerationAngle` (α = 0.5: 0 → 5 → 7.5) | B-04 | Pass | ☑ Santiago (2026-12-04) |
| ComplementaryFilter | C4 `filter_unusableTimeStep_reseeds` (3 cases: Δt 0, negative, 600 ms) | B-04 | Pass | ☑ Santiago (2026-12-04) |
| ComplementaryFilter | C5 `reset_seedsFromNextInput` | B-04 | Pass | ☑ Santiago (2026-12-04) |
| ComplementaryFilter | C6 `constructor_alphaOutOfRange_throws` (4 cases) | B-04 | Pass | ☑ Santiago (2026-12-04) |
| ElevationProcessor | P10 `computeElevationRateDegPerSec` (5 cases: raising, lowering, other axis, twist, arm down) | B-04, OQ-01 | Pass | ☑ Santiago (2026-12-04) |
| ElevationProcessor | P11 `process_returnsComplementaryAngle` (α = 0.5 → 47.86) | B-04 | Pass | ☑ Santiago (2026-12-04) |
| ElevationProcessor | P12 `process_invalidGyro_doesNotReachComplementaryFilter` | B-04 (oral Q4) | Pass | ☑ Santiago (2026-12-04) |
| InternalSensorSource | I5 `start_pairsEachAccelerationWithLatestRotation_dropsBeforeFirstRotation` | B-04, Q-05 | Pass | ☑ Santiago (2026-12-04) |
| InternalSensorSource | I1–I4 updated for the gyroscope (I1 `…andMapsMeasurementsToSensorSample` incl. gyro, I2 `stop_removesBothSubscriptions…`, I3/I4 2 cases each: accelerometer or gyroscope) | B-01, B-02, B-04 | Pass | ☑ Santiago (2026-12-04) |
| ElevationProcessor | P5 renamed `process_invalidSample_returnsNull` (6 cases, + non-finite gyro); P9 renamed `reset_seedsBothFiltersFromNextSample` (also Algorithm 2, second sample at 100 ms) | B-03, B-04 | Pass | ☑ Santiago (2026-12-04) |
| MeasurementViewModel | M1 also checks Algorithm 2 = raw on the first sample; fake source emits a zero gyro | B-04 | Pass | ☑ Santiago (2026-12-04) |
| CsvExporter | X1 `toCsv_writesHeaderAndRowsWithTimeFromFirstSample` (1000 / 1020.4 ms → `0.000` / `0.020`, 2-decimal angles, `.` decimal, CRLF) | B-06, OQ-05 | Pass (2026-12-05) | ☑ Santiago (2026-12-05) |
| CsvExporter | X2 `buildFileName_usesSensorAndZeroPaddedLocalStartTime` (→ `elevation_internal_2026-12-05_09-03-07.csv`) | B-06, OQ-05 | Pass | ☑ Santiago (2026-12-05) |
| MeasurementViewModel | M6 `stop_afterSamples_exportsRecordingWithAllSamplesInOrder` | B-05, B-06 | Pass | ☑ Santiago (2026-12-05) |
| MeasurementViewModel | M7 `exportRecording_whenEmptyOrMeasuring_doesNotExport` | B-06 | Pass | ☑ Santiago (2026-12-05) |
| MeasurementViewModel | M8 `exportRecording_whenExporterRejects_setsErrorAndAllowsRetry` | B-06 (oral Q17) | Pass | ☑ Santiago (2026-12-05) |
| MeasurementViewModel, HomeViewModel | Setup only: fake sources get `sensorName`; MeasurementViewModel tests inject a fake exporter (no assertion changed) | — | Pass | ☑ Santiago (2026-12-05) |
| buildLinePath | G1 `buildLinePath_mapsTimeToXAndAngleToInvertedY` (→ `"M0,180 L50,90 L100,0"`) | F-01 | Pass (2026-12-05) | ☑ Santiago (2026-12-05) |
| buildLinePath | G2 `buildLinePath_anglesOutsideAxis_drawnAtTheEdge` (−5°, 200° → `"M0,180 L100,0"`) | F-01 | Pass | ☑ Santiago (2026-12-05) |
| buildLinePath | G3 `buildLinePath_manySamples_keepsAtMostTwoPerPixelAndThePeak` (1000 samples, 10 px → ≤ 20 points, 90° spike kept) | F-01 | Pass | ☑ Santiago (2026-12-05) |
| buildLinePath | G4 `buildLinePath_emptyOrSingleSample_noPathOrNoNaN` (→ `""`, `"M0,90"`) | F-01 | Pass | ☑ Santiago (2026-12-05) |
| MeasurementViewModel | M9 `chartWindow_updatesOnlyEvery100MsOfSampleTime` | F-01 | Pass | ☑ Santiago (2026-12-05) |
| MeasurementViewModel | M10 `chartWindow_whileMeasuring_showsOnlyTheLast10Seconds` | F-01 | Pass | ☑ Santiago (2026-12-05) |
| MeasurementViewModel | M11 `chartWindow_afterStop_showsTheWholeRecording` | F-01 | Pass | ☑ Santiago (2026-12-05) |
| MeasurementViewModel | Setup only: the fake source's `emitAccelerationG` gets an optional `timestampMs` (default 0; M1–M8 unchanged) | — | Pass | ☑ Santiago (2026-12-05) |
| InternalSensorSource | I6 `start_calledTwiceWhileStarting_subscribesOnce` | Q-05, H-01 (oral Q12) | Pass (2026-12-05) | ☑ Santiago (2026-12-05) |
| InternalSensorSource | I7 `stop_duringPendingStart_neverSubscribes` | B-02 (oral Q12, Q18) | Pass | ☑ Santiago (2026-12-05) |
| MeasurementViewModel | M12 `start_afterError_retriesAndMeasures` | H-02 | Pass | ☑ Santiago (2026-12-05) |
| MeasurementViewModel | M3 changed (M6) → `start_whenSourceRejects_setsErrorTextForKind` (`test.each`: permissionDenied, unavailable, plain Error → matching `START_ERROR_TEXT` entry) | B-01, H-02 (oral Q17) | Pass | ☑ Santiago (2026-12-05) |
| MeasurementViewModel | M4 changed (M6) → `stop_duringPendingStart_endsNoDataWithSensorStopped` (expects `"noData"`) | B-02, H-02 | Pass | ☑ Santiago (2026-12-05) |
| MeasurementViewModel | M7 changed (M6): also expects status `"noData"` after Stop without samples | B-06, H-02 | Pass | ☑ Santiago (2026-12-05) |

M0 (setup) had no unit tests (`jest --passWithNoTests`, decision 2026-12-02). M1 (2026-12-03): 17 tests in 5 files under `__tests__/` (24 Jest cases, because P2, P5 and H2 use `test.each`); flag removed. Done gate: Jest 5/5 suites, 24/24 cases; `npx expo lint` 0 problems; `npx tsc --noEmit` 0 errors.
M2 (2026-12-04): 9 new tests (E1–E5, P7–P9, M5) + M1/M2 updated; 6 suites, 36 Jest cases (E5 uses `test.each`). Formula tests set α = 0.2 explicitly, so they do not depend on the chosen default (0.1). Done gate: Jest 6/6 suites, 36/36 cases; lint 0 problems; tsc 0 errors (re-run after each α change).
M3 (2026-12-04): 10 new tests (C1–C6, P10–P12, I5) + I1–I4, P5, P9, M1 updated; 7 suites, 59 Jest cases (C4, C6, P10, I3, I4, P5 use `test.each`). Filter tests set α explicitly except C1/P9/P12, which do not depend on its value. Done gate: Jest 7/7 suites, 59/59 cases; lint 0 problems (after Prettier `--fix` of 2 line wraps); tsc 0 errors — re-run after the temporary on-device diagnostics were removed.
M4 (2026-12-05): 5 new tests (X1, X2, M6–M8) + setup of the ViewModel test fakes; 8 suites, 64 Jest cases. Not written (student's choice): X3 mocked file + share glue, M9 restart clears the recording. Done gate: Jest 8/8 suites, 64/64 cases; lint 0 problems; tsc 0 errors (after adding `sensorName` to the HomeViewModel test fake). `npx expo-doctor`: patch updates available for `expo` and `expo-router` (not caused by M4, left for the student).
M5 (2026-12-05): 7 new tests (G1–G4 in the new `__tests__/utils/buildLinePath.test.ts`, M9–M11) + setup of the fake source's timestamp; 9 suites, 71 Jest cases. Not written (student's choice): M5 extended with "restart clears `chartWindow`". Done gate: Jest 9/9 suites, 71/71 cases; lint 0 problems; tsc 0 errors — re-run after each of the two layout changes (lint `--fix` re-indented the screen). `npx expo-doctor`: no issue from `react-native-svg`; patch updates for `expo`, `expo-router` and now also `@expo/ui` (deferred to M6).
M6 (2026-12-05): first `npx expo install --fix` (approved) + `npx expo-doctor` 20/20 + done gate on the unchanged code (71/71). Then 3 new tests (I6, I7, M12), M3 (now `test.each`, +2 cases), M4 and M7 changed; M9–M11 unchanged (they cover the `ChartWindowBuilder` refactor through the ViewModel's state); 9 suites, 76 Jest cases. Not written (student's choice): H3 Home "Check again". Done gate: Jest 9/9 suites, 76/76 cases; lint 0 problems (after Prettier `--fix` of line wraps); tsc 0 errors — re-run after the temporary on-device forced failures were removed and after the mutation tests.

---

## 2. Mutation tests

For each key test: what was changed in the production code, and did the test fail as expected?

| Test name | Change made in production code | Test failed? | Reverted? |
|---|---|---|---|
| P1, P3, P4 (ElevationProcessor) | `ElevationProcessor.ts`: `atan2(√(x²+z²), −y)` → `atan2(√(x²+z²), y)` (sign of y flipped) | Yes — 3 failed (arm down read 180°) | Yes (2026-12-03) |
| M4 (MeasurementViewModel) | `MeasurementViewModel.ts`: race guard `if (token !== this.startToken)` → `if (false)` | Yes — 1 failed (status "measuring" after Stop) | Yes |
| P5 (ElevationProcessor) | `ElevationProcessor.ts`: near-zero guard `Math.hypot(x, y, z) < MIN_VALID_ACCELERATION_G` removed | Yes — 2 cases failed (zero and tiny vectors) | Yes |

Run by the AI on 2026-12-03; after reverting, the full suite passed again (24/24).

| Test name | Change made in production code | Test failed? | Reverted? |
|---|---|---|---|
| E2 (EwmaFilter) | `EwmaFilter.ts`: `α·x + (1−α)·y(n−1)` → `(1−α)·x + α·y(n−1)` (weights swapped) | Yes — 4 failed (E2, E3, P7, P8) | Yes (2026-12-04) |
| P8 (ElevationProcessor) | `ElevationProcessor.ts`: invalid sample fed to the filter as 0° before `return null` (what happens if the filter is called before the check: `0.2 · null = 0`) | **First run: No — survived.** The original P8 (0°, invalid, 90°) started at 0°, so a leaked 0 changed nothing. P8 changed to 90°, invalid, 90° (approved by the student); **second run: Yes — 1 failed** (75.6 instead of 90) | Yes |
| M5 (MeasurementViewModel) | `MeasurementViewModel.ts`: `this.processor.reset()` removed from `start()` | Yes — 1 failed (M5) | Yes |

Run by the AI on 2026-12-04 (α default 0.2 at the time); after reverting, the full suite passed again (36/36).

| Test name | Change made in production code | Test failed? | Reverted? |
|---|---|---|---|
| C2, C4 (ComplementaryFilter) | MT-A `ComplementaryFilter.ts`: Δt = fixed 0.02 s instead of `(timestampMs − previousTimestampMs) / 1000` | Yes — 4 failed (C2 + 3 × C4) | Yes (2026-12-04) |
| C2 (ComplementaryFilter) | MT-B `ComplementaryFilter.ts`: weights swapped, `(1−α)·x₁ + α·x₂` | Yes — 1 failed (C2) | Yes |
| C4 (ComplementaryFilter) | MT-C `ComplementaryFilter.ts`: `stepSeconds <= MAX_GYRO_STEP_SECONDS` → `true` (no reseed after a gap) | Yes — 1 failed (C4, 600 ms case) | Yes |
| P10, P11 (ElevationProcessor) | MT-D `ElevationProcessor.ts`: rate sign flipped, `d_x·ω_z − d_z·ω_x` | Yes — 4 failed (3 × P10, P11) | Yes |
| P9 (ElevationProcessor) | MT-E `ElevationProcessor.ts`: `this.complementaryFilter.reset()` removed from `reset()` | Yes — 1 failed (P9) | Yes |
| I5 (InternalSensorSource) | MT-F `InternalSensorSource.ts`: `if (angularVelocity === null) return;` removed | Yes — 1 failed (I5) | Yes |

Run by the AI on 2026-12-04 with a script that applied one change at a time, ran the matching test file and restored the source; afterwards the full suite passed again (59/59). Note on P9: its second sample is at t = 100 ms on purpose — at t = 0 the filter would reseed because Δt = 0, so P9 would pass even with MT-E.

| Test name | Change made in production code | Test failed? | Reverted? |
|---|---|---|---|
| X1 (CsvExporter) | `CsvExporter.ts`: `(timestampMs − firstTimestampMs) / 1000` → `timestampMs / 1000` (time not measured from the first sample) | Yes — 1 failed (X1) | Yes (2026-12-05) |
| X2 (CsvExporter) | `CsvExporter.ts`: `getMonth() + 1` → `getMonth()` (month off by one) | Yes — 1 failed (X2) | Yes |
| M6 (MeasurementViewModel) | `MeasurementViewModel.ts`: `this.recording?.add(elevation)` removed | Yes — 2 failed (M6, M8) | Yes |
| M7 (MeasurementViewModel) | `MeasurementViewModel.ts`: `!this.state.canExport` removed from the `exportRecording()` guard | Yes — 1 failed (M7) | Yes |
| M8 (MeasurementViewModel) | `MeasurementViewModel.ts`: `finally { setState({ isExporting: false }) }` removed | Yes — 1 failed (M8) | Yes |

Run by the AI on 2026-12-05 with a Node script in the session's temp folder (one change at a time, matching test file, source restored); afterwards the full suite passed again (64/64).

| Test name | Change made in production code | Test failed? | Reverted? |
|---|---|---|---|
| M9 (MeasurementViewModel) | MU1 `MeasurementViewModel.ts`: `< CHART_REFRESH_INTERVAL_MS` → `< 0` (no 100 ms throttle) | Yes — 1 failed (M9) | Yes (2026-12-05) |
| M10 (MeasurementViewModel) | MU2 `MeasurementViewModel.ts`: `startMs = Math.max(originMs, latestMs − LIVE_CHART_WINDOW_MS)` → `originMs` (no 10 s cutoff) | Yes — 1 failed (M10) | Yes |
| M11 (MeasurementViewModel) | MU3 `MeasurementViewModel.ts`: `chartWindow: this.buildFullChartWindow()` removed from `stop()` (live window stays after Stop) | Yes — 1 failed (M11) | Yes |
| G1 (buildLinePath) | MU4 `buildLinePath.ts`: `size.height − fraction · size.height` → `fraction · size.height` (y not inverted) | Yes — 1 failed (G1) | Yes |
| G2 (buildLinePath) | MU5 `buildLinePath.ts`: clamping to 0–180° removed | Yes — 1 failed (G2) | Yes |
| G3 (buildLinePath) | MU6 `buildLinePath.ts`: `samples.length > 2 · size.width` → `false` (no min/max downsampling) | Yes — 1 failed (G3) | Yes |
| G4 (buildLinePath) | MU7 `buildLinePath.ts`: zero-duration guard `durationMs > 0 ? … : 0` → always divide (NaN) | Yes — 1 failed (G4) | Yes |

Run by the AI on 2026-12-05 with a Node script in the session's temp folder (one change at a time, only the matching test, source restored); afterwards the full suite passed again (71/71).

| Test name | Change made in production code | Test failed? | Reverted? |
|---|---|---|---|
| I6 (InternalSensorSource) | MV1 `InternalSensorSource.ts`: `this.isStarted = true;` removed (guard never set) | Yes — 1 failed (I6) | Yes (2026-12-05) |
| I7 (InternalSensorSource) | MV2 `InternalSensorSource.ts`: `if (this.stopCount !== stopCountAtStart) return;` removed | Yes — 1 failed (I7) | Yes |
| M12 (MeasurementViewModel) | MV3 `MeasurementViewModel.ts`: `startError: null` removed from the reset in `start()` (old error stays after a retry) | Yes — 1 failed (M12) | Yes |
| M3 (MeasurementViewModel) | MV4 `StartErrorText.ts`: kind mapping replaced by `"unknown"` for every error | Yes — 2 cases failed (permissionDenied, unavailable; the plain-Error case correctly still passed) | Yes |
| M4, M7 (MeasurementViewModel) | MV5 `MeasurementViewModel.ts`: `status: hasData ? "stopped" : "noData"` → `status: "stopped"` | Yes — 2 failed (M4, M7) | Yes |

Run by the AI on 2026-12-05 with a Node script in the session's temp folder (one change at a time, only the matching test file, source restored byte for byte). The first attempt of MV3 changed the identical text in the constructor's initial state instead of `start()` (no test failed); it was re-run on the occurrence in `start()` and was killed. Afterwards the full suite passed again (76/76), lint and tsc clean.

---

## 3. On-device tests (iPhone)

Run by the student after all Jest tests pass.

| # | Milestone | Starting state | Action | Expected result | Actual result | Pass |
|---|---|---|---|---|---|---|
| 1 | M0 | Done gate passed 2026-12-02 (Jest: no tests, exit 0; lint: 0 problems; tsc: 0 errors; expo-doctor: 20/20) | `npx expo start` on the PC, scan the QR code with the iPhone | Expo Go opens a blank screen showing "Arm Elevation Monitor" | App opened in Expo Go on the iPhone and showed the title "Arm Elevation Monitor" (reported by the student, 2026-12-02) | ☑ |
| 2 | M1 | Done gate passed 2026-12-03 (Jest 24/24, lint 0, tsc 0); phone strapped to the outer upper arm, top toward the shoulder | Home: wait for "Phone sensor ready" → Start measurement → arm down → raise to horizontal → rotate arm about its axis → Stop → Back; also leave mid-measurement and start again | Status ready, button enabled; live angle ≈ 0° arm down, ≈ 90° horizontal, barely changes with rotation; Stop freezes the angle ("Stopped", "Back to home"); restart works | Everything worked as expected (reported by the student, 2026-12-03) | ☑ |
| 3 | M2 | Done gate passed 2026-12-04 (Jest 36/36, lint 0, tsc 0); strapped as in M1 | Start → hold still → slow raise to horizontal → quick 0°→90°→0° → Stop → start again with the arm raised; repeated with α = 0.2, 0.3 and 0.1 | Large (EWMA) number steadier than Raw; ≈ 0° down, ≈ 90° horizontal; EWMA trails on the quick motion; restart shows the new angle immediately | Everything works. Arm down reads a few degrees above 0° because the arm does not hang exactly vertical (0° when the phone is held fully vertical). α = 0.1 chosen: least flicker, changes easy to see (reported by the student, 2026-12-04) | ☑ |
| 4 | M3 | Done gate passed 2026-12-04 (Jest 59/59, lint 0, tsc 0); strapped as in M1 | Start → arm down → slow and quick 0°→90°→0° → hold at 90° → sign check with the screen facing outward and forward → Stop/Back/Start | Algorithm 2 goes up when the arm rises (any screen direction); on the quick motion Algorithm 2 leads Algorithm 1; no drift while holding | Sign check: both algorithms go the same (correct) way. First impression: Algorithm 1 reached 90°/0° before Algorithm 2. **Diagnosed with temporary logs:** (1) α = 0.001 (almost pure gyro) + per-second log: gyro at 50/s, ≤ 20 ms old, rate +117°/s raising and −43°/s lowering; (2) pure-gyro integral vs raw every 0.25 s: matched within ~2° over 7°→92°→7° (single axis ω_x was ~10° off); (3) α back to 0.02 + ViewModel log: mid-raise raw 28.7 / Alg 1 18.3 / **Alg 2 29.9**, mid-lower raw 57.1 / Alg 1 71.9 / **Alg 2 55.9** — Algorithm 2 leads both ways. The perceived lag was the slow creep while holding (92°→97°), which the accelerometer follows first; the student then saw "faster going down, slower up, but very close". Code correct; logs removed, done gate re-run (reported by the student, 2026-12-04) | ☑ |
| 5 | M4 | Done gate passed 2026-12-05 (Jest 64/64, lint 0, tsc 0); strapped as in M1 | Start → slow and quick 0°→90°→0° → Stop → Export CSV → share sheet → move the file to the PC → open in Excel → plot Algorithm 1 and 2 against `time_s` | Export button only after Stop with data; share sheet with `elevation_internal_<date>_<time>.csv`; Excel shows 4 columns with `time_s` from 0.000; plots: on the quick motion Algorithm 1 lags with a lower peak, Algorithm 2 follows raw | On-device test passed; the CSV opens in Excel; slow and quick runs plotted, results as expected, α kept (reported by the student, 2026-12-05) | ☑ |
| 6 | M5 | Done gate passed 2026-12-05 (Jest 71/71, lint 0, tsc 0); strapped as in M1 | Start → watch the graph during a slow (10 s) and a quick (1 s) 0°→90°→0° motion → Stop → check the full graph → Export CSV → start again | "No data yet", then the line grows from the left and scrolls after 10 s; numbers do not stutter; on the quick motion Algorithm 1 trails, Algorithm 2 follows raw; after Stop the whole run (0.0 s … end) with the quick peak; export works; new measurement starts empty | Graph passed. Layout issues found and fixed: (1) the status text was cut off by the black top area → `SafeAreaView`, subtle status, graph centred, buttons at the bottom; (2) the status text was then behind the "Measurement" header → moved right above the graph. Both re-tested and passed (reported by the student, 2026-12-05) | ☑ |
| 7 | M6 | Done gate passed 2026-12-05 (Jest 76/76, lint 0, tsc 0); strapped as in M1 | Home → Start → Stop at once → Measure again → Stop with data → Export CSV; slow and quick 0°→90°→0° runs | Home without header, Start at the bottom; spinner while starting; "No data recorded" panel when stopped before the first sample; Measure again starts clean; Export / Measure again / Back after Stop; numbers, graph and export as at M5 | Everything worked. Stop "right away" still showed "Stopped" with data: the sensor starts in well under a second, so the first sample had already arrived (the no-data panel was then checked in forced run 5). The Home spinner is too short to see on an iPhone (reported by the student, 2026-12-05) | ☑ |
| 8 | M6 | Temporary forced failures, one reload each, removed afterwards (iOS cannot produce these states) | Run 1 `isAvailable()` → false; run 2 start rejects `permissionDenied`; run 3 `unavailable`; run 4 plain Error; run 5 no samples delivered; run 6 export rejects | 1: red "Motion sensors not available" panel + Check again, Start disabled; 2–4: error panel with the matching title/advice (no developer text) + Try again / Back; 5: "Waiting for data…", Stop → "No data recorded" + Measure again; 6: red export error above Export CSV, retry possible | All six as expected (reported by the student, 2026-12-05). Run 1: the Check again spinner was not visible (forced result returns instantly). Between run 5 and 6 the AI's removal of the run 5 change commented out the `onSample(...)` line, so no data arrived; found on the iPhone, fixed, sensor tests re-run (9/9), run 6 then passed; afterwards a normal run + export was re-checked on the iPhone and the full done gate re-run (76/76) | ☑ |

---

## 4. Measurement runs for the presentation

| Sensor | Motion | Duration | CSV file | Plot made | Notes |
|---|---|---|---|---|---|
| Internal | 0°→90°→0° slow | ~10 s | `elevation_internal_…csv` (2026-12-05) | ☑ | All three close (reported by the student) |
| Internal | 0°→90°→0° quick | ~1 s | `elevation_internal_…csv` (2026-12-05) | ☑ | Algorithm 1 lags with a lower peak, Algorithm 2 follows raw (reported by the student) |
| Polar | 0°→90°→0° slow | ~10 s | | ☐ | |
| Polar | 0°→90°→0° quick | ~1 s | | ☐ | |
