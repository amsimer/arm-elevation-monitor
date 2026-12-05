# Style Guide & Architecture

Arm elevation app — Lab B:3, HI1033 / CM2001.
This file defines **how** the code is structured and written. The assignment states that the solution must be organized in appropriate classes, use descriptive names, be well structured and documented, and follow MVVM. Applications with "god" classes are considered insufficient.

> Language: TypeScript. Charts: own `ElevationChart` component drawn with `react-native-svg` (SPEC.md OQ-06, 2026-12-05). Every library is approved by the student and logged in SPEC.md Section 6.

---

## 1. Architecture: MVVM

```
┌────────────────────────────────────────────────────────────┐
│  View (screens & components)                               │
│  - renders state, forwards user actions                    │
│  - no business logic, no sensor/DB/file access             │
└───────────────▲───────────────────────────┬────────────────┘
                │ state                     │ user actions
┌───────────────┴───────────────────────────▼────────────────┐
│  ViewModel (one per screen)                                │
│  - holds screen state, exposes actions                     │
│  - coordinates Models/Services, no UI code                 │
└───────────────▲───────────────────────────┬────────────────┘
                │ data / events             │ calls
┌───────────────┴───────────────────────────▼────────────────┐
│  Model                                                     │
│  - domain types, algorithms, data processing               │
│  - services: sensor sources, CSV export, background        │
│  - knows nothing about React or the UI                     │
└────────────────────────────────────────────────────────────┘
```

### Dependency rule
Dependencies only point **downwards**: View → ViewModel → Model.
- A Model never imports a ViewModel or View.
- A ViewModel never imports React Native UI components.
- A View never imports a Model service directly (types are allowed).

### Responsibilities per layer

| Layer | Contains | Must not contain |
|---|---|---|
| **View** | Screens, reusable UI components, navigation, styling | Calculations, sensor subscriptions, storage, export logic |
| **ViewModel** | Screen state (e.g. `isRecording`, `currentAngle`, `devices`), actions (`startRecording()`, `stopRecording()`, `export()`), error/alert state | JSX, styling, raw sensor math, React imports |
| **Model** | Domain types, elevation algorithms, sensor data sources, repositories, exporters | React hooks, UI state |

### ViewModel form _(Reviewed by: Santiago, 2026-12-02)_
- Each ViewModel is a **plain TypeScript class**: it holds the screen state, exposes actions, and lets listeners subscribe to state changes. It imports nothing from React or React Native.
- One small generic hook connects a ViewModel instance to its screen so the screen re-renders when the state changes. This hook is the only React code that touches ViewModels.
- Because ViewModels have no React code, they are unit tested directly with a mocked `SensorSource`.

---

## 2. Required class structure (from the assignment hints)

The assignment recommends **one class that processes the data** and **two separate classes that acquire the data**, so the processor is reused and concerns are separated:

```
SensorSource (interface)
 ├── InternalSensorSource   — phone accelerometer + gyroscope
 └── PolarSensorSource      — external Bluetooth sensor

ElevationProcessor          — receives samples from ANY SensorSource,
                              runs both algorithms, outputs angles
 ├── uses EwmaFilter            (Algorithm 1: acceleration only)
 └── uses ComplementaryFilter   (Algorithm 2: acceleration + gyroscope)
```

- Both sensor sources emit the **same sample type** (timestamp, acceleration xyz, gyroscope xyz), so the processor never knows which sensor is used.
- Each algorithm/filter is its own small class with a single responsibility, testable in isolation.
- Supporting classes (names indicative): `Recording` / `ElevationSample` (domain types), `CsvExporter` (export), `BackgroundRecording` (keeps a Polar recording alive in the background — optional, M9).

---

## 3. Folder structure

```
src/
  app/                # Expo Router routes ONLY: _layout.tsx (navigator) + thin route
                      #   files (index.tsx, measurement.tsx, ...) that render a screen
  models/
    types/            # domain types: SensorSample, ElevationSample, Recording
    algorithms/       # EwmaFilter, ComplementaryFilter, ElevationProcessor
    sensors/          # SensorSource interface, InternalSensorSource, PolarSensorSource
    export/           # CsvExporter
    background/       # BackgroundRecording (Polar only; optional, M9)
  viewmodels/         # one per screen: HomeViewModel, MeasurementViewModel, ...
                      #   + ViewModel helpers (ObservableViewModel, ChartWindowBuilder,
                      #   StartErrorText) — no React
  views/theme.ts      # shared SPACING / COLORS / FONT_SIZES (M6; restyled at M8)
  views/
    screens/          # HomeScreen, MeasurementScreen, ...
    components/       # reusable UI: ElevationChart, DeviceListItem, ...
  utils/              # small pure helpers only (no "misc" dumping ground)
__tests__/            # mirrors src/ structure
```

