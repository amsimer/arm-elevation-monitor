# Arm Elevation Monitor

React Native (Expo, TypeScript) app that measures the elevation angle of the arm during shoulder abduction/adduction (0° = arm along the body, 90° = arm parallel to the ground). It uses either the iPhone's internal sensors or an external Polar Verity Sense over Bluetooth, and compares two algorithms. Recordings are exported as CSV for plotting.

> Course HI1033, Lab B:3 — Programming & Sensors. This README is **Appendix B** of the submission: it describes the main classes/files, what each is responsible for, and how the layers connect, so the architecture can be understood before opening the code.

> **Status:** M5 done (2026-12-05) — see "Implemented so far". Sections marked _Planned_ describe the **planned** structure. Each section is marked _Planned_ until it is implemented, then updated to match the real code. See SPEC.md Section 8 for milestones.

---

## Implemented so far — M1–M5 (raw angle, Algorithm 1, Algorithm 2, recording + CSV export, live graph)

Press Start → a graph of raw, Algorithm 1 and Algorithm 2 scrolls over the last 10 s (fixed 0–180° axis), with Algorithm 1 (EWMA) and Algorithm 2 (complementary filter) as large numbers below it and the raw angle under them → press Stop → the graph shows the whole recording → → **Export CSV** opens the share sheet with `elevation_internal_<date>_<time>.csv` (columns `time_s,raw_deg,algorithm1_ewma_deg,algorithm2_complementary_deg`). Phone strapped to the outer upper arm, portrait, top toward the shoulder (screen may face any way).

| Layer | File | Responsibility |
|---|---|---|
| Model — types | `src/models/types/Vector3.ts`, `SensorSample.ts`, `ElevationSample.ts`, `Recording.ts` | Domain types; units in the field names (`timestampMs`, `accelerationG`, `angularVelocityRadPerSec`, `rawAngleDegrees`, `ewmaAngleDegrees`, `complementaryAngleDegrees`); `Recording` holds one measurement's samples + sensor name + start time |
| Model — sensors | `src/models/sensors/SensorSource.ts` | Interface every sensor implements: `sensorName`, `isAvailable`, `start(onSample)`, `stop` |
| | `src/models/sensors/SensorError.ts` | Error with a `kind` (`unavailable` / `permissionDenied`) |
| | `src/models/sensors/InternalSensorSource.ts` | iPhone accelerometer + gyroscope via `expo-sensors`, 50 Hz; converts seconds → ms; one sample per accelerometer reading, carrying the latest gyroscope reading |
| Model — processing | `src/models/algorithms/ElevationProcessor.ts` | `SensorSample` → `ElevationSample`: raw angle = `atan2(√(x²+z²), −y)`; gyro elevation rate = `(d_z·ω_x − d_x·ω_z)/√(d_x²+d_z²)` (only the rotation that raises/lowers the arm); drops invalid samples before filtering; runs both algorithms; `reset()` per measurement |
| | `src/models/algorithms/EwmaFilter.ts` | Algorithm 1: `y(n) = α·x(n) + (1−α)·y(n−1)` on the raw angle, α = 0.1; first input seeds the filter |
| | `src/models/algorithms/ComplementaryFilter.ts` | Algorithm 2: `y(n) = α·x₁(n) + (1−α)·(y(n−1) + rate·Δt)`, α = 0.02, Δt from the timestamps; seeds from the acceleration angle at the start, after `reset()` and after a gap > 0.5 s |
| Model — export | `src/models/export/CsvExporter.ts` | `toCsv` (`,` separator, `.` decimals, time in s from the first sample) and `buildFileName`; `exportRecording` writes the file to the cache folder (`expo-file-system`) and opens the share sheet (`expo-sharing`) |
| ViewModel | `src/viewmodels/ObservableViewModel.ts` | Base class: immutable state + subscribe/notify, no React |
| | `src/viewmodels/HomeViewModel.ts` | Is the phone sensor available? |
| | `src/viewmodels/MeasurementViewModel.ts` | Connects source → processor, latest raw + Algorithm 1 + Algorithm 2 angle, start/stop (resets the processor on start; `start()` is also "Try again" / "Measure again"), status `starting` / `measuring` / `stopped` / `noData` / `error` with `startError` text, start/stop race guard; keeps a new `Recording` per measurement and exports it after Stop (`canExport`, `isExporting`, `exportErrorMessage`); publishes `chartWindow` (built by `ChartWindowBuilder`) |
| | `src/viewmodels/ChartWindowBuilder.ts` | What the graph shows: the last 10 s, refreshed every 100 ms of sample time, and the whole recording after Stop (split out of the ViewModel at M6) |
| | `src/viewmodels/StartErrorText.ts` | User-facing title + advice per `SensorError.kind` (`unknown` for anything else) |
| Utility | `src/utils/buildLinePath.ts` | Pure: samples + one series + time span + pixel size → SVG path; fixed 0–180° axis (clamped); keeps each pixel column's min and max for long recordings |
| View | `src/views/hooks/useViewModelState.ts` | Re-renders a screen when its ViewModel changes (`useSyncExternalStore`) |
| | `src/views/components/ElevationChart.tsx` | Draws `chartWindow` with `react-native-svg`: grid, time labels, raw / Algorithm 1 / Algorithm 2 lines, legend; `memo` so it redraws only when the window changes (~10×/s) |
| | `src/views/components/ActionButton.tsx`, `StatePanel.tsx`, `AngleReading.tsx` | Shared full-width button (primary / danger / success / neutral); designed error/empty panel; one algorithm's big number + caption |
| | `src/views/theme.ts` | Shared `SPACING`, `COLORS`, `FONT_SIZES` (the look is chosen at M8, in this one place) |
| | `src/views/screens/HomeScreen.tsx`, `MeasurementScreen.tsx` | Render state, forward button presses, navigate; both put the content in the middle and the buttons at the bottom; designed loading (spinner), error (panel + Try again / Check again) and empty (panel + Measure again) states |
| Routes | `src/app/_layout.tsx`, `index.tsx`, `measurement.tsx` | Stack navigator + thin routes that render the screens |

