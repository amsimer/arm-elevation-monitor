# CONTEXT.md — read this first in every session

Course-specific constraints and the current state of the project. Read together with SPEC.md and STYLE.md.

---

## Session start prompt (copy-paste)

> Read CONTEXT.md, SPEC.md and STYLE.md before anything else. Today I want to work on: ______. Ask me your questions one by one with your recommendation, and present your plan before writing any code. Remind me of the end-of-session ritual (SPEC.md Section 9) when we finish.

---

## 1. Course constraints

**Assignment**
- Course HI1033 / CM2001, Lab B:3 — Programming & Sensors (PDF: `Lab-B3-Sensors.pdf` in the project root).
- The PDF describes a duo assignment; this project is done **solo**.
- **Submission** (Lab B:3): **one single document**, submitted **at least one day before the presentation** (the student keeps track of the date):
  - a **reflection report** (~half a page): one thing that surprised the student when building a sensor app with AI assistance, and one thing they would do differently next time (`docs/REFLECTION.md`);
  - **Appendix A — Test report** (`docs/TEST_REPORT.md`), with the **test files attached**;
  - **Appendix B — README.md**;
  - **Appendix C — SPEC.md**;
  - **Appendix D — LLM_PROCESS.md** (`docs/LLM_PROCESS.md`).
- The **code is not submitted separately**; it is reviewed and discussed at the oral exam.
- At the oral exam the app is demonstrated, then questions from the official list are asked (SPEC.md Section 7); the **opening question is always Q30**.
- At the presentation: show Excel plots of exported data — Algorithm 1 and 2, slow (10 s) and quick (1 s) 0°→90°→0° motion, for the internal sensor and the Polar sensor.

**Code requirements (from the old Lab 1.3 PDF — not repeated in Lab B:3; kept as own requirements Q-01…Q-05 in SPEC.md Section 3, the concrete form of H-01)**
- Organized in a set of appropriate classes; descriptive names; structured and documented code.
- MVVM recommended (MVC accepted). "God" classes are considered insufficient.
- One class processes the data; separate classes acquire it from each sensor.
- The algorithm formulas are fixed by the PDF (EWMA and complementary filter — SPEC.md B-03, B-04).

**AI usage (course rules)**
- AI use is allowed. The student must be able to explain any line of code, whoever wrote it.
- All AI-generated code must be verified and tested.
- AI usage is documented in SPEC.md Section 10 and `docs/LLM_PROCESS.md`.
- `docs/REFLECTION.md` is written only by the student.
- All code, comments and docs in English.

---

## 2. Technical constraints

| Topic | Constraint |
|---|---|
| Platform | React Native + Expo SDK 58, TypeScript, Expo Router, npm. `AGENTS.md` (Expo project rules: check the versioned Expo docs, install with `npx expo install`) also applies |
| Development machine | Windows PC (no Mac) |
| Test device | iPhone (physical); free Apple ID, no paid Apple Developer Program |
| Simulator | Not available on Windows; it has no real sensors or Bluetooth anyway → all on-device testing on the iPhone |
| M0–M6 | Run in **Expo Go** (the iPhone's Expo Go supports SDK 58 — confirmed 2026-12-02). Every library used before M7 **must work in Expo Go** |
| M7–M9 (Bluetooth, UI design, background) | Need a development build (Expo Go cannot load the Bluetooth library). Plan: the course document's method first — `eas login` → `eas init` → `eas build -p ios --profile development` → scan QR → `npx expo start --host lan`. If Apple signing fails with the free Apple ID (Expo's docs say device builds need a paid account): fallback to an unsigned build on a GitHub Actions macOS runner + sideload with Sideloadly |
| Free Apple ID limits | Builds expire after 7 days → rebuild/reinstall shortly before the presentation. Installs only on the student's own iPhone |
| Background (iOS) | Internal sensors stop delivering data in the background → background recording (F-03) only for the Polar sensor. F-03 is **optional** (M9, only if time remains after M8) |
| Libraries | Allowed when needed; the AI asks first and each approved library is logged in SPEC.md Section 6. Differs knowingly from the Lab B:3 recommended CONTEXT ("single-file preferred, no external libraries beyond the platform SDK"): H-01 requires distinct layers (multi-file MVVM), and Option A needs Bluetooth, which the Expo SDK does not provide _(Reviewed by: Santiago, 2026-12-02)_ |
| Testing | AI runs the done gate — Jest, `npx expo lint`, `npx tsc --noEmit` — and fixes failures; once all pass, the student tests on the iPhone |
| Test platform (Lab B:3) | Testing must be done on a **physical device or the official simulator/emulator** (Xcode Simulator / Android Emulator). A **browser preview does not count**. This project: the physical iPhone |
| Git | The student does all commits; one milestone per session; the AI suggests a commit message at the end of each session/milestone |

---

## 3. Current state

_Update at the end of every session (end-of-session ritual)._

