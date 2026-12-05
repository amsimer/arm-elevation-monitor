# SPEC.md — Arm Elevation Monitor (Lab B:3)

Living requirements document. Read by the AI at the start of every session and updated at the end of every session (Section 9).

---

## 1. AI meta-instructions

> Read **CONTEXT.md**, **SPEC.md** and **STYLE.md** before anything else. Where they conflict with the student's request, point out the conflict — the student decides.

**Working method**
1. Before writing code for a task, **ask the questions you need answered and present your plan** (files/classes, requirement IDs, open questions it resolves). Wait for the student's go-ahead.
2. Never assume a decision that is listed under Open questions (Section 5) or not written in these files. Ask, one question at a time, with a recommendation.
3. Before coding a component, propose the details of its entry in Section 4 (inputs/outputs, edge cases, test ideas). The student confirms.
4. Write the initial code, then explain the key parts briefly so the student can explain every line at the presentation.
5. **Run the done gate: Jest (`npm test`), lint (`npx expo lint`) and typecheck (`npx tsc --noEmit`).** If any fail, fix them without involving the student. Only when all three pass, hand over to the student for on-device testing. _(Reviewed by: Santiago, 2026-12-02)_
6. The student tests on the iPhone and either tells you what to change or changes it themselves. Do not overwrite the student's own changes without asking.
7. Work milestone by milestone (Section 8). Do not start work belonging to a later milestone without asking.
8. Do not add a library without asking; record every approved library in the Decision log (Section 6).
9. **Never run `git commit`.** The student does all commits. Each session works on one milestone; at the end of the session/milestone, remind the student to commit and suggest a commit message. _(Reviewed by: Santiago, 2026-12-02)_
10. **Tests:** write only the tests listed in the component's confirmed spec (Section 4, "Test ideas"). Any extra test — e.g. one thought of while fixing a failure — needs the student's approval in chat first. _(Reviewed by: Santiago, 2026-12-02)_

**Documentation rules**
- The AI may **draft** requirement ticks (Section 3) and entries in `docs/LLM_PROCESS.md` and `docs/TEST_REPORT.md`; the student confirms or edits them. Drafted ticks are marked `◐ (AI draft)` until the student confirms.
- **Confirmation in chat:** the AI asks the student for reviews, confirmations, time spent, opinions etc. directly in the chat, **one question at a time**, then writes the answers into the files and marks them `Reviewed by: Santiago` (or adds the time given). Purely factual content (dates, file names, what was created, test output) is written without asking.
- The AI must **never** write content in `docs/REFLECTION.md`, not even if asked. It may suggest questions to reflect on, but not answer them. **Exception:** when the student asks, the AI may add or rename **headings** in the REFLECTION.md template — never content. _(Reviewed by: Santiago, 2026-12-02)_
- All code, comments and documentation in **English**.
- Remind the student of the **end-of-session ritual (Section 9)** at the end of every session.

---

## 2. Project facts

| Course | Lab | Platform | Language | Team | Grade target |
|---|---|---|---|---|---|
| HI1033 / CM2001 | B:3 — Programming & Sensors | React Native (Expo), iPhone | TypeScript | Solo | 2 points (higher level) |