Flow: `HomeScreen` → `router.push('/measurement')` → `MeasurementScreen` creates `MeasurementViewModel` and calls `start()` → `InternalSensorSource` emits `SensorSample`s → `ElevationProcessor.process()` (raw angle → `EwmaFilter`; raw angle + gyro rate → `ComplementaryFilter`) → `Recording.add()` + `setState({ latestElevation, chartWindow? })` (the window only every 100 ms) → `useViewModelState` re-renders the screen; `ElevationChart` turns the window into paths with `buildLinePath`. After Stop: the full window, then Export CSV → `MeasurementViewModel.exportRecording()` → `CsvExporter` → share sheet.

## Architecture overview — _Planned_

The app follows **MVVM**. Dependencies point only downwards:

```
View (screens, components)      renders state, forwards user actions
   │
ViewModel (one per screen)      holds screen state, exposes actions
   │
Model (types, algorithms,       sensor sources, processing, export,
       services)                background recording — no UI code
```

The key idea: both sensors deliver the **same sample type** to one shared `ElevationProcessor`, so the algorithms do not know which sensor is used.

```
InternalSensorSource ─┐
                      ├─► ElevationProcessor ─► MeasurementViewModel ─► MeasurementScreen
PolarSensorSource ────┘     (Algorithm 1 + 2)          │
                                                        └─► CsvExporter ─► share sheet
```

## Project structure — _Planned_