- **Routing** _(Reviewed by: Santiago, 2026-12-02)_: navigation uses **Expo Router**. Every file in `src/app/` becomes a route, so `src/app/` contains only `_layout.tsx` files and thin route files that render a screen component from `src/views/screens/`. There is no separate `navigation/` folder.
- **Folders are created when needed** _(Reviewed by: Santiago, 2026-12-02)_: a folder from this tree is created by the milestone that first puts a file in it; no empty placeholder folders.

---

## 4. Avoiding "god" classes

- A class/file has **one reason to change**. If its description needs "and", split it.
- Soft limits: ~200 lines per file, ~30 lines per function. Exceeding them is a signal to split, not a hard error.
- A ViewModel coordinates; it does not implement algorithms, parse Bluetooth packets, or build CSV strings itself.
- A screen component does not exceed what is needed to render its ViewModel's state.

---

## 5. Naming

The assignment requires that names of classes, methods and fields describe their usage.

| Element | Convention | Example |
|---|---|---|
| Classes, interfaces, types, components | PascalCase, nouns | `ElevationProcessor`, `SensorSource`, `HomeScreen` |
| Methods & functions | camelCase, verbs | `startRecording()`, `computeElevationAngle()` |
| Fields & variables | camelCase, descriptive nouns | `filterFactor`, `previousAngleDegrees` |
| Booleans | `is` / `has` / `can` prefix | `isRecording`, `hasPermission` |
| Constants | UPPER_SNAKE_CASE | `DEFAULT_EWMA_ALPHA` |
| ViewModels | `<Screen>ViewModel` | `MeasurementViewModel` |
| Files | Same name as the main export | `ElevationProcessor.ts` |
| Route files in `src/app/` | lowercase (the file name becomes the route) — the only exception to the rule above _(Reviewed by: Santiago, 2026-12-02)_ | `index.tsx`, `measurement.tsx`, `_layout.tsx` |

- Include units when ambiguous: `angleDegrees`, `timestampMs`, `angularVelocityRadPerSec`.
- No single-letter names except loop indices and the math symbols in formulas (`alpha`), which must match the PDF's notation in a comment.

---

## 6. Documentation

- Every exported class, interface and public method gets a doc comment (TSDoc `/** ... */`) stating **what** it does, its parameters/units and its return value.
- Algorithm classes reference the formula they implement, e.g.
  `// EWMA: y(n) = α·x(n) + (1 − α)·y(n − 1)`
- Comments explain **why**, not what the code literally does.
- Magic numbers (filter factors, sample rates) are named constants with a comment on how they were chosen.

---

## 7. Testing

- **Only essential tests** _(Reviewed by: Santiago, 2026-12-02)_: a test is written only when it checks behaviour that matters — algorithms, the processor, the exporter, ViewModel logic and their edge cases. No trivial or placeholder tests, and no tests of framework or template code.
- **Approved tests only** _(Reviewed by: Santiago, 2026-12-02)_: the AI writes only the tests listed in the component's confirmed spec (SPEC.md Section 4, "Test ideas"); any extra test needs the student's approval in chat first.
- Model layer (algorithms, processor, exporter) is unit tested with Jest.
- ViewModels are tested with mocked `SensorSource` implementations.
- Since development follows vertical-slice milestones, every milestone must also be **manually testable on the iPhone** through the UI.
- **Test platform (Lab B:3):** testing must be done on a **physical device or the official simulator/emulator** (Xcode Simulator / Android Emulator). A **browser preview does not count** — never use `expo start --web` as evidence of a test. This project tests on the physical iPhone.
- Order: the AI runs the **done gate** — Jest (`npm test`), lint (`npx expo lint`) and typecheck (`npx tsc --noEmit`) — and fixes failures → when all three pass, the student tests on the iPhone. Results go in `docs/TEST_REPORT.md`. _(Reviewed by: Santiago, 2026-12-02)_
- Tests sit in `__tests__/` mirroring `src/`, named after the behaviour they check (e.g. `ewmaFilter_withAlphaOne_returnsInput`).

---

## 8. General code rules

- No business logic in `src/app/_layout.tsx` (Expo Router's root layout; the project has no `App.tsx`); it only sets up navigation/providers.
- Sensor subscriptions and Bluetooth connections are always cleaned up (unsubscribe/disconnect) when a recording stops or a screen unmounts.
- Errors from sensors/Bluetooth are surfaced to the ViewModel as state, and the View shows a visible error: an inline panel with what happened and what to do (M6), or a native Alert for Polar connection problems (mandatory, D-03). _(Reviewed by: Santiago, 2026-12-05)_
- Formatting is enforced automatically (Prettier + ESLint defaults: `eslint-config-expo` with `eslint-plugin-prettier`, run by `npx expo lint`); style discussions are settled by the tool, not by hand.