| Choice | Value |
|---|---|
| Extra features | F-01 live graph (required: covers the basic level's "at least one extra feature"); F-03 background recording (Polar sensor only) — **optional** last milestone (M9), only if time remains after M8 (moved from M8 on 2026-12-05) _(Reviewed by: Santiago, 2026-12-02)_ |
| Higher-level option (Lab B:3) | **Option A — External Bluetooth sensor** (chosen before starting, as the PDF requires). Not chosen: Option B — GPS tracking with a map |
| Bluetooth sensor | Polar Verity Sense (the PDF allows Polar Verity Sense, Movesense or Seeed Studio XIAO nRF52840 Sense) |
| Dev setup | Windows PC + iPhone, free Apple ID |
| Expo SDK | 58 (`expo ~58.1.0`, React Native 0.88); Expo Go on the iPhone supports SDK 58 (confirmed by the student, 2026-12-02) |

---

## 2a. Architecture

A reader should understand the structure here before opening the code. Details and rules: STYLE.md (Sections 1–3); file-by-file description: README.md. Status: **planned** — files are created milestone by milestone (Section 8).

**Layers (MVVM — dependencies point only downwards: View → ViewModel → Model)**

| Layer | Lab B:3 concern | Lives in | Main files / classes | Responsibility |
|---|---|---|---|---|
| **View** | UI | `src/app/` (routes), `src/views/screens/`, `src/views/components/`, `src/utils/` | `_layout.tsx` + thin route files; `HomeScreen`, `MeasurementScreen`, `DeviceScanScreen`; `ElevationChart` + pure helper `buildLinePath` (M5) | Render ViewModel state, forward user actions, navigation. No logic (the chart's pixel math is a pure, tested helper) |
| **ViewModel** | State management | `src/viewmodels/` | `HomeViewModel`, `MeasurementViewModel`, `DeviceScanViewModel` (plain TS classes) + one generic hook; helpers `ObservableViewModel`, `ChartWindowBuilder`, `StartErrorText` (M6) | Screen state (recording, angles, devices, loading, errors) and actions (start, stop, export, connect) |
| **Model — sensors** | Sensor access ("networking": Bluetooth + internal sensors) | `src/models/sensors/` | `SensorSource` (interface), `InternalSensorSource`, `PolarSensorSource` | Acquire raw samples; both emit the same `SensorSample` |
| **Model — processing** | Data transformation | `src/models/algorithms/`, `src/models/types/` | `ElevationProcessor`, `EwmaFilter` (Algorithm 1), `ComplementaryFilter` (Algorithm 2); `SensorSample`, `ElevationSample`, `Recording` | Turn samples into elevation angles with both algorithms; hold the recording |
| **Model — export** | Data transformation / output | `src/models/export/` | `CsvExporter` | Recording → CSV → share sheet |

**How they connect**

```
HomeScreen ──► HomeViewModel ──(sensor choice)──┐
DeviceScanScreen ──► DeviceScanViewModel ──► PolarSensorSource (connect)
                                                 │
InternalSensorSource ─┐                          ▼
                      ├─► SensorSample ─► ElevationProcessor ─► ElevationSample
PolarSensorSource ────┘                    (EwmaFilter + ComplementaryFilter)
                                                 │
                     MeasurementViewModel ◄──────┘  (adds to Recording, updates state)
                        │            └─► CsvExporter ─► share sheet
                        ▼
              MeasurementScreen + ElevationChart (re-render via the ViewModel hook)
```

Key design idea: the processor depends only on the `SensorSample` type (not even on the `SensorSource` interface), and `MeasurementViewModel` connects a `SensorSource` to it; so the algorithms do not know which sensor is used, and adding a sensor means adding one `SensorSource` class. _(Wiring decided at M1, 2026-12-03.)_ ViewModels extend the generic base class `ObservableViewModel` (`src/viewmodels/`); the hook `useViewModelState` (`src/views/hooks/`) is the only React code that touches them. _Optional (M9): `BackgroundRecording` (`src/models/background/`) would keep a Polar recording running in the background and notify the user; it is not part of the core architecture._

---

## 3. Requirements checklist

Status: ☐ not started · ◐ in progress / AI draft · ☑ done (confirmed by the student).
ID scheme _(Reviewed by: Santiago, 2026-12-02)_: **B** basic · **F** extra features · **H** higher level · **D** own detailed requirements · **Q** code quality. The Lab B:3 text mentions "W-01, W-02…" (copied from the weather lab) while its own template uses B/D/H; the PDF only needs every requirement to have a unique ID, which this scheme gives, and the letter shows the grade level.
Source: Lab B:3 PDF (`Lab-B3-Sensors.pdf`, project root; replaces the Lab 1.3 PDF on 2026-12-02).

### Basic (B) — 1 point
| ID | Requirement | Milestone | Status |
|---|---|---|---|
| B-01 | Home screen where the user can connect to the internal sensor and start a measurement | M1 | ☑ (Confirmed by: Santiago, 2026-12-03) |
| B-02 | During the measurement the user can stop it | M1 | ☑ (Confirmed by: Santiago, 2026-12-03) |
| B-03 | Algorithm 1: elevation angle from linear acceleration only, smoothed with an EWMA filter `y(n) = α·x(n) + (1−α)·y(n−1)` | M2 | ☑ (Confirmed by: Santiago, 2026-12-04) |
| B-04 | Algorithm 2: elevation angle from linear acceleration + gyroscope using a complementary filter `y(n) = α·x₁(n) + (1−α)·x₂(n)`; α tuned to reduce gyro drift but still respond to orientation changes | M3 | ☑ (Confirmed by: Santiago, 2026-12-04) |
| B-05 | Both algorithms run during a recording and their values are saved | M4 | ☑ (Confirmed by: Santiago, 2026-12-05) |
| B-06 | After stopping, the user can export the data (elevation + timestamps) as CSV | M4 | ☑ (Confirmed by: Santiago, 2026-12-05) |
| B-07 | Presentation: plot (Excel OK) of exported data with Algorithm 1 and 2, for a slow (10 s) and a quick (1 s) 0°→90°→0° abduction | M4 | ☑ (Confirmed by: Santiago, 2026-12-05; internal sensor — Polar plots are H-05, M7) |
| B-08 | At least one extra feature (F-01) | M5 | ☑ (Confirmed by: Santiago, 2026-12-05) |

### Extra features (F)
| ID | Feature | Chosen | Milestone | Status |
|---|---|---|---|---|
| F-01 | Continuously updated graph of the elevation angle during measurement; graph shown after the measurement | ✔ | M5 | ☑ (Confirmed by: Santiago, 2026-12-05) |
| F-02 | Local database, separate results view, export of old results | ✘ | — | — |
| F-03 | Background recording ("all day"): continues when the user exits the app; the user is notified that recording is going on. **Implemented for the Polar sensor only** (iPhone internal sensors stop in the background) | ✔ **Optional** (not required by Lab B:3; built only if time remains after M8) | M9 | ☐ |

### Higher level (H) — 2 points (Lab B:3: judged on craft, not on a longer feature list)

The PDF has no extra checklist for 2 points: H-01 to H-03 must be evident across the whole app, plus one chosen option (H-04, Option A). H-03 is the PDF's primary criterion for the higher grade.

| ID | Requirement | Milestone | Status |
|---|---|---|---|
| H-01 | **Structured code:** a colleague can read the code without asking questions; sensor access (the PDF's "networking": Bluetooth + internal sensors), data transformation, state management and UI are distinct layers; naming is deliberate; abstractions earn their place. SPEC.md makes the architecture visible before the code is opened (Section 2a) | All (reviewed at M6 and M7) | ◐ (M6 part confirmed by: Santiago, 2026-12-05 — review done, R1–R10 fixed; reviewed again at M7) |
| H-02 | **Designed UI:** the interface looks considered, not assembled — clear hierarchy, consistent spacing, and loading and error states designed rather than left as defaults; it feels made for a user, not for a grader | All (structure and states at M6, extended at M7; visual design explored and finalised at M8) | ◐ (M6 part confirmed by: Santiago, 2026-12-05 — structure and states; Bluetooth states M7, visual design M8) |
| H-03 | **Depth at the oral exam:** the student can explain *why* things are structured as they are, the trade-offs, and what would break if a decision changed (primary criterion) | All (teachback every session) | ☐ |
| H-04 | **Option A — External Bluetooth sensor (Polar Verity Sense):** the home screen lets the user connect to the Bluetooth sensor, choose whether to measure with the Bluetooth sensor or the phone's internal sensors, and start the measurement (includes the old D-04); during the measurement the user can stop it, and afterwards export the data | M7 | ☐ |
| H-05 | Both algorithms are compared for **both** measurement methods: presentation plot of exported data with Algorithm 1 and 2 for the Bluetooth sensor as well as the internal sensor | M7 | ☐ |

### Own requirements (D) — not in Lab B:3; kept by the student's decision (2026-12-02)

These came from the old Lab 1.3 PDF. They are kept as our own requirements because they support Option A, the "Designed UI" criterion (designed error states) and oral exam questions Q13, Q15 and Q17. The old D-04 (start a recording with either sensor from the home screen) is folded into the Option A requirement in the higher-level section.

| ID | Requirement | Milestone | Status |
|---|---|---|---|
| D-01 | The app can scan for Bluetooth devices, but only Polar devices are displayed | M7 | ☐ |
| D-02 | The user can connect to a sensor from the list of scanned devices | M7 | ☐ |
| D-03 | If there is a problem with the Polar connection, an alert is shown to the user | M7 | ☐ |

### Code quality (Q) — own requirements; make H-01 concrete (2026-12-02)

Q-01…Q-05 come from the old Lab 1.3 PDF and are not repeated in Lab B:3; they are kept as our own requirements because they are the concrete form of H-01 and the basis of the architecture (Section 2a). Q-06 is a Lab B:3 requirement.

| ID | Requirement | Status |
|---|---|---|
| Q-01 | Solution organized in a set of appropriate classes | ☑ (Confirmed by: Santiago, 2026-12-05) |
| Q-02 | Names of classes, methods and fields describe their usage | ☑ (Confirmed by: Santiago, 2026-12-05) |
| Q-03 | Code is structured and documented effectively | ☑ (Confirmed by: Santiago, 2026-12-05; R2, R9, R10 fixed at M6) |
| Q-04 | MVVM architecture; no "god" classes | ☑ (Confirmed by: Santiago, 2026-12-05; R1 fixed at M6 — MeasurementViewModel 230 → 172 lines) |
| Q-05 | One class processes the data; two separate classes acquire it (internal / Bluetooth) | ☐ (internal side done; Polar at M7) |
| Q-06 | Submission (Lab B:3): **one single document**, submitted at least one day before the presentation — reflection report (~half a page) + Appendix A Test report (**test files attached**), Appendix B README.md, Appendix C SPEC.md, Appendix D LLM_PROCESS.md. The code is **not** submitted separately; it is reviewed at the oral exam | ☐ |

---

## 4. Component specs (spec before code)

Purpose and requirement IDs are set now. **Inputs/outputs, edge cases and test ideas are proposed by the AI and confirmed by the student at the start of the milestone that builds the component.** See STYLE.md for where each component lives.

**Domain types (M1–M3):** `Vector3 { x, y, z }`; `SensorSample { timestampMs, accelerationG: Vector3, angularVelocityRadPerSec: Vector3 }` (gyroscope field added in M3, required, rad/s, right-hand rule, same device axes as the acceleration); `ElevationSample { timestampMs, rawAngleDegrees, ewmaAngleDegrees, complementaryAngleDegrees }` (`ewmaAngleDegrees` = Algorithm 1, added in M2; `complementaryAngleDegrees` = Algorithm 2, added in M3).

### SensorSource (interface) — M1
- Purpose: common interface for anything that delivers motion samples, so the processor does not know which sensor is used.
- Requirements: Q-05
- Inputs/outputs: `isAvailable(): Promise<boolean>`; `start(onSample): Promise<void>` — rejects with `SensorError` (`kind`: `unavailable` | `permissionDenied`); `stop(): void`.
- Edge cases: `stop()` before `start()` is a no-op; `start()` while running is ignored.
- Test ideas: none (interface, no behaviour). _(Confirmed by: Santiago, 2026-12-03)_

### InternalSensorSource — M1 (accelerometer), M3 (gyroscope)
- Purpose: reads the iPhone's accelerometer and gyroscope and emits samples.
- Requirements: B-01, Q-05
- Inputs/outputs: wraps `Accelerometer` from `expo-sensors` at `setUpdateInterval(20)` (OQ-02); maps `timestamp` (s) → `timestampMs`, x/y/z (g) unchanged.
- Edge cases: unavailable → reject `unavailable`; permission not granted → reject `permissionDenied`; `stop()` calls `subscription.remove()`.
- Test ideas _(Confirmed by: Santiago, 2026-12-03)_: I1 sets 20 ms interval and maps a measurement (s → ms); I2 `stop()` removes the subscription, no-op when not started; I3 unavailable → rejects `unavailable`; I4 permission denied → rejects `permissionDenied`.
- **M3** _(Confirmed by: Santiago, 2026-12-04)_: also subscribes to `Gyroscope` at 20 ms. `isAvailable()`/`start()` require **both** sensors available and both permissions granted. **Accelerometer-driven pairing:** the latest gyroscope reading is stored; each accelerometer reading emits one `SensorSample` with that gyro reading (≤ ~20 ms old) and the accelerometer's timestamp; accelerometer readings before the first gyro reading are dropped (the gyro field is never missing). `stop()` removes both subscriptions. Tests: I1 sets 20 ms on both and maps a sample incl. the gyro; I2 removes both subscriptions; I3/I4 also fail when only the gyroscope is unavailable / denied; new **I5** accelerometer reading before any gyro → no sample, afterwards the sample carries the latest gyro.

### ElevationProcessor — M1, extended in M2 and M3
- Purpose: turns samples from any SensorSource into elevation angles; runs both algorithms.
- Requirements: B-03, B-04, B-05, Q-05
- Inputs/outputs (M1): `process(sample: SensorSample): ElevationSample | null`; raw angle = `atan2(√(x²+z²), −y)` in degrees (OQ-01): 0° arm down, 90° arm horizontal, independent of where the screen faces.
- Edge cases: |a| < 0.1 g or a non-finite component → `null` (sample dropped; also oral Q4). Guards `Math.atan2(0, −0) = π` (an empty reading would read 180°).
- Test ideas _(Confirmed by: Santiago, 2026-12-03)_: P1 (0,−1,0) → 0°; P2 (0,0,±1), (±1,0,0) → 90°; P3 (0,−√½,−√½) → 45°; P4 (0,−2,0) → 0° (magnitude-independent); P5 near-zero vector or NaN/∞ → `null`; P6 timestamp passed through.
- **M2** _(Confirmed by: Santiago, 2026-12-04)_: `constructor(ewmaFilter = new EwmaFilter())`; `process()` returns `{ timestampMs, rawAngleDegrees, ewmaAngleDegrees }`; an invalid sample returns `null` **before** the filter, so it never updates it; new `reset()` clears the filter. The processor is now stateful (one instance per measurement). Tests: P7 0° then 90° → raw 90, EWMA 18 (α = 0.2); P8 90°, invalid, 90° → EWMA 90 (invalid sample does not reach the filter — sequence changed from 0°, invalid, 90° after mutation test 2, approved by Santiago); P9 `reset()` → next sample seeds (EWMA 90).
- **M3** _(Confirmed by: Santiago, 2026-12-04)_: `constructor(ewmaFilter = new EwmaFilter(), complementaryFilter = new ComplementaryFilter())`; `process()` also returns `complementaryAngleDegrees`; a non-finite gyro value → `null` before either filter; `reset()` clears both filters. New exported `computeElevationRateDegPerSec(accelerationG, angularVelocityRadPerSec)`: d = normalised acceleration ("down" in device axes), h = √(d_x² + d_z²); h < sin 1° (`MIN_TILT_FOR_GYRO_RATE`, arm almost straight down, tilt direction undefined) → 0; else `(d_z·ω_x − d_x·ω_z)/h` in deg/s — the rotation that changes the elevation, independent of where the screen faces and which arm; twist about the arm (ω_y) ignored (derived from cos θ = −d_y and ḋ = d × ω). Tests: P5 + non-finite gyro cases; P9 also checks Algorithm 2 reseeds (second sample at t = 100 ms so the seed is not caused by Δt = 0); new **P10** rate cases (tilt +z with ω_x ±1 rad/s → ±57.3°/s; tilt +x with ω_z +1 → −57.3°/s; ω_y only → 0; arm down → 0); **P11** ComplementaryFilter(0.5): 45° @0 ms, then 45° with ω_x = 1 rad/s @100 ms → 47.86; **P12** 90° @0, NaN gyro @20 ms → `null`, 90° @40 ms → Algorithm 2 = 90.

### EwmaFilter — M2
- Purpose: Algorithm 1 smoothing.
- Requirements: B-03
- Inputs/outputs _(Confirmed by: Santiago, 2026-12-04)_: `DEFAULT_EWMA_ALPHA = 0.1` (OQ-03); `constructor(alpha = DEFAULT_EWMA_ALPHA)` throws `RangeError` unless 0 < α ≤ 1; `filter(input): number` — the first input seeds (y(0) = x(0)), then `α·x(n) + (1−α)·y(n−1)`; `reset()` makes the next input seed again. Filters the **angle** (the PDF: "the raw data (the angle computed)"), not x/y/z.
- Edge cases: input assumed finite (the processor drops invalid samples first); α = 1 → no filtering; α = 0 rejected (would freeze the output).
- Test ideas _(Confirmed by: Santiago, 2026-12-04)_: E1 first input returned unchanged; E2 α = 0.2, inputs 0, 10, 10 → 0, 2, 3.6; E3 α = 1 returns the input; E4 `reset()` → next input seeds; E5 α ∈ {0, −0.1, 1.1, NaN} throws.

### ComplementaryFilter — M3
- Purpose: Algorithm 2 sensor fusion of the acceleration angle and the integrated gyroscope angle.
- Requirements: B-04
- Inputs/outputs _(Confirmed by: Santiago, 2026-12-04)_: `DEFAULT_COMPLEMENTARY_ALPHA = 0.02` (OQ-04), `MAX_GYRO_STEP_SECONDS = 0.5`; `constructor(alpha = DEFAULT_COMPLEMENTARY_ALPHA)` throws `RangeError` unless 0 < α ≤ 1; `filter(accelerationAngleDegrees, elevationRateDegPerSec, timestampMs): number` — `x₂ = y(n−1) + rate·Δt` (Δt from the timestamps), `y = α·x₁ + (1−α)·x₂`; **seeds** (returns x₁) on the first call, after `reset()`, or when Δt ≤ 0 or Δt > 0.5 s; `reset()`. α is the weight of the **acceleration** angle (PDF: x₁ = linear acceleration, x₂ = gyroscope).
- Edge cases: inputs assumed finite (the processor drops invalid samples first); α = 1 → acceleration only; α = 0 rejected (gyro drift never corrected); no clamping (a slightly negative value near 0° is the filter's honest output).
- Test ideas _(Confirmed by: Santiago, 2026-12-04)_: C1 first call returns the acceleration angle, whatever the rate; C2 α = 0.02, seed 0° @0, then (0°, 90°/s, 100 ms) → 8.82 (proves Δt from timestamps and that α weights the acceleration); C3 α = 0.5, seed 0°, then (10°, 0) → 5, then 7.5; C4 Δt = 0, negative, 600 ms → reseed; C5 `reset()` → next call seeds; C6 α ∈ {0, −0.1, 1.1, NaN} throws.

### Recording (domain type) — M4
- Purpose: holds the timestamped Algorithm 1 and Algorithm 2 values of one measurement.
- Requirements: B-05
- Inputs/outputs _(Confirmed by: Santiago, 2026-12-05)_: class in `src/models/types/Recording.ts`; `constructor(sensorName, startedAt: Date)` (wall-clock start, for the file name — sensor timestamps are device uptime); `add(sample: ElevationSample)` appends; `samples: readonly ElevationSample[]` in arrival order (raw + Algorithm 1 + Algorithm 2 + `timestampMs`); `isEmpty`.
- Edge cases: no validation (the processor already drops invalid samples); no size cap (10 min at 50 Hz ≈ 30 000 small objects).
- Test ideas _(Confirmed by: Santiago, 2026-12-05)_: none of its own (plain container); covered by ViewModel test M6.

### CsvExporter — M4
- Purpose: converts a Recording to CSV and hands it to the share sheet.
- Requirements: B-06
- Inputs/outputs _(Confirmed by: Santiago, 2026-12-05)_: pure `toCsv(recording)` → header `time_s,raw_deg,algorithm1_ewma_deg,algorithm2_complementary_deg`, one row per sample, `time_s` = (t − first t)/1000 with 3 decimals, angles with 2 decimals, `,` separator, `.` decimal mark, CRLF, no BOM (OQ-05); pure `buildFileName(recording)` → `elevation_<sensorName>_YYYY-MM-DD_HH-mm-ss.csv` (local start time, zero-padded); `CsvExporter.exportRecording(recording): Promise<void>` writes `new File(Paths.cache, name)` (`create({ overwrite: true })`, `write`) and calls `Sharing.shareAsync(uri, { mimeType: "text/csv", UTI: "public.comma-separated-values-text" })`; resolves when the sheet closes, rejects if sharing is unavailable or writing fails.
- Edge cases: empty recording → header only (the ViewModel never exports one); negative Algorithm 2 values written as they are; same name twice → overwritten; cancelling the share sheet is not an error; the file stays in the cache folder (temporary, OQ-12).
- Test ideas _(Confirmed by: Santiago, 2026-12-05)_: X1 two samples at 1000 and 1020.4 ms → exact text (header, rows `0.000,…` and `0.020,…`, 2-decimal angles, `.` decimal, CRLF); X2 `Date(2026, 11, 5, 9, 3, 7)` + `internal` → `elevation_internal_2026-12-05_09-03-07.csv`. Not written (student's choice): X3 mocked file + share glue (covered by the on-device test).

### ElevationChart (view component) — M5
- Purpose: draws the elevation graph live during measurement and in full afterwards.
- Requirements: F-01, B-08
- Inputs/outputs _(Confirmed by: Santiago, 2026-12-05)_: `src/views/components/ElevationChart.tsx`; props `chartWindow: ChartWindow | null` (from `MeasurementViewModel`), `height = 220`; measures its width with `onLayout`; draws with `react-native-svg` (OQ-06): gridlines + labels at 0/45/90/135/180° (fixed axis), time labels at both ends in seconds from `originMs`, three paths (raw thin grey behind, Algorithm 1 blue, Algorithm 2 orange) and a legend; wrapped in `memo`, so it re-renders only when `chartWindow` changes (~10×/s), not on every 50 Hz number update. Null window → empty grid with "No data yet".
- **buildLinePath** (pure helper, `src/utils/buildLinePath.ts`): `(samples, selectAngle, { startMs, endMs }, { width, height }) → "M x,y L x,y …"`; x = (t − startMs)/(endMs − startMs)·width; y inverted on 0–180°, angles outside the axis clamped to its edge; more samples than 2 × width → only each pixel column's min and max, in time order (bounded cost, peaks kept).
- Edge cases: no samples or width 0 → `""`; `startMs === endMs` (one sample after Stop) → x = 0, no NaN; values below 0° (Algorithm 2 after shaking) drawn on the 0° line, unchanged in the CSV.
- Test ideas _(Confirmed by: Santiago, 2026-12-05)_: G1 window 0–10 s, 100×180 px, (0 ms, 0°), (5000, 90°), (10 000, 180°) → `"M0,180 L50,90 L100,0"`; G2 −5° → bottom edge, 200° → top edge; G3 width 10, 1000 samples at 0° with one 90° spike → ≤ 20 points, spike kept; G4 no samples → `""`, single sample with `startMs = endMs` → `"M0,90"`. The component itself has no unit tests (no RNTL; tested on the iPhone).

### PolarSensorSource — M7
- Purpose: scans for, connects to and streams accelerometer + gyroscope data from the Polar Verity Sense; emits the same samples as InternalSensorSource.
- Requirements: H-04, D-01, D-02, D-03, Q-05
- Inputs/outputs · Edge cases · Test ideas: _to be proposed at M7_

### BackgroundRecording (service) — M9 (optional)
- Purpose: keeps a Polar recording running when the app is in the background and shows the user that recording is going on.
- Requirements: F-03
- Inputs/outputs · Edge cases · Test ideas: _to be proposed at M9_

### ViewModels and screens — per milestone
- HomeViewModel / HomeScreen — B-01, H-04
- MeasurementViewModel / MeasurementScreen — B-02, B-05, B-06, F-01
- DeviceScanViewModel / DeviceScanScreen — D-01, D-02, D-03
- Details: _to be proposed at the milestone that builds each one_

**M1 details** _(Confirmed by: Santiago, 2026-12-03)_
- **ObservableViewModel** (base class, `src/viewmodels/`) + **useViewModelState** (hook, `src/views/hooks/`, `useSyncExternalStore`): `state`, `subscribe(listener) → unsubscribe`, protected `setState(partial)`. Test: O1 listeners notified on `setState`, not after unsubscribe.
- **HomeViewModel / HomeScreen (M1)**: state `sensorStatus: 'checking' | 'available' | 'unavailable'`; action `checkSensor()` (on mount). Screen: title, strapping instructions, status line, **Start measurement** (disabled unless available) → `router.push('/measurement')` — the View navigates, not the ViewModel (Q22). Tests: H1 available → `'available'`; H2 unavailable or `isAvailable` throws → `'unavailable'`.
- **MeasurementViewModel / MeasurementScreen (M1)**: state `status: 'starting' | 'measuring' | 'stopped' | 'error'`, `currentAngleDegrees: number | null`, `errorMessage: string | null`; actions `start()` (on mount), `stop()`, `dispose()` (on unmount). Constructor defaults `new InternalSensorSource()`, `new ElevationProcessor()`, so the View imports no Model service and tests inject a fake. Edge cases: `null` samples skipped; `stop()` during a pending `start()` ends `stopped` with the sensor stopped (start token — Q12); leaving the screen stops the sensor; iOS stops samples in the background (accepted). Tests: M1 start → `measuring`, sample updates the angle; M2 stop → source stopped, `stopped`, later samples ignored; M3 start rejected → `error` + message; M4 stop during pending start → `stopped`, sensor stopped.
- Screens: no unit tests (no RNTL); tested manually on the iPhone.

**M2 details** _(Confirmed by: Santiago, 2026-12-04)_
- **MeasurementViewModel (M2)**: state `currentAngleDegrees` → `latestElevation: ElevationSample | null` (raw + Algorithm 1; Algorithm 2 joins it in M3 without another state change). `start()` calls `processor.reset()` and clears `latestElevation`, so a new measurement never continues the previous one's filter. Tests: M1 and M2 updated to read `latestElevation`; new M5 start, 0°, stop, start → `latestElevation` null, then 90° → EWMA exactly 90.
- **MeasurementScreen (M2)**: large number = Algorithm 1 (EWMA), caption "Algorithm 1 · EWMA filter"; smaller "Raw: …" line for comparison; "–" before the first sample.

**M3 details** _(Confirmed by: Santiago, 2026-12-04)_
- **MeasurementViewModel (M3)**: no logic change — `latestElevation` now also carries Algorithm 2 (the M2 state shape made this possible). Test M1 also checks Algorithm 2 = raw on the first sample (seeded); the fake source emits a zero gyro.
- **MeasurementScreen (M3)**: two equal large numbers side by side — "Algorithm 1 / EWMA" and "Algorithm 2 / Complementary" (small `AngleReading` component in the same file) — with the "Raw: …" line below. No unit tests.

**M4 details** _(Confirmed by: Santiago, 2026-12-05)_
- **SensorSource (M4)**: new `readonly sensorName: string` (`InternalSensorSource` = `"internal"`; `PolarSensorSource` = `"polar"` at M7), copied into the Recording for the file name. No tests (constant).
- **MeasurementViewModel (M4)**: third constructor parameter `exporter = new CsvExporter()`; private `recording: Recording | null`; new state `canExport` (after Stop with ≥ 1 sample), `isExporting`, `exportErrorMessage`. `start()` creates a new `Recording(sensorSource.sensorName, new Date())` and clears the export state (the "refresh" of OQ-12); `handleSample` also adds the sample; `stop()` sets `canExport`; new `exportRecording()` ignored unless `canExport` and not already exporting (double taps, export while measuring); failure → generic `exportErrorMessage`, `canExport` stays true (retry). Tests: setup only for M1–M5 (fake `sensorName`, fake exporter); new **M6** start, 0°, 90°, stop → `canExport`, export hands one recording (`sensorName` "fake", 2 samples in order, the second equal to the last `latestElevation`); **M7** stop without samples → `canExport` false, export not called; export while measuring not called; **M8** exporter rejects → `exportErrorMessage` set, `isExporting` false, `canExport` true. Not written (student's choice): M9 restart clears the recording. `HomeViewModel.test.ts` fake source also gets `sensorName` (setup only).
- **MeasurementScreen (M4)**: green "Export CSV" button above "Back to home", shown only when `canExport`; "Exporting…" and disabled while `isExporting`; `exportErrorMessage` in red. No unit tests.

**M5 details** _(Confirmed by: Santiago, 2026-12-05)_
- **MeasurementViewModel (M5)**: new exported type `ChartWindow { samples, originMs, startMs, endMs }` and state `chartWindow: ChartWindow | null`; constants `LIVE_CHART_WINDOW_MS = 10_000`, `CHART_REFRESH_INTERVAL_MS = 100`. While measuring, `handleSample` publishes a live window on the first sample and whenever the sample time is ≥ 100 ms past the last publish (same `setState` as `latestElevation`): `startMs = max(origin, latest − 10 s)`, `endMs = startMs + 10 s` (grows from the left, then scrolls), samples with `timestampMs ≥ startMs` copied from the Recording (a private index moves forward, no search). `stop()` publishes the whole recording (first → last timestamp); empty → null. `start()` clears it. Edge cases: timestamps assumed non-decreasing (a backwards one only delays the next refresh); stop during a pending start → null. Tests: setup — the fake source's `emitAccelerationG` gains an optional `timestampMs` (default 0, M1–M8 unchanged); new **M9** first sample → 1 sample, +50 ms → same window object, +100 ms → new window with 3 samples; **M10** samples every 100 ms 0–12 s → window 2–12 s, oldest sample ≥ 2 s, origin 0; **M11** then `stop()` → all 121 samples, window 0–12 s. Not written (student's choice): M5 extended with "restart clears `chartWindow`".
- **MeasurementScreen (M5)**: inside a `SafeAreaView` (home indicator); the middle part takes the free space and centres a subtle status line (13 pt, grey, capitals), the graph, the two numbers and the raw line; Export / Stop / Back are pinned to the bottom. Changed after the on-device test: first top-aligned, then the status line was hidden under the black top area and then under the header, so it moved into the centred part right above the graph. No unit tests.

**M6 details** _(Confirmed by: Santiago, 2026-12-05)_ — H-01 code review (findings R1–R10, all fixed) + H-02 structure (designed loading/error/empty states; no visual style, that is M8)
- **InternalSensorSource (M6, R8)**: `isStarted` is set synchronously before the `await`s, so a second `start()` while starting or running does nothing; `stopCount` increases on every `stop()`, and a pending `start()` that sees it change returns without subscribing; a failed check clears `isStarted` (unless a `stop()` came in between). Availability + permission checks moved to a private `checkAvailabilityAndPermissions()`. Tests: new **I6** two `start()` calls without awaiting → one `addListener` per sensor; new **I7** `stop()` during a pending `start()` → no `addListener`.
- **ChartWindowBuilder (M6, R1)**: `src/viewmodels/ChartWindowBuilder.ts` (ViewModel helper, no React); `ChartWindow`, `LIVE_CHART_WINDOW_MS`, `CHART_REFRESH_INTERVAL_MS` and the live-window logic moved here unchanged from `MeasurementViewModel`; `buildLiveWindowIfDue(samples)`, `buildFullWindow(samples)`, `reset()`. No new tests: M9–M11 test it through the ViewModel's state and pass unchanged.
- **StartErrorText (M6, R2)**: `src/viewmodels/StartErrorText.ts`; `START_ERROR_TEXT: Record<SensorErrorKind | "unknown", { title, advice }>` and `toStartErrorText(error)` (anything that is not a `SensorError` → `unknown`). The Model's own message never reaches the screen.
- **MeasurementViewModel (M6)**: new status `"noData"` (Stop with 0 samples, also Stop during a pending start); `errorMessage` replaced by `startError: StartErrorText | null`; `start()` is also "Try again" and "Measure again" (no new action); export error text "The CSV could not be exported. Tap Export CSV to try again." 230 → 172 lines. Tests: **M3** changed to a `test.each` (permissionDenied, unavailable, plain Error → matching `START_ERROR_TEXT` entry); **M4** expects `"noData"` (renamed `stop_duringPendingStart_endsNoDataWithSensorStopped`); **M7** also expects `"noData"`; new **M12** start rejects, then `start()` again → `measuring`, `startError` null, a sample updates the angle. Not written (student's choice): H3 Home "Check again".
- **HomeViewModel (M6)**: no logic change (`checkSensor()` is also "Check again"); TSDoc only.
- **View (M6, R3–R7)**: new `src/views/theme.ts` (`SPACING` 4/8/12/16/24, `COLORS`, `FONT_SIZES`; current values, restyled at M8); new components `ActionButton` (label, onPress, variant primary/danger/success/neutral, disabled), `StatePanel` (title, message, tone error/neutral), `AngleReading` (moved from the screen). **HomeScreen**: `SafeAreaView`, no header (`headerShown: false`; `title` kept as the back label), title + instructions at the top, status in the middle (spinner while checking, "Phone sensors ready", or an error `StatePanel` "Motion sensors not available"), Check again (only when unavailable) + Start pinned to the bottom. **MeasurementScreen**: `STATUS_TEXT: Record<MeasurementStatus, string>` (a missing status does not compile); starting = spinner in the status line + "Waiting for data…" in the graph (stable layout); stopped = Export CSV (error line above it), Measure again (disabled while exporting), Back to home; noData = neutral panel "No data recorded" + Measure again / Back; error = error panel from `startError` + Try again / Back. No unit tests (no RNTL); every state checked on the iPhone, the ones iOS cannot produce with temporary forced failures.

---

## 5. Open questions

Each is asked (with a recommendation) before the milestone that needs it.

| # | Question | Needed by | Answer |
|---|---|---|---|
| OQ-01 | How is the phone / sensor strapped to the arm (which axis points along the arm, screen facing which way)? Decides the angle formula | M1 | Outer upper arm, portrait, top of the phone toward the shoulder (y-axis along the arm); screen direction free. Formula `atan2(√(x²+z²), −y)`. Answered by: Santiago (2026-12-03) |
| OQ-02 | Sample rate of the internal sensors | M1 | 50 Hz (`setUpdateInterval(20)` ms); each sample's own timestamp is used, never the nominal 20 ms. Answered by: Santiago (2026-12-03) |
| OQ-03 | α value for the EWMA filter, and how to tune it | M2 | **α = 0.1** (`DEFAULT_EWMA_ALPHA`), fixed in code. Tuning: by eye on the iPhone (raw next to filtered) — 0.2 (AI recommendation), 0.3 and 0.1 tried; 0.1 chosen; confirmed or adjusted with the Excel plots at M4/M6. Answered by: Santiago (2026-12-04) |
| OQ-04 | α value for the complementary filter, and how to tune it | M3 | **α = 0.02** (`DEFAULT_COMPLEMENTARY_ALPHA`, weight of the acceleration angle; τ ≈ 1 s at 50 Hz), fixed in code. Tuning as OQ-03: by eye on the iPhone with Algorithm 1 and 2 side by side (slow/quick motion, hold at 90° for drift), confirmed with the Excel plots at M4/M6. Answered by: Santiago (2026-12-04) |
| OQ-05 | CSV layout (both algorithms in one file?), column names, timestamp format, file name | M4 | One file, 4 columns `time_s,raw_deg,algorithm1_ewma_deg,algorithm2_complementary_deg`; `time_s` = seconds from the first sample (3 decimals), angles 2 decimals; standard `,` separator and `.` decimal mark (Swedish-locale Excel: Data → From Text/CSV); file name `elevation_<sensor>_YYYY-MM-DD_HH-mm-ss.csv` (local start time). Answered by: Santiago (2026-12-05) |
| OQ-06 | Chart library (must work in Expo Go) | M5 | No chart library: **`react-native-svg`** (15.16.0, "Included in Expo Go" on the SDK 58 docs) + an own `ElevationChart` component. Lines raw + Algorithm 1 + Algorithm 2; live window 10 s, refreshed at ~10 Hz; whole recording after Stop (min/max per pixel column); graph above the numbers; fixed 0–180° axis. Answered by: Santiago (2026-12-05) |
| OQ-07 | What does "polish" include? Must at least cover H-02's structural part (hierarchy, spacing, designed loading, error and empty states — the visual style is explored at M8, 2026-12-05) and H-01 (structure review); candidates: α tuning, code review, pruning unused template libraries (Decision log 2026-12-02), the expo-doctor updates deferred at M4 (`expo` 58.1.1, `expo-router` 58.0.34; since M5 also `@expo/ui` ~58.1.0) | M6 | H-02 structure (designed loading/error/empty states, hierarchy, consistent spacing) + H-01 code review (R1–R10, all fixed) + the expo-doctor patch updates (`npx expo install --fix`). Not included: Algorithm 2 shake check, pruning template libraries, α re-tuning. Answered by: Santiago (2026-12-05) |
| OQ-08 | How to talk to the Polar sensor: react-native-ble-plx + Polar's streaming protocol, or a native module wrapping the Polar SDK | M7 | |
| OQ-09 | Sample rate of the Polar sensor | M7 | |
| OQ-10 | How the user is notified during background recording (e.g. local notification) | M9 (optional) | |
| OQ-13 | UI exploration (M8): how are the 20 designs built and compared on the iPhone (e.g. switchable themes in one codebase vs. each design replacing the previous one; layout changes or style only), where the feedback per design is recorded, what stays in the code afterwards, and does any design need a library (fonts, icons, animation) | M8 | |
| OQ-11 | Oral exam Q1, Q3, Q4, Q14, Q16: what does "API" / "API request" / "API response" / "API error response" mean for this app (internal sensor subscription, Polar Bluetooth stream, or both)? | Before Section 7 notes are added | Both sources behind `SensorSource` (internal + Polar); note added under Section 7. Reviewed by: Santiago (2026-12-02) |
| OQ-12 | Oral exam Q6: what does "caching" mean for this app (no local database is planned)? | Before Section 7 notes are added | No persistent cache, by design (only the in-memory Recording + temporary CSV file); note added under Section 7. Reviewed by: Santiago (2026-12-02) |

---

## 6. Decision log

| Date | Decision | Reason | Alternatives considered |
|---|---|---|---|
| 2026-12-01 | React Native + Expo, TypeScript | Professor: must work cross-platform from a Windows PC with an iPhone | Swift (needs Mac), Kotlin |
| 2026-12-01 | MVVM architecture | Recommended by the lab PDF | MVC |
| 2026-12-01 | Grade target 2 points; working solo | Student's choice | 1 point |
| 2026-12-01 | Extra features: live graph (F-01) + background recording (F-03) | Student's choice | Local database (F-02) |
| 2026-12-01 | Background recording with the Polar sensor only | iPhone internal sensors stop delivering data in the background; a Bluetooth connection can continue. The PDF does not say which sensor must record in the background | Both sensors; ask professor |
| 2026-12-01 | Polar Verity Sense | Matches "only Polar devices" requirement and the PDF hint to Polar's GitHub | Movesense, Seeed Studio |
| 2026-12-01 | Vertical-slice milestones (skateboard → car): every milestone is a working app touching all layers; each algorithm is its own milestone | Every step can be tested on the phone, not only with Jest | Layer-by-layer |
| 2026-12-01 | M0–M6 run in **Expo Go** | Free, no build step, works from Windows with an iPhone; build risk isolated to M7 | Custom build from M0 |
| 2026-12-01 | Bluetooth build (M7): first the course document's method (EAS development build with a free Apple ID). Fallback if Apple signing fails: unsigned build on a GitHub Actions macOS runner + sideload with Sideloadly (free Apple ID, 7-day signing) | Course document says EAS works with a free Apple ID; Expo's own docs say device builds need a paid account, hence the fallback | Paid account + TestFlight; Mac + Xcode |
| 2026-12-01 | External libraries allowed as needed; each one approved by the student and logged here | Student's choice | Expo SDK only |
| 2026-12-01 | AI asks + presents a plan, writes the initial code, runs and fixes Jest tests; the student tests on device and decides on changes. AI may draft ticks and logs; student confirms. AI never writes REFLECTION.md | Student's chosen working method | Core/Support/Boilerplate tiers with hint ladder |
| 2026-12-02 | Keep **Expo Router** (installed by the template). `src/app/` holds only thin route files that render screen components from `src/views/screens/`; no `src/navigation/` folder; the root layout is `src/app/_layout.tsx` (no `App.tsx`). Reviewed by: Santiago | Project rules (AGENTS.md) require Expo Router; thin routes keep the MVVM View layer in `views/` | Screens written directly in `src/app/`; remove Expo Router and use React Navigation + `App.tsx` |
| 2026-12-02 | ViewModel = **plain TypeScript class** (state + actions + subscribe, no React imports) plus one small generic hook that connects it to the screen. Reviewed by: Santiago | Matches "organized in classes"; ViewModels unit-testable with a mocked SensorSource without React | Custom hooks (`useHomeViewModel`); class + state library (MobX/Zustand) |
| 2026-12-02 | File names: PascalCase, same as the main export; exception: route files in `src/app/` are lowercase. Reviewed by: Santiago | Expo Router turns file names into routes | kebab-case everywhere (template convention) |
| 2026-12-02 | Strip the template demo (tabs, demo components, images) with the template's `reset-project` script in delete mode; demo remains in commit `96267de`. Reviewed by: Santiago | M0 = empty app; demo code unrelated to the lab | Move demo to `/example`; keep template |
| 2026-12-02 | Libraries: keep all **create-expo-app SDK 58 default template** dependencies (expo-router, reanimated, worklets, gesture-handler, screens, safe-area-context, @expo/ui, expo-glass-effect, expo-image, expo-symbols, expo-web-browser, expo-linking, expo-constants, expo-device, expo-font, expo-splash-screen, expo-status-bar, expo-system-ui, react-native-web, react-dom) and the app.json experiments (reactCompiler, typedRoutes). Unused ones revisited at M6 (OQ-07). Reviewed by: Santiago | All bundled in Expo Go; Expo Router depends on several; removing them early risks breakage for no benefit | Prune unused now; remove web support only |
| 2026-12-02 | Dev libraries: **jest-expo, jest (30), @types/jest** (testing); **eslint, eslint-config-expo** (lint, via `npx expo lint`); **prettier, eslint-config-prettier, eslint-plugin-prettier** (formatting, Expo's flat-config setup). No @testing-library/react-native yet. Reviewed by: Santiago | Recommended by the Expo SDK 58 docs; class ViewModels do not need React to be tested | Add RNTL now; skip Prettier |
| 2026-12-02 | Done gate: Jest + `npx expo lint` + `npx tsc --noEmit` must all pass before hand-over to the student. Reviewed by: Santiago | AGENTS.md requires lint and typecheck; SPEC required Jest | Jest only |
| 2026-12-02 | M0 has no unit tests; test script is `jest --passWithNoTests` until M1 adds real tests (flag removed at M1). Reviewed by: Santiago | Nothing to test in an empty app | One setup smoke test; trivial arithmetic test |
| 2026-12-02 | Folders from STYLE.md Section 3 are created only by the milestone that first puts a file in them (no empty placeholder folders). Reviewed by: Santiago | Student's choice | Create all folders in M0 with `.gitkeep` |
| 2026-12-02 | Git: the student does all commits; the AI never runs `git commit` and only suggests a commit message at the end of each milestone. Work on local branch `master` (no remote yet). Reviewed by: Santiago | The student wants to make sure a commit is made after each finished session | AI commits on approval; branch per milestone |
| 2026-12-02 | **One milestone per session**, so the end of a session and the end of a milestone coincide (one commit each). A large milestone (e.g. M7) is split into sub-milestones (M7a, M7b, …), one per session. Reviewed by: Santiago | Keeps the commit-per-session and commit-per-milestone rules the same | Milestones spanning several sessions; commit per session regardless of milestone |
| 2026-12-02 | **Only essential tests:** tests only for behaviour that matters (algorithms, processor, exporter, ViewModel logic, edge cases); no trivial/placeholder tests, no tests of framework or template code (STYLE.md §7). Reviewed by: Santiago | Tests should not exist for the sake of having tests | Smoke/placeholder tests per milestone |
| 2026-12-02 | End-of-session ritual (Section 9) extended with an **AI explanation** (files, functions, layers, purpose, related to the session goal) and a **teachback** (AI asks questions about the milestone's code and structure, hints and guides until the student answers correctly). Applies from Session 3 (M1); not done for Session 2, which was setup only. Reviewed by: Santiago | The student must be able to explain every line and the structure at the presentation | — |
| 2026-12-02 | **Lab instructions updated to Lab B:3** (`Lab-B3-Sensors.pdf`, project root). Applied as factual changes from the student's instructions: lab name "Lab B:3"; submission = one document (reflection report + Appendix A Test report with test files, B README.md, C SPEC.md, D LLM_PROCESS.md), code not submitted separately (Q-06 replaced); testing only on a physical device or official simulator/emulator, never a browser preview (CONTEXT §2, STYLE §7); higher-level option **Option A — External Bluetooth sensor, Polar Verity Sense** recorded in Section 2; Architecture section added (Section 2a); oral exam map replaced by the official 30 questions, opening question always Q30 (Section 7). Still pending student decisions: background recording (F-03/M8), old detailed Bluetooth requirements (D), requirement ID scheme, AI drafting of logs/ticks/test results — and the new H requirements, which depend on them | Teacher updated the lab instructions | — |
| 2026-12-02 | **Background recording (F-03, M8) is optional**: kept as the last milestone, built only if time remains after M7 (Polar only, as before). Reviewed by: Santiago | Lab B:3 no longer requires two extra features (F-01 covers the basic level); the higher grade is judged on craft, and F-03 is the riskiest piece on iOS | Keep it required; drop it and remove M8 |
| 2026-12-02 | **Old detailed Bluetooth requirements:** D-01 (scan list shows only Polar devices), D-02 (connect from the scan list), D-03 (alert on Polar connection problems) kept as **own requirements** (not in Lab B:3); D-04 (start a recording with either sensor from the home screen) **folded into the Option A requirement**. Reviewed by: Santiago | They support Option A, designed error states and oral questions Q13/Q15/Q17; D-04 duplicated the Option A wording | Keep all four; remove all |
| 2026-12-02 | **Requirement ID scheme kept:** B / F / H / D / Q (explained in Section 3). Reviewed by: Santiago | The PDF contradicts itself (text "W-01…", template B/D/H); unique IDs are what matter, the letters show the grade level, and IDs are already used in specs, milestones and Q23 | Switch to W-01…; B/D/H only |
| 2026-12-02 | **Higher-level requirements rewritten for Lab B:3** (factual change from the student's instructions): H-01 structured code, H-02 designed UI, H-03 depth at the oral exam, H-04 Option A (Polar Verity Sense; includes old D-04), H-05 both algorithms for both sensors (kept from "The App" section). Old H-01 (two extra features) removed; old H-02…H-04 merged into H-04. References in component specs and milestones updated | Lab B:3 judges the higher grade on craft, not on features | — |
| 2026-12-02 | **AI keeps drafting** `docs/LLM_PROCESS.md` entries, requirement ticks and `docs/TEST_REPORT.md` results; the student confirms them ("Reviewed by: Santiago"), as decided on 2026-12-01. This knowingly differs from the Lab B:3 appendix ("the AI must never write LLM_PROCESS.md / tick requirements / write test results"), which the PDF presents as a recommended template. Reviewed by: Santiago | It saves the student time, and the student reviews everything anyway | Follow the PDF appendix (student writes all three); hybrid (AI writes only factual parts) |
| 2026-12-02 | **REFLECTION.md headings:** the AI may add or rename headings in the template when the student asks, never content. Added the two Lab B:3 reflection questions (what surprised me when building a sensor app with AI assistance; what I would do differently next time). Reviewed by: Santiago | Student's choice | Student adds headings themselves (AI never edits the file) |
| 2026-12-02 | **Reflection structure left to the student:** the template stays as it is (7 headings, incl. the two Lab B:3 questions); the student condenses it to the ~half-page report. The AI only reminds of the running notes (Section 9, step 9). Reviewed by: Santiago | Student's choice | Mark the 5 older headings as optional; remove them |
| 2026-12-02 | **Multi-file MVVM and approved libraries kept**, knowingly differing from the Lab B:3 recommended CONTEXT ("single-file preferred, no external libraries beyond the platform SDK"). Reviewed by: Santiago | H-01 requires distinct layers a colleague can read; Option A needs a Bluetooth library (not in the Expo SDK) | Expo SDK only for M0–M6, one Bluetooth library at M7 |
| 2026-12-02 | **Working method kept** (AI writes the initial code, student tests and decides), instead of the Lab B:3 appendix's Core/Support/Boilerplate tiers with hint ladder; **adopted the appendix's teachback rule**: a piece is not done, and its requirement cannot be ticked, until the student passes its teachback, whoever wrote it (Section 9, steps 3 and 5). Reviewed by: Santiago | Covers the appendix's main risk (AI writes core code the student cannot explain) without slowing the work down | Adopt the tiers fully; keep the method without the rule |
| 2026-12-02 | **Approved tests only:** the AI writes only the tests listed in a component's confirmed spec (Section 4); any extra test needs the student's approval in chat first (Section 1 rule 10, STYLE.md §7). Reviewed by: Santiago | Lab B:3 appendix: "SPEC.md defines exactly which components to test. No new tests without student approval" | Rely on "only essential tests" |
| 2026-12-02 | **Session update log** added as SPEC.md Section 12 (one line per session) and as step 11 of the end-of-session ritual. Reviewed by: Santiago | Lab B:3: SPEC.md must contain an end-of-session update log | Point to LLM_PROCESS.md; use Section 10 as the log |
| 2026-12-02 | **Q-01…Q-05 kept as own code-quality requirements** (from the old Lab 1.3 PDF, not in Lab B:3); they make H-01 concrete. Course code stays HI1033 / CM2001 (the "CM2023" in the PDF appendix is not used). Reviewed by: Santiago | They are the basis of the architecture and give concrete hooks for oral question Q23 | Fold into H-01; remove |
| 2026-12-02 | **Oral exam wording for this app:** "API" = both sensor sources behind `SensorSource` (OQ-11); "caching" = no persistent cache by design, only the in-memory `Recording` and a temporary CSV file (OQ-12). Notes added under Section 7. Reviewed by: Santiago | Gives every weather-lab question a concrete code location; the no-cache trade-off follows from not choosing F-02 | "API" = Polar only; small cache (remember last Polar device); no notes |
| 2026-12-03 | **OQ-01 strapping:** phone on the outer upper arm, portrait, top toward the shoulder (y-axis along the arm), screen direction free; raw angle `atan2(√(x²+z²), −y)`. Reviewed by: Santiago | Measures the shoulder directly (abduction is a shoulder motion); combining x and z makes the angle independent of where the screen faces | Phone top toward the elbow (sign flip); landscape (x along the arm); forearm/wrist (elbow bending corrupts the angle) |
| 2026-12-03 | **OQ-02 sample rate:** internal sensors at 50 Hz (`setUpdateInterval(20)` ms); each sample's own timestamp is used. Reviewed by: Santiago | ~50 points for the quick 1 s motion; matches the Polar Verity Sense's 52 Hz for the H-05 comparison; small time step for the M3 gyro integration | 100 Hz (double data/CPU, not matched to Polar); 20 Hz (too coarse for the 1 s motion) |
| 2026-12-03 | **Library `expo-sensors` (~58.0.5)** added with `npx expo install` (Accelerometer now, Gyroscope in M3). No `app.json` change needed in Expo Go. Reviewed by: Santiago | Official Expo SDK 58 module, included in Expo Go; React Native has no built-in motion sensor API | `DeviceMotion` (m/s², deg/s, extra fusion not needed); no library (impossible) |
| 2026-12-03 | **Wiring:** `ElevationProcessor` depends only on the `SensorSample` type; `MeasurementViewModel` connects the `SensorSource` to it. ViewModels receive their source/processor as constructor parameters with defaults (the View imports no Model service; tests inject a fake). Base class `ObservableViewModel` in `src/viewmodels/`, hook `useViewModelState` (`useSyncExternalStore`) in the new folder `src/views/hooks/`. Reviewed by: Santiago | Keeps the processor pure and testable with plain numbers; one place (the ViewModel) coordinates | Processor subscribes to the `SensorSource` itself (original §2a wording) |
| 2026-12-03 | Jest: `--passWithNoTests` removed (M1 has real tests, as decided 2026-12-02); `moduleNameMapper` added for the `@/` alias because Jest does not read tsconfig `paths` | Factual consequence of the approved M1 plan | Relative imports in tests |
| 2026-12-04 | **OQ-03 tuning method:** α is a fixed constant (`DEFAULT_EWMA_ALPHA`), checked by eye on the iPhone with raw and filtered side by side, then confirmed with the Excel plots at M4/M6. Reviewed by: Santiago | Matches the PDF's fixed-α formula; no extra UI; a change is one constant + a log entry | In-app α slider; α computed from Δt and a time constant |
| 2026-12-04 | **OQ-03 α = 0.1** (AI recommended 0.2; 0.3 and 0.1 also tried on the iPhone). Reviewed by: Santiago | "It's easy to see the change in angle; it isn't as flickery" (student, after the on-device comparison). Accepted trade-off: time constant ≈ 180 ms, so Algorithm 1 lags and its peak stays lower on the quick 1 s motion | 0.2 (≈ 80 ms, AI recommendation); 0.3 (≈ 47 ms, flickers more); 0.05 (too slow) |
| 2026-12-04 | **EWMA design:** filters the computed **angle** (PDF wording), not x/y/z; the first input seeds the filter (no fake ramp from 0°); `ElevationProcessor` owns the filter (injected with a default) and is reset by `MeasurementViewModel.start()`; ViewModel state holds `latestElevation: ElevationSample` instead of one number. Reviewed by: Santiago | A ramp from 0° would put a motion that never happened into the CSV; a new measurement must not continue the old average; one state field covers both algorithms in M3 | Start at y(0) = 0; filter x/y/z; two number fields in the state |
| 2026-12-04 | **Test P8 changed** (0°, invalid, 90° → 90°, invalid, 90°) after mutation test 2 survived. Approved by: Santiago | The leaked invalid value is 0 (`0.2 · null = 0` in JS) and the filter was already at 0, so the old test could not see the bug | Keep the weaker test and record the surviving mutation |
| 2026-12-04 | **OQ-04 α = 0.02** (weight of the acceleration angle; τ ≈ 1 s at 50 Hz), fixed constant `DEFAULT_COMPLEMENTARY_ALPHA`, tuned like OQ-03 (by eye on the iPhone, confirmed with plots at M4/M6). Reviewed by: Santiago | The gyro carries the quick 1 s motion (no lag, full peak; it is fast and not disturbed by the arm's linear acceleration) while the accelerometer removes drift within ~3 s; ~1°/s gyro bias leaves ~1° error | 0.05 (τ ≈ 0.4 s, more arm acceleration leaks in); 0.1 (same τ as Algorithm 1, little gain); 0.01 (τ ≈ 2 s, slow correction); α from a time constant and Δt; in-app slider |
| 2026-12-04 | **Gyro elevation rate = projected rate** `(d_z·ω_x − d_x·ω_z)/√(d_x²+d_z²)` with d = normalised acceleration; 0 below a tilt of sin 1°. Reviewed by: Santiago | Keeps OQ-01's "screen direction free" and works on either arm, like the acceleration angle; ignores twist about the arm. Confirmed on the iPhone: pure-gyro integral matched the raw angle within ~2° over a 0°→92°→7° run, single-axis ω_x was ~10° off | Single axis ω_x with a fixed strap and per-arm sign; unsigned √(ω_x²+ω_z²) with the sign from the acceleration angle's trend |
| 2026-12-04 | **Sensor pairing: accelerometer-driven** — `InternalSensorSource` stores the latest gyro reading and emits one sample per accelerometer reading; accelerometer readings before the first gyro reading are dropped. Reviewed by: Santiago | iOS delivers two unsynchronised 50 Hz streams on the same clock; this keeps the M1 rate/timestamps (no duplicate CSV rows, Algorithm 1 unchanged) and the gyro field is never missing | `DeviceMotion` (m/s² and deg/s, Apple's own fusion, extra permission; rejected at M1); emit on either stream (~100 Hz near-duplicates) |
| 2026-12-04 | **Δt and start of Algorithm 2:** Δt from the sample timestamps; Δt ≤ 0 or > 0.5 s (`MAX_GYRO_STEP_SECONDS`) → reseed from the acceleration angle; the first sample (and the first after `reset()`) seeds the filter. Reviewed by: Santiago | After a gap y(n−1) is stale and one rate × a long Δt is meaningless (e.g. back from the background with the arm moved); seeding avoids a fake ramp, as in EwmaFilter | Always integrate; clamp Δt to 20 ms; start at 0°; average a warm-up |
| 2026-12-04 | **On-device diagnosis of "Algorithm 2 slower than Algorithm 1":** temporary logs (gyro rate, pure-gyro integral, ViewModel output) showed the gyro path correct — during the quick motion Algorithm 2 stayed within ~1° of raw while Algorithm 1 trailed by 15–20°; the observed lag was the slow creep while holding at 90° (too slow for the gyro, so the accelerometer leads). Code unchanged, α kept at 0.02; logs removed. Reviewed by: Santiago | Evidence instead of guessing before ticking B-04 | Accept without checking; change α |
| 2026-12-05 | **OQ-05 layout:** one CSV per measurement with 4 columns `time_s,raw_deg,algorithm1_ewma_deg,algorithm2_complementary_deg`. Reviewed by: Santiago | Both algorithms in one Excel chart on one time axis; the raw angle is the reference for judging lag/peak and confirming α (OQ-03/OQ-04) | 3 columns without raw; one file per algorithm |
| 2026-12-05 | **OQ-05 time:** `time_s` = seconds from the first sample, 3 decimals. Reviewed by: Santiago | Directly the x-axis of the Excel plot; the 1 s / 10 s motions are easy to read off | Raw sensor ms (device uptime); both columns |
| 2026-12-05 | **OQ-05 separators:** standard `,` separator and `.` decimal mark (RFC 4180, CRLF, no BOM). Reviewed by: Santiago | Works in every tool; a Swedish-locale Excel imports it with Data → From Text/CSV | Swedish `;` + `,`; standard + `sep=,` line |
| 2026-12-05 | **OQ-05 file name:** `elevation_<sensor>_YYYY-MM-DD_HH-mm-ss.csv`, local start time. Reviewed by: Santiago | Unique, sorts by time, and separates internal and Polar files for H-05 | Start time only; fixed name |
| 2026-12-05 | **Export button** only after Stop when the recording has ≥ 1 sample. Reviewed by: Santiago | Matches B-06 ("after stopping"); no empty files; nothing to tap by mistake while measuring | Always after Stop (disabled when empty); "Stop & export" while measuring |
| 2026-12-05 | **Libraries `expo-file-system` (~58.0.16, now a direct dependency) and `expo-sharing` (~58.0.24)** added with `npx expo install`; both included in Expo Go (checked on the SDK 58 docs). The installer also added the `expo-sharing` config plugin to `app.json` (only affects native builds from M7; its share-extension option is off by default). Reviewed by: Santiago | Write the CSV as a real `.csv` file and open the iOS share sheet (Files, AirDrop, Mail) | expo-file-system + React Native `Share` (local-file sharing undocumented); share the CSV as text (no library) |
| 2026-12-05 | **Sensor name** as `readonly sensorName` on the `SensorSource` interface, copied into the `Recording`. Reviewed by: Santiago | The file name is always right for whichever source was injected; a new sensor is still one class (Q24) | ViewModel constructor parameter; constant until M7 |
| 2026-12-05 | **α values kept after the Excel plots** (OQ-03 α = 0.1, OQ-04 α = 0.02), as planned when they were chosen. Reviewed by: Santiago | The slow and quick 0°→90°→0° plots looked as expected: on the quick motion Algorithm 1 lags with a lower peak and Algorithm 2 follows the raw angle; on the slow motion all three are close | Change α now; revisit at M6 |
| 2026-12-05 | **New milestone: UI exploration + final design.** The AI implements 20 different interface designs (styles, graphic designs) one at a time; the student records likes/dislikes after each; at the end the student picks what to keep from each and the AI combines them into the final interface. How the designs are built and compared is OQ-13 (asked at the start of the milestone). Reviewed by: Santiago | Student's request: choose the final look by comparing real designs on the iPhone instead of designing it in one go | — |
| 2026-12-05 | **UI work split between M6 and the new milestone:** M6 does H-02's structure (designed loading/error/empty states, hierarchy, code review) but no visual style; the new milestone does the look over all screens, including the M7 Bluetooth screens. Reviewed by: Santiago | Nothing is designed twice; the final design covers every screen | Do the exploration in M6 (before Bluetooth); keep both and let the new milestone replace M6's design |
| 2026-12-05 | **The UI exploration runs as one long session and one milestone** (~3½–5 h, all 20 designs + the final interface, one commit), with the feedback written to a file after each design. Reviewed by: Santiago | Student's choice, after the AI explained the trade-offs (session length, older feedback getting summarised in a long conversation — avoided by the file, one commit means no saved point in between) | 20 designs then the final in a second session; 4 × 5 designs + final |
| 2026-12-05 | **Renumbered: UI exploration = M8 (required), background recording = M9 (optional, last).** F-03 stays optional (built only if time remains after M8). Dated decision-log rows above keep their original numbering. Reviewed by: Santiago | The UI milestone carries the visual part of H-02, which the higher grade depends on; F-03 is not required by Lab B:3 | UI milestone last, after optional background recording; both optional |
| 2026-12-05 | **OQ-06 chart: library `react-native-svg` (15.16.0)** added with `npx expo install` + an own `ElevationChart` component; no chart library. "Included in Expo Go" checked on the SDK 58 docs and in `expo/bundledNativeModules.json`; no `app.json` change. Reviewed by: Santiago | Expo SDK module; the point-to-pixel math is a small pure function that can be explained line by line and unit tested; no chart-library API to learn; full control of the look for M8 | Skia + own chart (GPU, bigger and less familiar API); victory-native (Skia + Reanimated, more to explain, harder to restyle); react-native-gifted-charts (many props, less transparent) |
| 2026-12-05 | **Graph lines:** raw (thin grey, behind) + Algorithm 1 + Algorithm 2. Reviewed by: Santiago | The live view shows the same comparison as the Excel plots — lag and peak against the raw reference | Algorithms 1 + 2 only; Algorithm 2 only |
| 2026-12-05 | **Live window 10 s**, growing from the left then scrolling. Reviewed by: Santiago | A whole slow 10 s motion fits; the quick 1 s motion still takes a tenth of the width | 5 s; 20 s; whole recording squeezed |
| 2026-12-05 | **Chart refresh ~10 Hz** (every 100 ms of sample time; the numbers stay at 50 Hz), together with `memo` on `ElevationChart`. Reviewed by: Santiago | Looks just as smooth at a fifth of the redraw work; redrawing 3 × 500-point paths 50×/s on the JS thread would make the numbers lag and taps feel slow; based on sample time, so deterministic, testable and unchanged for Polar's 52 Hz | Every sample (50 Hz); ~20 Hz |
| 2026-12-05 | **After Stop: the whole recording fitted** to the chart width, keeping each pixel column's min and max. Reviewed by: Santiago | Meets F-01's "graph shown after the measurement" like the Excel plot; bounded drawing cost; short peaks survive; the CSV still has every sample | Last 10 s frozen; whole recording scrollable |
| 2026-12-05 | **Graph above the numbers** (AI recommended below). Reviewed by: Santiago | "So the graph could be more central since the user just sees it and doesn't interact with it, while the numbers could be closer to the buttons" (student) | Below the numbers; graph replacing the numbers |
| 2026-12-05 | **Fixed 0–180° y-axis**, gridlines every 45°; values outside drawn at the edge. Reviewed by: Santiago | The scale never jumps, 90° is always at the same height, arm-above-head fits | −10–180°; auto-scale |
| 2026-12-05 | **Measurement screen layout after the on-device test:** `SafeAreaView`; status line subtle (13 pt grey capitals) and moved right above the graph; status + graph + numbers centred in the free space; buttons pinned to the bottom. Reviewed by: Santiago | The status text was hidden at the top (first under the black top area, then under the header); the student wanted the graph centred and the buttons near the bottom. The look is redone at M8 | Keep the status at the top with a header-height offset |
| 2026-12-05 | **OQ-07 scope of M6:** H-02 structure + H-01 code review + the expo-doctor patch updates (`npx expo install --fix`: `expo` 58.1.1, `expo-router` 58.0.34, `@expo/ui` ~58.1.0). Reviewed by: Santiago | The updates were deferred to M6 and the M7 development build should start from current versions | Also the Algorithm 2 shake check (AI recommendation); pruning template libraries; α re-tuning |
| 2026-12-05 | **No Algorithm 2 shake check at M6.** Reviewed by: Santiago | "The M4 plots already showed Algorithm 2 recovers fine" (student). Note: the M4 slow/quick runs had no shaking, so the shake case stays an open Known issue in CONTEXT.md | Export and plot one shake run (AI recommendation) |
| 2026-12-05 | **No pruning of template libraries and no α re-tuning at M6.** Reviewed by: Santiago | Pruning after M8, whose designs may want icons, images or animation; α 0.1 / 0.02 were already confirmed by the M4 plots | Prune now; re-tune α |
| 2026-12-05 | **All code-review findings fixed now:** R1 split `MeasurementViewModel` (`ChartWindowBuilder`), R2 error text chosen by the ViewModel from `SensorError.kind` (`StartErrorText`), R7 shared `ActionButton` + `StatePanel` + `theme.ts`, R8 `InternalSensorSource` start guard, R9 TSDoc, R10 stale "confirm at M4" comments. Reviewed by: Santiago | Q-04 (no god class before M7 adds sensor choice), Q-03, H-02 consistency; M8 restyles in one place | Log some findings as Known issues |
| 2026-12-05 | **Error state = inline panel** (title + advice per kind) with Try again and Back to home, replacing the graph and numbers; STYLE §8 reworded (inline panel, or a native Alert for Polar problems, D-03). Reviewed by: Santiago | Stays on screen, clearer than a pop-up; the native Alert stays mandatory for Polar | Native Alert + retry; keep the layout and add retry |
| 2026-12-05 | **After Stop:** new status `noData` with a neutral panel "No data recorded"; "Measure again" (= `start()`) after every Stop. Reviewed by: Santiago | The empty state is designed instead of a blank graph; a new measurement without going back to Home | Panel only; Measure again only |
| 2026-12-05 | **Loading = stable layout + spinner** (status line spinner, "Waiting for data…" in the graph). Reviewed by: Santiago | Starting takes well under a second: a separate loading panel would flash and make the layout jump | Loading panel; text change only |
| 2026-12-05 | **Home:** same structure as Measurement (content in the middle, Start pinned to the bottom), no header, spinner while checking, unavailable panel with "Check again". Reviewed by: Santiago | Consistent hierarchy across screens; the title in the screen heads the hierarchy instead of a duplicate "Home" header | No Check again; keep the centred layout |
| 2026-12-05 | **States iOS cannot produce** (sensors unavailable, permission denied, export failing — iOS always grants motion access and has both sensors, `expo-sensors` falls back to "granted"; sharing is always available) checked on the iPhone with **temporary forced failures**, one reload each, removed afterwards, then the done gate. Reviewed by: Santiago | Every designed state seen on the device without leaving debug code in the app | Jest only; a permanent debug menu |
| 2026-12-05 | **M6 tests:** new I6, I7, M12; M3, M4, M7 changed; H3 not written. Reviewed by: Santiago | Cover the new start guard and the retry path; M9–M11 cover the `ChartWindowBuilder` refactor unchanged | Also H3 (Check again) |

---

## 7. Oral exam map

Official question list from the Lab B:3 PDF, in the PDF's own wording (typos included). At the oral exam the app is demonstrated first, then questions from this list are asked. **The opening question is always Q30.** The student fills in code location and test name as each component is completed.

**What the weather-lab words mean for this app** _(Reviewed by: Santiago, 2026-12-02)_:
- **"API"** (Q1, Q3, Q4, Q14, Q16) = the sensor data interface: **both** sources behind `SensorSource` (`InternalSensorSource`, `PolarSensorSource`). "API request" = starting a stream (subscribing to the iPhone motion sensors, or asking the Polar sensor to stream over Bluetooth). "API response" = the raw samples (acceleration + gyroscope, with timestamps). "Bluetooth error" = a connection-level problem (Bluetooth off, permission denied, connection lost or timed out); "API error response" = a data-level problem (the stream starts but samples are missing or malformed).
- **"Caching"** (Q6) = **no persistent cache, by design** (no local database: F-02 not chosen). Stored temporarily only: the current `Recording` lives in memory in `MeasurementViewModel` from Start until the next measurement begins (that is when it is "refreshed"); the CSV export is written as a temporary file and handed to the share sheet. Nothing survives closing the app.

| # | Question | Code location | Test name |
|---|---|---|---|
| **APIs & bluetooth** | | | |
| Q1 | Walk through the function that makes the API request. Where is it, and what does it return? | M1: `InternalSensorSource.start()` (`src/models/sensors/InternalSensorSource.ts`): checks availability + permission, subscribes; returns `Promise<void>`, samples arrive via `onSample` | I1, I3, I4 |
| Q2 | How is the sensor data parsed into your data model? Show the parsing code. | M1: `toSensorSample()` in `InternalSensorSource.ts` (s → ms, x/y/z in g). M3: the same function pairs the accelerometer reading with the latest gyroscope reading (`toVector3`, rad/s) | I1, I5 |
| Q3 | What fields from the API response does your app use, and what does it ignore? Why those? | M1: uses `x`, `y`, `z`, `timestamp` of `AccelerometerMeasurement` (everything it has). M3: `x`, `y`, `z` of `GyroscopeMeasurement`; its `timestamp` is not used because the accelerometer's timestamp drives each sample (pairing). In the processor ω_y (twist about the arm) does not change the elevation, so the rate formula ignores it | I1, I5, P10 |
| Q4 | What happens if the API returns is successful but it is missing a field your model expects? | M1: `computeAccelerationElevationDegrees()` in `ElevationProcessor.ts` returns `null` for non-finite or near-zero values; `MeasurementViewModel.handleSample` skips them. M2: the check runs before `EwmaFilter.filter()`, so a bad sample never enters the average. M3: a non-finite gyro value also → `null` before either filter; `InternalSensorSource` drops accelerometer readings that arrive before any gyro reading (the gyro field is never missing) | P5, P8, P12, I5 |
| Q5 | Trace a complete data flow from the user pressing "connect" to the data appearing on screen. | | |
| Q6 | How does your app handle caching — what is stored locally, and when is it refreshed? | M4: no persistent cache (OQ-12). The current `Recording` (`src/models/types/Recording.ts`) lives in the private `recording` field of `MeasurementViewModel`; `start()` replaces it with a new one (the "refresh"). The CSV is written to `Paths.cache` by `CsvExporter.exportRecording()` (temporary, iOS may delete it) | M6, M7 |
| **State management** | | | |
| Q7 | Where does the fetched sensor data live while the app is running? Show the declaration. | M1: `MeasurementState` (held in `currentState` of `ObservableViewModel.ts`), owned by `MeasurementViewModel`; M2: `latestElevation: ElevationSample` (raw + Algorithm 1); the filter's memory y(n−1) is `previousOutput` in `EwmaFilter`. M3: Algorithm 2 joins `latestElevation`; `ComplementaryFilter` keeps `previousOutput` + `previousTimestampMs`; `InternalSensorSource` keeps `latestAngularVelocityRadPerSec` (latest gyro reading). M4: every sample of the measurement is kept in `Recording.recordedSamples`, held by `MeasurementViewModel.recording`. M5: what the graph shows is `chartWindow` in `MeasurementState` (a copy of the last 10 s while measuring, the whole recording after Stop) | M1, M5, P9, M6, M10, M11 |
| Q8 | What happens to the displayed data when the user connect to a new senso? | | |
| Q9 | How does the UI know when new data has arrived? Trace the update from data layer to screen. | M1: `setState()` (`ObservableViewModel.ts`) → listeners → `useViewModelState` (`useSyncExternalStore`) re-renders `MeasurementScreen`. M5: the same `setState` carries a new `chartWindow` only every 100 ms of sample time (`buildLiveChartWindowIfDue` in `MeasurementViewModel.ts`); `ElevationChart` is wrapped in `memo`, so it redraws only then and `buildLinePath` turns the window into SVG paths | O1, M1, M9 |
| Q10 | What state is preserved if the user leaves the app and returns? | | |
| Q11 | Where in the code is the loading state managed? How do you prevent the UI from showing stale data while a new request is in flight? | M1: `status: 'starting'` and angle reset to `null` in `MeasurementViewModel.start()`; M2: `start()` also calls `processor.reset()`, so the filter does not carry the old measurement's average into the new one. M5: `start()` also sets `chartWindow` to null, so the graph never shows the previous measurement ("No data yet"). M6: the designed loading state — spinner in the status line and "Waiting for data…" in the graph while `status` is `starting` (`MeasurementScreen`); Home shows a spinner while `sensorStatus` is `checking`; "Measure again" / "Try again" call the same `start()`, so the same reset applies | M1, M5, M12 |
| Q12 | Can a race condition occur, and how do you guard against it? | M1: `startToken` in `MeasurementViewModel` (Stop pressed while the sensor is still starting). M6: the source guards itself too — `isStarted` (set before the `await`s) and `stopCount` in `InternalSensorSource.start()`: a second start does not subscribe twice, and a start that was stopped while checking never subscribes (no leaked subscription when the screen closes during start-up) | M4, I6, I7 |
| **Error handling** | | | |
| Q13 | What does the app display if the bluetooth sensor request times out? | | |
| Q14 | Where do you distinguish between a bluetooth error and an API error response | | |
| Q15 | What happens if the user has no or losses bluetooth connection? | | |
| Q16 | What happens if they connect to the sensor API it a second time, after having successfully loaded data before? | | |
| Q17 | Where is the error state declared, and how does it flow to the UI? | M1: `status: 'error'` + `errorMessage` in `MeasurementState` → shown by `MeasurementScreen`; `SensorError.kind` raised by the source. M6: `errorMessage` → `startError` (`{ title, advice }`), chosen by `toStartErrorText()` (`src/viewmodels/StartErrorText.ts`) from `SensorError.kind` (anything else → `unknown`); `MeasurementScreen` shows it in a `StatePanel` with Try again; export failure → `exportErrorMessage` above Export CSV | M3, M8, M12, I3, I4 |
| Q18 | What was the hardest error case to handle? Show the code. | Candidate (M6): stop during a pending start — `InternalSensorSource.start()` (`isStarted` + `stopCount`) together with `startToken` in `MeasurementViewModel`; without it the sensor subscription leaks after the screen closes | M4, I7 |
| **Architecture** | | | |
| Q19 | Show the MVVM layers in your code: what belongs to the View, what to the ViewModel, what to the Model/Repository? | M1: View `src/views/` + `src/app/`, ViewModel `src/viewmodels/`, Model `src/models/` (README, SPEC §2a) | — |
| Q20 | Why is the bluetoothcall not made directly from the View? | | |
| Q21 | Where in the code is testable logic separated from UI code? What made that separation easy or hard? | M1: ViewModels and Model have no React imports; ViewModels tested with a `FakeSensorSource`. M4: `CsvExporter` splits pure `toCsv`/`buildFileName` (tested without a phone) from the file + share-sheet work; the ViewModel receives the exporter as a constructor parameter, so tests inject a fake | `__tests__/viewmodels/`, X1, X2, M6–M8 |
| Q22 | How does navigation between screens work? Why does the ViewModel not navigate itself? | M1: `router.push('/measurement')` in `HomeScreen`, `router.back()` in `MeasurementScreen`; ViewModels never import the router | — |
| Q23 | Open SPEC.md. Walk through how one requirement ID maps to the code that implements it. | | |
| Q24 | What would you change about your architecture if you had to GPS or other sensor data? | M1: `SensorSource` interface + constructor injection in `MeasurementViewModel`: a new sensor is one new class. M5: the graph needs no change for another sensor rate (e.g. Polar 52 Hz) — the 10 s window and the 100 ms refresh are measured in sample time, not sample count | M1–M4 (fake source), M9, M10 |
| **AI & LLM usage** | | | |
| Q25 | Show a function the AI helped you write. Explain it line by line in your own words. | | |
| Q26 | Open SPEC.md and show us the AI meta-instructions at the top. Walk us through one requirement and find the code that implements it. | | |
| Q27 | Where did the AI suggest something you pushed back on or changed? What was your reasoning? | | |
| Q28 | How did you verify that AI-generated code actually works correctly? Show a test case. | M1: e.g. `MeasurementViewModel.test.ts` (M4) + mutation tests (TEST_REPORT §2). M2: mutation test 2 showed the AI-written P8 could not detect its bug (it started at 0°); P8 was fixed and then failed on the mutant. M3: 6 mutation tests (all killed) + on-device logs comparing the pure-gyro integral with the raw angle, which settled whether Algorithm 2 really lagged. M4: 5 mutation tests (X1, X2, M6, M7, M8), all killed; CSV opened in Excel on the PC | M4, P1, P8, C2, P9, X1 |
| Q29 | What was the most effective prompt you wrote during this lab? What made it work? | | |
| Q30 | If you were starting this lab again with the same AI tools, what would you do differently? **(Opening question — always asked first.)** | | |

---

## 8. Plan and status (milestones)

Every milestone produces an app that runs on the iPhone and touches **Model, ViewModel and View** (M0 is setup only). Each ends with: done gate passing (Jest + lint + typecheck, run by the AI) → on-device test by the student → the student commits.

| Milestone | What the user can do afterwards | Main pieces | Requirements | Runs in | Status |
|---|---|---|---|---|---|
| **M0 — Setup** | Open an empty app on the iPhone | Expo TS project (already created from the SDK 58 template), strip the template demo, Jest, ESLint/Prettier. Folders are created later, as needed | — | Expo Go | ☑ (2026-12-02: done gate passed; on-device test passed, confirmed by the student) |
| **M1 — Skateboard** | Press Start → see the raw elevation angle (accelerometer, unfiltered) update live → press Stop | SensorSource, InternalSensorSource, ElevationProcessor (raw angle), HomeViewModel/MeasurementViewModel, screens | B-01, B-02 | Expo Go | ☑ (2026-12-03: done gate passed; on-device test and teachback passed, confirmed by the student) |
| **M2 — Algorithm 1** | See the EWMA-filtered angle (Algorithm 1) live | EwmaFilter, processor extended | B-03 | Expo Go | ☑ (2026-12-04: done gate passed; on-device test and teachback passed, confirmed by the student) |
| **M3 — Algorithm 2** | See Algorithm 1 and Algorithm 2 (complementary filter with gyroscope) side by side | ComplementaryFilter, gyroscope in InternalSensorSource | B-04 | Expo Go | ☑ (2026-12-04: done gate passed; on-device test (with diagnostic logs) and teachback passed, confirmed by the student) |
| **M4 — Recording + export** | Recording keeps all values with timestamps; after Stop, export a CSV and plot it in Excel | Recording, CsvExporter, export action | B-05, B-06, B-07 | Expo Go | ☑ (2026-12-05: done gate passed; on-device test (export opened in Excel, slow + quick plots made) and teachback passed, confirmed by the student) |
| **M5 — Live graph** | Graph updates during the recording and is shown after Stop | ElevationChart, ViewModel exposes series | F-01, B-08 | Expo Go | ☑ (2026-12-05: done gate passed; on-device test (slow + quick motion, full graph after Stop, after two layout fixes) and teachback passed, confirmed by the student) |
| **M6 — Polish** | Polished internal-sensor app: designed loading, error and empty states, Try again / Check again / Measure again | OQ-07: H-02 structure (no visual style), H-01 code review (R1–R10 fixed: ChartWindowBuilder, StartErrorText, start guard, shared ActionButton/StatePanel/theme), expo-doctor patch updates | H-01, H-02, Q-01…Q-05 | Expo Go | ☑ (2026-12-05: done gate passed; on-device test of every state (6 forced-failure runs) + normal run/export and teachback passed, confirmed by the student) |
| **M7 — Bluetooth** | Choose Polar or internal sensor on the home screen; scan (Polar only), connect, record, export | Development build (course EAS method, fallback Sideloadly), PolarSensorSource, DeviceScanViewModel/Screen, connection alerts | H-04, H-05, D-01…D-03 | Development build | ☐ |
| **M8 — UI exploration + final design** | Use the app with its final, deliberately designed interface on every screen (home, measurement + graph, Bluetooth scan) | 20 different interface designs (styles, graphic designs), implemented and shown on the iPhone one at a time; the student's likes/dislikes recorded after each; at the end the student picks what to keep from each and the AI combines them into the final interface (OQ-13). One long session, one milestone (~3½–5 h) | H-02 | Development build | ☐ |
| **M9 — Background recording (optional)** | A Polar recording continues when the app is closed, with a notification | BackgroundRecording service, iOS background Bluetooth mode | F-03 | Development build | ☐ |

M7 may be split into smaller slices when we get there (e.g. M7a build installed on the iPhone, M7b scan + connect, M7c streaming + recording).

---

## 9. End-of-session ritual

Run after every session (the AI reminds the student):
1. Summarise the session in 1–2 sentences: what was coded, tested or designed.
2. **AI explanation** _(Reviewed by: Santiago, 2026-12-02)_: the AI explains what it did — the files, classes/functions and MVVM layers it created or changed — relating each one to the goal of the session and stating its purpose. Clear and concise.
3. **Teachback** _(Reviewed by: Santiago, 2026-12-02)_: the AI asks the student questions about the code and structure of the milestone, one at a time, to make sure the student can explain them. When an answer is wrong or incomplete, the AI does not give the answer: it gives hints and guides the student in the right direction until the student gets it right. **A piece is not done until the student passes its teachback, whoever wrote it** — its requirement cannot be ticked before that _(Reviewed by: Santiago, 2026-12-02)_.
4. Update the plan table (Section 8).
5. AI drafts requirement ticks (Section 3) only for pieces whose teachback the student passed; student confirms only what they tested and can explain.
6. Add new decisions to the Decision log (Section 6).
7. Update the Oral exam map (Section 7) for completed components.
8. AI drafts the session entry in `docs/LLM_PROCESS.md` and test results in `docs/TEST_REPORT.md`; student edits and confirms.
9. Student writes running notes in `docs/REFLECTION.md` (never the AI).
10. Update the "Current state" section of CONTEXT.md.
11. Add a line to the Session update log (Section 12): date, milestone, what changed in requirements, plan or decisions. _(Reviewed by: Santiago, 2026-12-02)_
12. AI suggests a commit message; the student commits (Section 1, rule 9).

---

## 10. AI usage summary

Which parts were AI-assisted and which tools/prompts were used. Details in `docs/LLM_PROCESS.md`.

| Part of the project | AI-assisted? | Tool | Note |
|---|---|---|---|
| Planning documents (SPEC, STYLE, CONTEXT, README, docs templates) — Session 1, 2026-12-01 | Yes | Claude (Opus 5.5) | Generated after the student answered the AI's questions one by one; all decisions are the student's (Section 6, LLM_PROCESS.md Session 1). Prompt: create the .md files, do not assume, ask one by one with recommendations |
| Doc review + M0 setup — Session 2, 2026-12-02 | Yes | Claude Code (Opus 5.5, VS Code extension) | AI read all .md files, listed contradictions/gaps, asked 12 questions one by one; all decisions are the student's (Section 6, 2026-12-02 rows). M0 setup commands run by the AI |
| Lab B:3 doc update — Session 2 (continued), 2026-12-02 | Yes | Claude Code (Opus 5.5, VS Code extension) | AI read the new PDF, applied the student's factual changes, listed 9 further contradictions and asked the decisions one by one; all decisions are the student's (Section 6). Prompt: the student's Lab B:3 update instructions (factual changes + decisions a–d asked one at a time) |
| M1 Skateboard — Session 3, 2026-12-03 | Yes | Claude Code (Opus 5.5, VS Code extension) | AI asked OQ-01/OQ-02, proposed the component specs and tests (all confirmed by the student), presented the plan (approved), wrote the code and the 17 tests, ran the done gate and 3 mutation tests; the student tested on the iPhone and passed the teachback. Prompt: M1 session prompt (questions → specs → plan → code → gate → ritual) |
| M2 Algorithm 1 — Session 4, 2026-12-04 | Yes | Claude Code (Opus 5.5, VS Code extension) | AI asked OQ-03 (two parts), proposed the specs and 9 tests (confirmed), presented the plan (approved), wrote the code and tests, ran the done gate and 3 mutation tests (one exposed a weak test, fixed with the student's approval); the student tried α = 0.2, 0.3, 0.1 on the iPhone and chose 0.1; teachback passed. Prompt: M2 session prompt (same structure as M1) |
| M3 Algorithm 2 — Session 5, 2026-12-04 | Yes | Claude Code (Opus 5.5, VS Code extension) | AI checked the SDK 58 Gyroscope docs and the installed iOS module, asked OQ-04 (two parts) and three design questions (gyro axis, pairing, Δt/start), proposed the specs and tests (confirmed), presented the plan (approved), wrote the code and tests, ran the done gate and 6 mutation tests (all killed); when the student saw Algorithm 2 lag on the iPhone, the AI added temporary logs, which showed the code correct; teachback passed (5 questions). Prompt: M3 session prompt (same structure as M1/M2) |
| M4 Recording + CSV export — Session 6, 2026-12-05 | Yes | Claude Code (Opus 5.5, VS Code extension) | AI checked the SDK 58 FileSystem and Sharing docs (both in Expo Go), asked OQ-05 (4 parts) and 3 design questions (export button, libraries, sensor name), proposed the specs and 7 tests (5 confirmed), presented the plan (approved), installed the 2 approved libraries, wrote the code and tests, ran the done gate and 5 mutation tests (all killed); the student exported on the iPhone, plotted in Excel and passed the teachback (4 questions). Prompt: M4 session prompt (same structure as M1–M3) |
| M5 Live graph — Session 7, 2026-12-05 | Yes | Claude Code (Opus 5.5, VS Code extension) | AI checked the SDK 58 docs and `bundledNativeModules.json` (react-native-svg and Skia both in Expo Go), asked OQ-06 and 5 design questions (lines, window, refresh rate, after Stop, placement, y-axis), proposed the specs and 8 tests (7 confirmed), presented the plan (approved), installed the approved library, wrote the code and tests, ran the done gate and 7 mutation tests (all killed); the student tested on the iPhone (two layout fixes for the status line) and passed the teachback (4 questions). Prompt: M5 session prompt (same structure as M1–M4) |
| M6 Polish — Session 8, 2026-12-05 | Yes | Claude Code (Opus 5.5, VS Code extension) | AI checked the SDK 58 docs (safe-area-context, Stack options, `expo install --fix`) and the installed `expo-sensors` (iOS motion permission always granted), asked OQ-07 and 5 design questions, did the H-01 code review (10 findings, all fixed by the student's choice), proposed specs and tests (3 new confirmed), presented the plan (approved), ran the approved updates, wrote the code and tests, ran the done gate, 6 temporary forced-failure runs on the iPhone and 5 mutation tests (all killed); two AI mistakes (character encoding, a commented-out line) were caught and fixed; teachback passed (4 questions). Prompt: M6 session prompt (same structure as M1–M5) |

---

## 11. Done

- [ ] All requirements ticked by the student
- [ ] All Jest tests pass
- [ ] All testing done on the physical iPhone (a browser preview does not count)
- [ ] README, SPEC, LLM_PROCESS, TEST_REPORT up to date
- [ ] Reflection report (~half a page) written by the student: one thing that surprised me when building a sensor app with AI assistance + one thing I would do differently next time
- [ ] **Single submission document** assembled: reflection report + Appendix A Test report (with the test files attached) + Appendix B README.md + Appendix C SPEC.md + Appendix D LLM_PROCESS.md
- [ ] Single document submitted at least one day before the presentation (the code is not submitted separately; it is reviewed at the oral exam)
- [ ] Excel plots ready (slow + quick motion, both algorithms, internal + Polar)
- [ ] Development build on the iPhone less than 7 days old on presentation day
- [ ] Prepared to open with oral exam question Q30

---

## 12. Session update log

One line per session, added in the end-of-session ritual (Section 9, step 11). Details of each session: `docs/LLM_PROCESS.md`.

| Session | Date | Milestone | What changed (requirements, plan, decisions) |
|---|---|---|---|
| 1 | 2026-12-01 | Planning | SPEC, STYLE, CONTEXT, README and docs templates created from the student's answers (Lab 1.3 PDF): requirements B/F/H/D/Q, milestones M0–M8, open questions OQ-01…OQ-10, initial decisions |
| 2 | 2026-12-02 | M0 — Setup ☑ | Doc review: 12 decisions (Expo Router + thin routes, class ViewModels, naming, template stripped, done gate, git and test rules, ritual with AI explanation + teachback). M0 built and tested on the iPhone. Lab instructions updated to **Lab B:3**: submission = one document with appendices A–D; device-only testing; H rewritten (craft + Option A, Polar Verity Sense); F-03 optional; D-01…D-03 kept as own requirements; ID scheme kept; Architecture section (2a) and official oral exam questions added; AI keeps drafting logs/ticks/test results; AI may add REFLECTION headings only; multi-file MVVM + libraries kept; teachback gate; approved-tests rule; Q-01…Q-05 kept as own; this Session update log added; "API" and "caching" defined for the oral exam (OQ-11, OQ-12) |
| 3 | 2026-12-03 | M1 — Skateboard ☑ | OQ-01 (upper arm, y up, `atan2(√(x²+z²), −y)`) and OQ-02 (50 Hz) answered; `expo-sensors` added; M1 specs + 17 tests confirmed; wiring: processor depends on `SensorSample`, the ViewModel connects the source (§2a updated); B-01, B-02 ticked |
| 4 | 2026-12-04 | M2 — Algorithm 1 | OQ-03 answered (α = 0.1 after trying 0.2/0.3/0.1 on the iPhone; fixed constant, confirmed by plots at M4/M6); `EwmaFilter` added; processor owns and resets the filter; ViewModel state `latestElevation`; 9 tests + P8 strengthened after a mutation test; B-03 ticked |
| 5 | 2026-12-04 | M3 — Algorithm 2 | OQ-04 answered (α = 0.02, fixed, tuned like OQ-03); decisions: projected gyro elevation rate, accelerometer-driven pairing, Δt from timestamps with reseed on Δt ≤ 0 or > 0.5 s, seed from the first acceleration angle; `ComplementaryFilter` added; `SensorSample` gains the gyroscope, `ElevationSample` gains Algorithm 2; 10 new tests (C1–C6, P10–P12, I5) + 7 updated; 6 mutation tests killed; on-device "lag" diagnosed with temporary logs (code correct); B-04 ticked |
| 6 | 2026-12-05 | M4 — Recording + CSV export | OQ-05 answered (one file, 4 columns, `time_s` from the first sample, standard `,`/`.`, `elevation_<sensor>_<date>_<time>.csv`); decisions: export button only after Stop with data, `expo-file-system` + `expo-sharing` added, `sensorName` on `SensorSource`; `Recording` and `CsvExporter` added; 5 new tests (X1, X2, M6–M8), setup of existing ViewModel tests changed; 5 mutation tests killed; Excel plots made, α kept (OQ-03/OQ-04 confirmed); B-05, B-06, B-07 ticked. Plan changed after the milestone: new **M8 — UI exploration + final design** (20 designs, one session, H-02 visual part; OQ-13 added), M6 narrowed to H-02's structure, background recording moved to **M9** (optional); expo-doctor patch updates deferred to M6 |
| 7 | 2026-12-05 | M5 — Live graph ☑ | OQ-06 answered (`react-native-svg` + own `ElevationChart`, no chart library); decisions: raw + Algorithm 1 + 2, 10 s live window, ~10 Hz refresh + `memo`, whole recording fitted after Stop (min/max per pixel), graph above the numbers (student's choice over the recommendation), fixed 0–180° axis, measurement screen layout (SafeAreaView, centred status + graph + numbers, buttons at the bottom); `ChartWindow` state in `MeasurementViewModel`, pure `buildLinePath` in the new `src/utils/`; 7 new tests (G1–G4, M9–M11), fake source gets an optional timestamp; 7 mutation tests killed; F-01, B-08 ticked; `@expo/ui` added to the expo-doctor list deferred to M6 |
| 8 | 2026-12-05 | M6 — Polish ☑ | OQ-07 answered (H-02 structure + H-01 review + expo-doctor updates; no shake check, no pruning, no α re-tuning); `npx expo install --fix` (expo 58.1.1, expo-router 58.0.34, @expo/ui 58.1.x); code review R1–R10 all fixed (`ChartWindowBuilder`, `StartErrorText`, `InternalSensorSource` start guard, `ActionButton`/`StatePanel`/`AngleReading`/`theme.ts`, TSDoc, stale comments); new status `noData`, `startError` replaces `errorMessage`; designed loading/error/empty states, Try again / Check again / Measure again, Home without header; STYLE §3/§8 updated; 3 new tests (I6, I7, M12), M3/M4/M7 changed (76 Jest cases); 5 mutation tests killed; H-01, H-02 (M6 part) and Q-01…Q-04 confirmed by the student |