```
src/
  app/              Expo Router routes only: _layout.tsx + thin route files
                    that render the screens in views/screens/
  models/
    types/          SensorSample, ElevationSample, Recording
    algorithms/     ElevationProcessor, EwmaFilter, ComplementaryFilter
    sensors/        SensorSource, InternalSensorSource, PolarSensorSource
    export/         CsvExporter
    background/     BackgroundRecording (optional, M9)
  viewmodels/       HomeViewModel, MeasurementViewModel, DeviceScanViewModel
  views/
    screens/        HomeScreen, MeasurementScreen, DeviceScanScreen
    components/     ElevationChart, ActionButton, StatePanel, AngleReading, ...
  utils/            buildLinePath (pure chart helper)
__tests__/
docs/               LLM_PROCESS.md, TEST_REPORT.md, REFLECTION.md
```

## Model layer — _Planned_

### Sensor sources
| Class | Responsibility |
|---|---|
| `SensorSource` | Interface: start/stop and emit samples (timestamp, acceleration, gyroscope) |
| `InternalSensorSource` | Reads the iPhone's accelerometer and gyroscope |
| `PolarSensorSource` | Scans for Polar devices only, connects, and streams accelerometer + gyroscope data from the Polar Verity Sense |

### Elevation algorithms
| Class | Responsibility |
|---|---|
| `ElevationProcessor` | Receives samples from any `SensorSource` and computes the elevation angle with both algorithms |
| `EwmaFilter` | Algorithm 1: smooths the accelerometer angle, `y(n) = α·x(n) + (1−α)·y(n−1)` |
| `ComplementaryFilter` | Algorithm 2: fuses the accelerometer angle and the gyroscope angle, `y(n) = α·x₁(n) + (1−α)·x₂(n)` |

### Recording and export
| Class | Responsibility |
|---|---|
| `Recording` | Timestamped Algorithm 1 and Algorithm 2 values of one measurement |
| `CsvExporter` | Converts a `Recording` to CSV and opens the share sheet |

### Background recording (optional — M9)
| Class | Responsibility |
|---|---|
| `BackgroundRecording` | Keeps a Polar recording running while the app is in the background and notifies the user that recording is going on |

## ViewModel layer — _Planned_

Each ViewModel is a plain TypeScript class (state + actions + subscribe, no React code). One small generic hook connects a ViewModel to its screen so the screen re-renders when the state changes.

| ViewModel | Responsibility |
|---|---|
| `HomeViewModel` | Sensor choice (internal / Polar), connection state, starting a measurement |
| `MeasurementViewModel` | Recording state, live angles and graph series, stop, export, error state |
| `DeviceScanViewModel` | Scanning, list of Polar devices, connecting, connection errors for alerts |

## View layer — _Planned_

| View | Shows |
|---|---|
| `HomeScreen` | Sensor choice, connect to Polar sensor, Start button |
| `DeviceScanScreen` | List of scanned Polar devices; alert on connection problems |
| `MeasurementScreen` | Live angles of both algorithms, live graph, Stop, final graph, Export |
| `ElevationChart` | Reusable graph of raw, Algorithm 1 and Algorithm 2 over time (implemented in M5) |

## Data flow: from sensor to screen to CSV — _Planned_

1. The user chooses a sensor and presses Start on `HomeScreen`.
2. The ViewModel starts the chosen `SensorSource`.
3. Each sample goes to `ElevationProcessor`, which returns the Algorithm 1 and Algorithm 2 angles.
4. `MeasurementViewModel` adds them to the `Recording` and updates its state.
5. `MeasurementScreen` and `ElevationChart` re-render with the new values.
6. On Stop, the source is stopped and the final graph is shown.
7. On Export, `CsvExporter` builds the CSV and opens the share sheet.

## Running the app — _Planned_

- **M0–M6 (internal sensors):** `npx expo start`, then scan the QR code with Expo Go on the iPhone.
- **M7–M9 (Bluetooth, UI design, background):** development build — see CONTEXT.md Section 2.

## Running the tests — _Planned_

```bash
npm test             # Jest unit tests
npx expo lint        # ESLint + Prettier
npx tsc --noEmit     # TypeScript typecheck
```

All three must pass before a milestone is handed over for on-device testing. Results are recorded in `docs/TEST_REPORT.md`.