| | |
|---|---|
| **Last updated** | 2026-12-05 |
| **Current milestone** | M6 — Polish ☑ done (on-device test of every state + teachback passed 2026-12-05; H-01, H-02 (M6 part) and Q-01…Q-04 confirmed by the student; M6 committed). Next: M7 — Bluetooth |
| **Done so far** | Session 1 (2026-12-01): planning documents created from the student's answers (Reviewed by: Santiago, ~1 h 45 min). Session 2 (2026-12-02, Claude Code): all .md files reviewed, contradictions resolved through 12 questions (SPEC.md Section 6, 2026-12-02 rows), docs updated. M0: template demo removed (blank Stack + "Arm Elevation Monitor" screen), Jest (jest-expo, `--passWithNoTests`), ESLint + Prettier set up; Jest, lint, tsc and expo-doctor all pass. Lab instructions updated to **Lab B:3** (2026-12-02): all .md files updated; decisions in SPEC.md Section 6 (2026-12-02 rows from "Lab instructions updated to Lab B:3" on). Session 3 (2026-12-03, M1): OQ-01 (upper arm, y up) and OQ-02 (50 Hz) answered; `expo-sensors` added; SensorSource, InternalSensorSource, ElevationProcessor (raw angle), ObservableViewModel + `useViewModelState`, Home/Measurement ViewModels and screens; 17 tests + 3 mutation tests; B-01, B-02 ticked. Session 4 (2026-12-04, M2): OQ-03 answered (α = 0.1, chosen on the iPhone after 0.2 and 0.3; fixed constant, confirmed with plots at M4/M6); `EwmaFilter` added, processor owns/resets it, ViewModel state `latestElevation`; 9 new tests (36 Jest cases), 3 mutation tests (P8 strengthened after one survived). Session 5 (2026-12-04, M3): OQ-04 answered (α = 0.02, fixed, tuned like OQ-03); projected gyro elevation rate, accelerometer-driven pairing, Δt from timestamps with reseed on Δt ≤ 0 or > 0.5 s, seed from the first acceleration angle; `ComplementaryFilter` added, gyroscope in `InternalSensorSource`; 10 new tests (59 Jest cases), 6 mutation tests (all killed); an on-device "lag" was diagnosed with temporary logs (code correct, logs removed). Session 6 (2026-12-05, M4): OQ-05 answered (one file, `time_s,raw_deg,algorithm1_ewma_deg,algorithm2_complementary_deg`, time from the first sample, standard `,`/`.`, `elevation_<sensor>_<date>_<time>.csv`); export button only after Stop with data; `expo-file-system` + `expo-sharing` added; `sensorName` on `SensorSource`; `Recording` + `CsvExporter` added; 5 new tests (64 Jest cases), 5 mutation tests (all killed); slow/quick Excel plots made, α values kept. M4 committed by the student. Plan changed afterwards: new **M8 — UI exploration + final design** (20 designs one at a time with the student's feedback, then the final combined interface; one long session; OQ-13 asked first), M6 narrowed to H-02's structure, background recording moved to **M9** (optional). Session 7 (2026-12-05, M5): OQ-06 answered (`react-native-svg` + own `ElevationChart`, no chart library); raw + Algorithm 1 + 2, 10 s live window refreshed at ~10 Hz (+ `memo`), whole recording fitted after Stop (min/max per pixel), graph above the numbers, fixed 0–180° axis; `chartWindow` state in `MeasurementViewModel`, pure `buildLinePath` in `src/utils/`; measurement screen re-laid out after the iPhone test (SafeAreaView, status above the graph, buttons at the bottom); 7 new tests (71 Jest cases), 7 mutation tests (all killed). Session 8 (2026-12-05, M6): OQ-07 answered (H-02 structure + H-01 review + expo-doctor updates; no shake check, pruning or α re-tuning); `npx expo install --fix` (expo-doctor 20/20); code review R1–R10 all fixed (`ChartWindowBuilder`, `StartErrorText`, start guard in `InternalSensorSource`, shared `ActionButton`/`StatePanel`/`AngleReading`/`theme.ts`); status `noData`, `startError`; designed loading/error/empty states with Try again / Check again / Measure again, Home without header; every state checked on the iPhone (6 temporary forced-failure runs, removed); 3 new tests (76 Jest cases), 5 mutation tests (all killed). |
| **Next step** | Next session: M7 — Bluetooth (OQ-08, OQ-09 asked first; may be split into M7a/b/c) |
| **Open questions due soon** | OQ-08 (how to talk to the Polar sensor) and OQ-09 (Polar sample rate) before M7 |
| **Known issues / blockers** | Free-Apple-ID EAS build is unverified (conflicts with Expo docs) — only matters at M7. Algorithm 2 went negative after violent shaking during the M3 α = 0.001 diagnostic; at α = 0.02 it is corrected within ~3 s — **not checked at M6** (student's choice: "the M4 plots already showed Algorithm 2 recovers fine"; those runs had no shaking), can still be checked with an exported shake run before the presentation. Unused template libraries (expo-symbols, expo-image, expo-glass-effect, @expo/ui, expo-web-browser, react-native-web/react-dom, …) kept until after M8 (OQ-07). Permission-denied / unavailable / export-failure states cannot occur on the iPhone (iOS) — covered by Jest + the M6 forced-failure runs |
| **Last changes made by the student (not by AI)** | Created the Expo project with create-expo-app, SDK 58 template (commit `96267de`, 2026-12-01). Added the new lab PDF `Lab-B3-Sensors.pdf` to the project root (2026-12-02) |
