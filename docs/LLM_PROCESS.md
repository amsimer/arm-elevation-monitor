# LLM_PROCESS.md — AI/LLM usage log

**Appendix D of the Lab B:3 submission.** For each working session: the task given to the AI, what it produced, what was kept or changed, and where the AI helped or fell short.

Running log of AI/LLM interactions throughout the lab. The AI may draft entries; **the student reviews, edits and confirms them.**
This log is the main evidence that the AI's output was engaged with rather than simply accepted.

---

## 1. Tools used

| Tool | Used for |
|---|---|
| Claude (Opus 5.5, claude.ai) | Planning: creating the project documentation files from the lab instructions and the student's decisions |
| Claude Code (Opus 5.5, VS Code extension) | From Session 2: reviewing the docs, asking questions, updating the .md files, running setup commands and writing code in the repository |

---

## 2. Who-wrote-what

| Component / file | Who wrote | Note |
|---|---|---|
| SPEC.md, STYLE.md, CONTEXT.md, README.md | AI | Generated from the Lab 1.3 PDF and the course reference template after the student answered the AI's questions one by one |
| docs/LLM_PROCESS.md, docs/TEST_REPORT.md | AI (template) | Empty templates; entries are drafted by AI and confirmed by the student |
| docs/REFLECTION.md | AI (template only) | Headings only; content is written by the student only |
| src/app/index.tsx, src/app/_layout.tsx | Expo template (reset script) | Blank Stack layout + home route; AI changed the placeholder text only (Session 2) |
| eslint.config.js | Expo CLI + AI | Created by `npx expo lint`; AI added the Prettier plugin per Expo's docs (Session 2) |
| package.json / tsconfig.json (Jest config, test script, `types: ["jest"]`) | AI | Session 2, following the Expo SDK 58 unit-testing docs. Session 3: `--passWithNoTests` removed, `moduleNameMapper` for `@/` added |
| src/models/types/*, src/models/sensors/* (SensorSource, SensorError, InternalSensorSource), src/models/algorithms/ElevationProcessor.ts | AI | Session 3 (M1), from specs the student confirmed; explained in the end-of-session explanation; teachback passed (formula, interface/injection) |
| src/viewmodels/* (ObservableViewModel, HomeViewModel, MeasurementViewModel), src/views/hooks/useViewModelState.ts | AI | Session 3 (M1); teachback passed (race guard `startToken`, constructor injection) |
| src/views/screens/HomeScreen.tsx, MeasurementScreen.tsx, src/app/index.tsx, measurement.tsx, _layout.tsx | AI | Session 3 (M1); simple layout, full UI design planned for M6 (H-02) |
| __tests__/** (17 tests: I1–I4, P1–P6, O1, H1–H2, M1–M4) | AI | Session 3; exactly the test ideas the student confirmed in the specs |
| src/models/algorithms/EwmaFilter.ts; M2 changes to ElevationProcessor, ElevationSample, MeasurementViewModel, MeasurementScreen | AI (α value chosen by the student) | Session 4 (M2), from specs the student confirmed; α = 0.1 picked by the student on the iPhone after 0.2/0.3; teachback passed (seeding, invalid samples before the filter, reset on start, lag trade-off) |
| __tests__/** (M2: E1–E5, P7–P9, M5; M1/M2 updated; P8 strengthened) | AI | Session 4; the confirmed test ideas; the P8 change was approved by the student after a mutation test |
| src/models/algorithms/ComplementaryFilter.ts; M3 changes to ElevationProcessor (`computeElevationRateDegPerSec`), InternalSensorSource (gyroscope + pairing), SensorSample, ElevationSample, MeasurementViewModel (comment), MeasurementScreen (side by side) | AI (α and all design choices decided by the student) | Session 5 (M3), from specs the student confirmed; teachback passed (α trade-off, reseed on gaps, projected rate, pairing, P9 timestamps) |
| __tests__/** (M3: C1–C6, P10–P12, I5; I1–I4, P5, P9, M1 updated) | AI | Session 5; exactly the confirmed test ideas |
| src/models/types/Recording.ts, src/models/export/CsvExporter.ts; M4 changes to SensorSource (`sensorName`), InternalSensorSource, MeasurementViewModel (recording + export), MeasurementScreen (Export CSV button) | AI (CSV layout, button and library choices decided by the student) | Session 6 (M4), from specs the student confirmed; teachback passed (new Recording on start, `time_s` from the first sample, export guards in two layers, injected fake exporter and M8) |
| __tests__/** (M4: X1, X2, M6–M8; ViewModel test fakes get `sensorName` + fake exporter) | AI | Session 6; exactly the confirmed test ideas |
| package.json / app.json (`expo-file-system`, `expo-sharing`, `expo-sharing` config plugin) | `npx expo install` (run by the AI, libraries approved by the student) | Session 6 |
| src/utils/buildLinePath.ts, src/views/components/ElevationChart.tsx; M5 changes to MeasurementViewModel (`chartWindow`) and MeasurementScreen (graph + layout) | AI (chart approach, lines, window, refresh, after-Stop view, placement and axis decided by the student) | Session 7 (M5), from specs the student confirmed; layout changed twice after the student's on-device feedback; teachback passed (throttle + `memo`, full graph after Stop, time vs pixel decisions in different layers, sensor-rate independence) |
| __tests__/** (M5: G1–G4, M9–M11; fake source gets an optional timestamp) | AI | Session 7; exactly the confirmed test ideas |
| package.json (`react-native-svg`) | `npx expo install` (run by the AI, library approved by the student) | Session 7 |
| src/viewmodels/ChartWindowBuilder.ts, StartErrorText.ts; src/views/theme.ts, components/ActionButton.tsx, StatePanel.tsx, AngleReading.tsx; M6 changes to InternalSensorSource (start guard), MeasurementViewModel (`noData`, `startError`), HomeViewModel (docs), both screens, `_layout.tsx`, ElevationChart, filter comments | AI (scope, which findings to fix, every state's design and the tests decided by the student) | Session 8 (M6), from the code review and specs the student confirmed; every state checked on the iPhone; teachback passed (start guard/`stopCount`, error text from `kind`, refactor safety net M9–M11, `noData` + `Record` exhaustiveness) |
| __tests__/** (M6: I6, I7, M12; M3, M4, M7 changed) | AI | Session 8; exactly the confirmed test ideas |
| package.json / package-lock.json (patch updates) | `npx expo install --fix` (run by the AI, approved by the student) | Session 8 |

---

## 3. Work log

One line per session.

| Date | Context files loaded | What was done | Approx. time | Reviewed |
|---|---|---|---|---|
| 2026-12-01 | None yet (files created in this session). Input: Lab 1.3 PDF, Lab B:2 Weather PDF (reference template), ExpoApp PDF (course build instructions) | Created all planning .md files after answering the AI's questions | ~1 h 45 min | ☑ Reviewed by: Santiago |
| 2026-12-02 | CONTEXT, SPEC, STYLE, README, AGENTS, docs/LLM_PROCESS, docs/TEST_REPORT, docs/REFLECTION | Doc review: contradictions listed, 12 questions answered, docs updated; M0 setup (template stripped, Jest, ESLint, Prettier; gate passing) | ~30 min | ☑ Reviewed by: Santiago |
| 2026-12-02 (continued) | Lab-B3-Sensors.pdf + all .md files | Docs updated to Lab B:3; decisions a–d, 9 further contradictions and OQ-11/OQ-12 answered one by one | ~30 min | ☑ Reviewed by: Santiago |
| 2026-12-03 | CONTEXT, SPEC, STYLE, AGENTS, README, Lab-B3-Sensors.pdf, Expo SDK 58 sensor docs | M1 Skateboard: OQ-01/OQ-02 answered, specs + tests confirmed, plan approved, code + 17 tests written, done gate + mutation tests, iPhone test passed, teachback passed | ~45 min | ☑ Reviewed by: Santiago |
| 2026-12-04 | CONTEXT, SPEC, STYLE, AGENTS, README, Lab-B3-Sensors.pdf (Algorithm 1 section) | M2 Algorithm 1: OQ-03 answered, specs + 9 tests confirmed, plan approved, code + tests, done gate, 3 mutation tests (P8 strengthened), α tuned on the iPhone (0.2 → 0.3 → 0.1), teachback passed | ~1 h | ☑ Reviewed by: Santiago |
| 2026-12-04 | CONTEXT, SPEC, STYLE, AGENTS, README, Lab-B3-Sensors.pdf (Algorithm 2 section), Expo SDK 58 Gyroscope docs + installed `expo-sensors` iOS source | M3 Algorithm 2: OQ-04 + 3 design questions answered, specs + 10 tests confirmed, plan approved, code + tests, done gate, 6 mutation tests (all killed), on-device "lag" diagnosed with 3 rounds of temporary logs (code correct), teachback passed (5 questions) | ~1 h | ☑ Reviewed by: Santiago |
| 2026-12-05 | CONTEXT, SPEC, STYLE, AGENTS, README, Expo SDK 58 FileSystem + Sharing docs, React Native Share docs, installed `expo-file-system`/`expo-sharing` type definitions | M4 Recording + CSV export: OQ-05 (4 parts) + 3 design questions answered, specs + 5 tests confirmed, plan approved, 2 libraries installed, code + tests, done gate, 5 mutation tests (all killed), CSV exported on the iPhone and plotted in Excel (α kept), teachback passed (4 questions) | ~45 min | ☑ Reviewed by: Santiago |
| 2026-12-05 | CONTEXT, SPEC, STYLE, AGENTS, Expo SDK 58 svg + skia docs, docs llms.txt, installed `expo/bundledNativeModules.json`, expo-router native-stack source (header transparency) | M5 Live graph: OQ-06 + 5 design questions answered, specs + 7 tests confirmed, plan approved, 1 library installed, code + tests, done gate, iPhone test with 2 layout fixes, teachback passed (4 questions), 7 mutation tests (all killed) | ~1 h | ☑ Reviewed by: Santiago |
| 2026-12-05 | CONTEXT, SPEC, STYLE, AGENTS, README, all `src/` files and tests (code review), Expo SDK 58 safe-area-context + Stack + Expo CLI docs, installed `expo-sensors` (iOS permission) | M6 Polish: OQ-07 + 5 design questions answered, code review (10 findings, all fixed), specs + 3 new tests confirmed, plan approved, `expo install --fix`, code + tests, done gate, iPhone test of every state (6 forced-failure runs), teachback passed (4 questions), 5 mutation tests (all killed) | ~1 h 30 min | ☑ Reviewed by: Santiago |

---

## 4. Session details

Copy this block for each working session.

### Session 1 — 2026-12-01 — Planning documents
- **Task given to the AI:** Create SPEC.md, README.md, LLM_PROCESS.md, STYLE.md (MVVM architecture, following the Lab 1.3 PDF) and CONTEXT.md (course constraints + current project state). Do not assume anything; ask about anything unclear. Plan the work as vertical-slice milestones (skateboard → car image): simplest working app first, every milestone using all layers, so each step can be tested on the phone and not only with Jest. Bluetooth as a late milestone.
- **What it produced:** SPEC.md, STYLE.md, CONTEXT.md, README.md, docs/LLM_PROCESS.md, docs/TEST_REPORT.md, docs/REFLECTION.md.
- **My answers to the AI's questions (decisions used to create the files):**
  1. Grade target: 2 points (higher level).
  2. Extra features: live graph + background recording.
  3. Background recording: Polar sensor only (iPhone internal sensors stop in the background).
  4. Bluetooth sensor: Polar Verity Sense.
  5. Team: working solo (Windows PC + iPhone).
  6. Milestones before Bluetooth (M0–M6) run in Expo Go.
  7. External libraries: allowed as needed, each one approved by me and logged in SPEC.md.
  8. Presentation date: I keep track of it myself.
  9. File names: uppercase (SPEC.md, STYLE.md, CONTEXT.md, README.md, LLM_PROCESS.md).
  10. Location: LLM_PROCESS.md in docs/, the rest in the project root.
  11. Extra files: also create TEST_REPORT.md and REFLECTION.md templates in docs/.
  12. README: write the planned architecture now, marked as planned, update as it is built.
  13. AI rules: everything in English; AI runs Jest and fixes failures itself, then I test on the iPhone; AI drafts requirement ticks and log entries, I confirm; AI never writes REFLECTION.md.
  14. Oral exam map: adapt the weather-lab question topics to this app.
  15. Milestone order: setup → raw angle → Algorithm 1 → Algorithm 2 (each algorithm its own milestone) → recording + CSV → live graph → polish → Bluetooth → background recording.
  16. Component specs: purpose + requirement IDs now; details proposed by the AI and confirmed by me before each milestone.
  17. Technical details (strapping/axis, sample rate, CSV layout, α values): decided at the milestone that needs them.
  18. Bluetooth build: try the course document's EAS method with a free Apple ID first; fall back to GitHub Actions + Sideloadly if Apple signing fails.
- **What I kept or changed (and why):** The first version of the files was rejected because the AI filled in defaults for questions I had not answered. I asked it to ask me one question at a time with a recommendation, then regenerate the files from my answers only.
- **Observations — where the AI helped or fell short:** Helped: turned the lab PDF into requirement IDs and a milestone plan; pointed out that the course build document conflicts with Expo's documentation (EAS device builds need a paid Apple account), which led to a fallback plan. Fell short: assumed answers despite being told not to.
- **Reviewed by:** Santiago (2026-12-01)

### Session 2 — 2026-12-02 — Doc review + M0 setup (Claude Code)
- **Task given to the AI:** Read every .md file; summarise the project, current state and M0; list contradictions between and within files; list what is unclear; assume nothing; ask one question at a time with a recommendation and alternatives; update the .md files after each answer; no code or installs until all questions are answered and the M0 plan is approved.
- **What it produced:** A list of 10 contradictions (e.g. CONTEXT said M0 "not started" although the Expo project already existed; STYLE's `src/navigation` + `App.tsx` vs Expo Router in AGENTS.md; ViewModels as classes vs hooks; PascalCase files vs lowercase routes; Jest-only vs Jest + lint + typecheck), 12 questions, an M0 plan, the doc updates, and the M0 setup.
- **My answers to the AI's questions:**
  1. SETUP.md is my personal file — ignore it.
  2. Keep Expo Router; `src/app/` holds thin routes that render `src/views/screens/`.
  3. ViewModels are plain TS classes + one small hook.
  4. PascalCase file names, lowercase only for route files.
  5. Strip the template demo with the reset script (delete mode).
  6. Keep all template libraries for now; log them; revisit at M6.
  7. Approved dev tools: jest-expo, jest, @types/jest, eslint, eslint-config-expo, prettier, eslint-config-prettier, eslint-plugin-prettier (no RNTL yet).
  8. Done gate = Jest + lint + typecheck.
  9. No tests in M0 — `jest --passWithNoTests` (I chose this over the AI's recommended smoke test).
  10. Create folders only when needed (I chose this over the AI's recommended `.gitkeep` folders).
  11. Expo Go on my iPhone supports SDK 58.
  12. I do all commits myself (I chose this over the AI committing on approval).
- **What the AI ran (factual):** template reset script; `npx expo install jest-expo jest @types/jest` (it put them in `dependencies`, so the AI moved them to `devDependencies` with the same versions); `npx expo lint` (installed eslint + eslint-config-expo, created eslint.config.js); `npx expo install prettier eslint-config-prettier eslint-plugin-prettier`. Gate: `npm test` exit 0 (no tests), `npx expo lint` exit 0, `npx tsc --noEmit` exit 0, `npx expo-doctor` 20/20.
- **What I kept or changed (and why):** Kept the AI's recommendation for questions 2–8 and 11. Changed:
  1. SETUP.md — the AI recommended rewriting it for this lab; I said it is my personal file and to ignore it. Why: it is my own setup notes, not part of the lab. (Reviewed by: Santiago)
  2. M0 tests — the AI recommended one setup smoke test; I chose `jest --passWithNoTests`. Why: only essential tests should be included, not tests for the sake of having tests. (Reviewed by: Santiago)
  3. Folders — the AI recommended creating all STYLE.md folders in M0 with `.gitkeep`; I chose to create them only when needed. Why: empty folders add clutter; create them when they are actually needed. (Reviewed by: Santiago)
  4. Git — the AI recommended that it commits after my approval; I chose to do all commits myself. Why: so I can make sure myself that I commit after each finished session. (Reviewed by: Santiago)
  5. Commit timing — the AI pointed out that "commit per milestone" (SPEC) and my reason "commit per session" did not match and recommended committing every session; I decided to work on one milestone per session so both are the same.
  6. LLM_PROCESS entry — the AI asked me to write what I kept or changed; I told it to fill in the changes factually and ask me only for the reasons, one by one.
  7. End-of-session ritual — I added two steps for every session from M1 on: the AI explains what it did (files, functions, layers, purpose) and asks me teachback questions, guiding me with hints until I answer correctly.
- **Observations — where the AI helped or fell short:**
  1. The AI listed 10 contradictions between/within the .md files and the repo (e.g. CONTEXT said M0 "not started" although the Expo project already existed). My view: not important — I always create the project myself, so I already knew it existed. (Reviewed by: Santiago)
  2. The AI read the current Expo SDK 58 docs before proposing the Jest/ESLint/Prettier packages. My view: helpful — it avoided outdated package versions. (Reviewed by: Santiago)
  3. The AI pointed out that "commit per milestone" (SPEC) and my reason "commit per session" did not match. My view: helpful — it caught a mismatch I hadn't noticed. (Reviewed by: Santiago)
  4. The AI's install command (`npx expo install ... -- --dev`) put the Jest packages in `dependencies` instead of `devDependencies` (the `--dev` flag was not passed through; `-- --save-dev` worked later for Prettier). The AI noticed it in the output and moved them (same versions). My view: helpful — it fixed the mistake without me noticing. (Reviewed by: Santiago)
  5. Plan mode blocked file edits, so the .md files were updated only after the plan was approved, not after each answer as I had asked. My view: not relevant. (Reviewed by: Santiago)
  6. The AI asked me to write "what I kept or changed" myself instead of filling in the facts; I corrected this. My view: a shortcoming — I had already said to answer factually. (Reviewed by: Santiago)
- **Reviewed by:** Santiago (2026-12-02)

### Session 2 (continued) — 2026-12-02 — Lab B:3 update (Claude Code)
- **Task given to the AI:** The teacher updated the lab instructions to "Lab B:3 — Programming & Sensors". Read the new PDF, re-read all .md files and update them: apply a list of factual changes without asking (lab name, single-document submission with appendices A–D, reflection questions, device-only testing, new higher-level criteria + Option A, architecture section in SPEC, official oral exam questions, decision log, current state); ask decisions a–d one at a time with a recommendation; point out any other contradictions; no code changes.
- **What it produced:** All factual changes applied to SPEC, CONTEXT, STYLE, README, TEST_REPORT and LLM_PROCESS (SPEC Section 2a Architecture; official 30 oral questions with Q30 as opener; H rewritten to H-01 structured code, H-02 designed UI, H-03 depth, H-04 Option A, H-05 both sensors). A list of 9 further contradictions in the PDF (REFLECTION edit rule, reflection length, single-file / no-libraries recommendation, code tiers + hint ladder, test approval, update log in SPEC, course code, old code rules, pairs) and 2 open questions on oral exam wording (OQ-11 "API", OQ-12 "caching"). Fixed a broken table in STYLE.md §1 that the AI had introduced earlier in the session. Left "Lab 1.3 PDF" in the Session 1 log entries because that session used the old PDF.
- **My answers (decisions):**
  1. (a) Background recording (F-03, M8): optional last milestone.
  2. (b) Keep D-01…D-03 as own requirements; fold D-04 into Option A (H-04).
  3. (c) Keep the B/F/H/D/Q ID scheme.
  4. (d) Keep AI drafting of LLM_PROCESS, ticks and test results (I chose this over the AI's recommendation to follow the PDF) — reason: it saves me time and I review everything anyway.
  5. REFLECTION.md: the AI may add headings, never content (I chose this over the AI's recommendation that I add the headings myself).
  6. Reflection structure: leave the template as is; I edit it myself; the AI only reminds me of the running notes.
  7. Keep multi-file MVVM and approved libraries.
  8. Keep the current working method and add the teachback rule (a piece is not done until I pass its teachback).
  9. Tests: only those listed in a confirmed component spec; extra tests need my approval.
  10. Add a Session update log as SPEC.md Section 12.
  11. Course code stays CM2001.
  12. Keep Q-01…Q-05 as own requirements.
  13. OQ-11: "API" = both sensor sources behind `SensorSource`; OQ-12: no persistent cache by design.
- **What I kept or changed (and why):** Kept the AI's recommendation for a, b, c, 3, 4, 5, 6, 8 and both open questions. Changed:
  1. (d) — kept AI drafting instead of following the PDF. Why: it saves me time and I review everything anyway. (Reviewed by: Santiago)
  2. REFLECTION.md headings — let the AI add them instead of adding them myself. Why: it's faster than doing it myself. (Reviewed by: Santiago)
  3. Reflection structure — the AI proposed marking the older headings optional; I told it not to change the reflection and only remind me of the notes. Why: the reflection is not relevant for the AI's work. (Reviewed by: Santiago)
- **Observations — where the AI helped or fell short:**
  1. The PDF was not at the path I gave (`docs/reference/`); the AI found a file with the same name in my Downloads folder but asked instead of assuming it was the right one. My view: helpful — it avoided using the wrong file. (Reviewed by: Santiago)
  2. The AI found 9 further contradictions in the new PDF that were not in my list (e.g. the PDF's "single-file, no external libraries" recommendation, the code-tier/hint-ladder recommendation, the missing update log in SPEC). My view: helpful — it caught things I hadn't listed. (Reviewed by: Santiago)
  3. The AI held back the higher-level rewrite until decisions a–c were made, and did not edit REFLECTION.md until I decided, because of the "AI never edits it" rule. My view: helpful — it avoided acting before my decisions. (Reviewed by: Santiago)
  4. The AI found and fixed a broken table in STYLE.md that it had introduced itself earlier in the session. My view: helpful — it fixed its own mistake. (Reviewed by: Santiago)
  5. The AI did not add notes for "API" and "caching" in the oral exam map and asked me instead, because their meaning for this app was ambiguous. My view: helpful — it avoided guessing what the questions meant. (Reviewed by: Santiago)
- **Reviewed by:** Santiago (2026-12-02)

### Session 3 — 2026-12-03 — M1 Skateboard (Claude Code)
- **Task given to the AI:** Read CONTEXT, SPEC, STYLE and AGENTS; work on M1. Before code: ask OQ-01 and OQ-02 one at a time with a recommendation and alternatives; propose the component specs (inputs/outputs, edge cases, test ideas) and wait for confirmation, writing only confirmed tests; present the plan and wait for approval. Check the Expo SDK 58 docs before any Expo API; ask before adding a library; run the done gate before the iPhone test; fill in facts, ask only for reasons/opinions; end with the ritual including the explanation and teachback.
- **What it produced:** Answers to OQ-01/OQ-02 (asked one at a time); specs for SensorSource, InternalSensorSource, ElevationProcessor, ObservableViewModel + hook, Home/Measurement ViewModels and screens with 17 test ideas; the M1 plan; the code (types, sensor source, processor, 3 ViewModels, hook, 2 screens, routes) and the 17 tests; done gate (Jest 5 suites / 24 cases, lint 0, tsc 0); 3 mutation tests; SPEC/README updates; the end-of-session explanation and a 3-question teachback.
- **My answers (decisions):**
  1. OQ-01: outer upper arm, portrait, top toward the shoulder.
  2. OQ-02: 50 Hz.
  3. Specs confirmed, including the wiring change (processor takes `SensorSample`, the ViewModel connects the source); all 17 tests approved.
  4. Library `expo-sensors` approved.
  5. Plan approved.
- **What I kept or changed (and why):** Kept the AI's recommendation in every decision (OQ-01, OQ-02, `expo-sensors`, wiring, all tests). Reasons recorded as the AI stated them, which I accepted. (Reviewed by: Santiago)
- **What the AI ran (factual):** `npx expo install expo-sensors` (~58.0.5); `npx expo lint --fix` (one Prettier formatting fix); started `npx expo start` briefly to regenerate the typed routes in `.expo/types` (tsc did not know the new `/measurement` route); `npm test`, `npx expo lint`, `npx tsc --noEmit` — all pass.
- **Observations — where the AI helped or fell short:**
  1. Before coding, the AI read the SDK 58 docs and the installed `expo-sensors` type definitions; it found that timestamps are in seconds (converted to ms), the interval is in ms, and `removeAllListeners` is deprecated (uses `subscription.remove()`). My view: helpful. (Reviewed by: Santiago)
  2. In the teachback the AI gave hints instead of answers when my answer was incomplete (the −y sign, what happens without the race guard). My view: helpful. (Reviewed by: Santiago)
  3. The AI found the edge case `Math.atan2(0, −0) = π` (an empty reading would show 180°) and covered it with the invalid-sample guard (test P5, mutation test 3).
- **Reviewed by:** Santiago (2026-12-03)

### Session 4 — 2026-12-04 — M2 Algorithm 1 (Claude Code)
- **Task given to the AI:** Read CONTEXT, SPEC, STYLE and AGENTS; work on M2 (Algorithm 1). Before code: ask OQ-03 (EWMA α and how to tune it) with a recommendation and alternatives; propose the specs for EwmaFilter and the M2 changes to ElevationProcessor, ElevationSample, MeasurementViewModel and MeasurementScreen, saying which existing tests change, and wait for confirmation; present the plan and wait for approval. Check the Expo SDK 58 docs before any Expo API; ask before adding a library; run the done gate; fill in facts, ask only for reasons/opinions; end with the ritual, explanation, teachback and mutation tests.
- **What it produced:** OQ-03 asked in two parts (α value, tuning method); specs with 9 new test ideas and the 2 changed tests; the M2 plan; `EwmaFilter` + the processor/type/ViewModel/screen changes; the tests; done gate (6 suites / 36 cases, lint 0, tsc 0); 3 mutation tests; the end-of-session explanation and a 4-question teachback; doc updates. No new library and no new Expo API (pure TypeScript + existing React Native components).
- **My answers (decisions):**
  1. OQ-03 α: AI's recommendation 0.2 accepted at first; after the iPhone test I asked to try 0.3, then 0.1, and **chose 0.1**.
  2. OQ-03 tuning: fixed constant, checked on the iPhone, confirmed with the Excel plots at M4/M6.
  3. Specs and all 9 tests confirmed (incl. `latestElevation` state and seeding the filter with the first input).
  4. Plan approved.
  5. Approved changing test P8 after the mutation test showed it was too weak.
- **What I kept or changed (and why):** Kept the AI's recommendation for the tuning method, the specs and the P8 fix. Changed α from the recommended 0.2 to 0.1. Why: "it's easy to see the change in angle, it isn't as flickery." (Reviewed by: Santiago)
- **What the AI ran (factual):** `npm test`, `npx expo lint`, `npx tsc --noEmit` (after the code, after the P8 change and after each α change); 3 mutation tests with backups in the session's temp folder, all reverted and deleted afterwards.
- **Observations — where the AI helped or fell short:**
  1. The AI wrote P8 (invalid sample does not update the filter) so that it could not detect the bug it was meant to catch: it started at 0°, and a leaked invalid value is also 0. The AI's own mutation test exposed it, and it asked before changing the confirmed test. My view: helpful. (Reviewed by: Santiago)
  2. The AI checked the PDF's wording before coding and filtered the computed angle ("the raw data (the angle computed)") rather than x/y/z. My view: helpful. (Reviewed by: Santiago)
  3. In the teachback, when I did not understand why the old P8 missed the bug, the AI explained it step by step with tables of numbers I filled in myself. My view: helpful. (Reviewed by: Santiago)
- **Reviewed by:** Santiago (2026-12-04)

### Session 5 — 2026-12-04 — M3 Algorithm 2 (Claude Code)
- **Task given to the AI:** Read CONTEXT, SPEC, STYLE and AGENTS; work on M3 (Algorithm 2). Before code: ask OQ-04 (complementary filter α and how to tune it) and any other design decisions (gyro axis, timestamp integration, filter start) one at a time with a recommendation; propose the specs for ComplementaryFilter and the M3 changes to SensorSample, InternalSensorSource, ElevationProcessor, ElevationSample, MeasurementViewModel and MeasurementScreen, saying which existing tests change, and wait for confirmation; present the plan and wait for approval. Check the Expo SDK 58 docs (Gyroscope, combining it with the Accelerometer); ask before adding a library; run the done gate; fill in facts, ask only for reasons/opinions; end with the ritual, explanation, teachback and mutation tests.
- **What it produced:** Facts checked first (lab PDF: α weights the acceleration; SDK 58 Gyroscope: rad/s, timestamp in s; the installed iOS module passes CoreMotion values unchanged, same clock and axes as the accelerometer; Gyroscope is in Expo Go, so no new library). 5 questions asked one at a time; specs with 10 new tests and 7 changed ones; the M3 plan; `ComplementaryFilter` + the processor/sensor/type/screen changes; the tests; done gate (7 suites / 59 cases, lint 0 after a Prettier fix, tsc 0); 6 mutation tests, all killed; 3 rounds of temporary on-device logs; the end-of-session explanation and a 5-question teachback; doc updates.
- **My answers (decisions):**
  1. OQ-04 α = 0.02 (AI recommendation).
  2. OQ-04 tuning: fixed constant, same method as OQ-03.
  3. Gyro axis: projected elevation rate (independent of the screen direction and the arm).
  4. Pairing: accelerometer-driven (latest gyro reading attached).
  5. Δt: from the timestamps; reseed when Δt ≤ 0 or > 0.5 s.
  6. Filter start: seed from the first acceleration angle.
  7. Specs and all tests confirmed; plan approved.
  8. After seeing Algorithm 2 lag on the iPhone: chose the AI's quick diagnostic (temporary logs) over ticking B-04 as is or logging it as a known issue.
- **What I kept or changed (and why):** Kept the AI's recommendation in every decision. Reasons recorded as the AI stated them, which I accepted.
- **What the AI ran (factual):** `npm test`, `npx expo lint` (`--fix` for 2 Prettier line wraps), `npx tsc --noEmit`; a mutation script in the session's temp folder that changed one line at a time, ran the matching test file and restored the source; temporary diagnostic changes (α = 0.001, `console.log` in `InternalSensorSource` and `MeasurementViewModel`), all removed and the done gate re-run.
- **Observations — where the AI helped or fell short:**
  1. When I reported that Algorithm 2 was slower than Algorithm 1, the AI did not tick B-04 as I had asked; it said the observation contradicted the design and proposed a diagnostic. Its first guess (the gyro term adds almost nothing) was wrong: the logs showed the gyro rate and its integral were correct, and the ViewModel log showed Algorithm 2 leading Algorithm 1 by 15–20° mid-motion. The lag I saw was the slow creep while holding the arm. My view: helpful. (Reviewed by: Santiago)
  2. The design question on the gyro axis was confirmed on the device: the pure-gyro integral with the projected rate matched the raw angle within ~2°, while a single-axis ω_x integral ended ~10° off. My view: helpful. (Reviewed by: Santiago)
  3. In the teachback the AI first named fields and functions without saying where they were or which layer they belong to, gave wrong line numbers for P9, and pasted code without explaining it; I corrected it several times until it used a short "if this goes in, this comes out" format with the code location and its role in the app (now a saved preference). My view: a shortcoming at first, then fixed. (Reviewed by: Santiago)
- **Reviewed by:** Santiago (2026-12-04)

### Session 6 — 2026-12-05 — M4 Recording + CSV export (Claude Code)
- **Task given to the AI:** Read CONTEXT, SPEC, STYLE and AGENTS; work on M4 (B-05, B-06, B-07). Before code: ask OQ-05 (CSV layout, column names, timestamp format, file name) and any other design decisions one at a time with a recommendation; propose the specs for Recording and CsvExporter and the M4 changes to MeasurementViewModel and MeasurementScreen, saying which existing tests change, and wait for confirmation; present the plan and wait for approval. Check the Expo SDK 58 docs for writing a file and opening the share sheet (is expo-sharing needed, does it work in Expo Go); ask before adding a library; run the done gate; fill in facts, ask only for reasons/opinions; explain in the "where it is, what goes in, what comes out, why it matters" format; end with the ritual, explanation, teachback and mutation tests.
- **What it produced:** Facts checked first (SDK 58: `File` + `Paths.cache` in `expo-file-system`, already in `node_modules` but not a direct dependency; `expo-sharing` `shareAsync(uri, { mimeType, UTI })`; both in Expo Go; React Native `Share` does not document local files). 7 questions asked one at a time; specs with 7 test ideas (5 confirmed); the M4 plan; `Recording`, `CsvExporter` and the SensorSource/ViewModel/screen changes; the tests; done gate (8 suites / 64 cases, lint 0, tsc 0); 5 mutation tests, all killed; README/SPEC updates; the end-of-session explanation and a 4-question teachback.
- **My answers (decisions):**
  1. OQ-05 layout: one file with 4 columns (time, raw, Algorithm 1, Algorithm 2).
  2. OQ-05 time: seconds from the first sample.
  3. OQ-05 separators: standard `,` and `.` (import with Data → From Text/CSV in a Swedish-locale Excel).
  4. OQ-05 file name: `elevation_<sensor>_<date>_<time>.csv`, local start time.
  5. Export button: only after Stop when something was recorded.
  6. Libraries: `expo-file-system` + `expo-sharing`.
  7. Sensor name: a `sensorName` property on `SensorSource`.
  8. Tests: X1, X2, M6, M7, M8 (not X3, not M9). Plan approved.
  9. After the Excel plots: keep α = 0.1 and α = 0.02.
  10. The expo-doctor patch updates (`expo`, `expo-router`) are left for M6.
  11. After the commit, I asked for a new milestone: the AI tries 20 different interface designs one at a time, I give feedback on each, and at the end I pick what to keep from each and the AI combines them into the final interface. Decided one at a time: M6 keeps H-02's structure (states, hierarchy) and the new milestone does the look; all 20 designs + the final interface in one long session (I asked why it would not fit; the AI explained it can fit and what the trade-offs are); the new milestone becomes M8 (required) and background recording moves to M9 (optional). How the designs are built is OQ-13, asked at M8.
- **What I kept or changed (and why):** Kept the AI's recommendation in every decision. Did not take the optional X3 (mocked file + share glue; the iPhone test covers it) or M9 (restart clears the recording). Reasons recorded as the AI stated them, which I accepted.
- **What the AI ran (factual):** `npx expo install expo-file-system expo-sharing` (it also added the `expo-sharing` config plugin to `app.json`); `npm test`, `npx expo lint`, `npx tsc --noEmit` (tsc first failed on the HomeViewModel test fake, fixed by adding `sensorName`); `npx prettier --write` on 2 test files; `npx expo-doctor` (2 patch updates reported, left as they were); a mutation script (first in PowerShell, which did not run cleanly, then in Node) in the session's temp folder that changed one line at a time, ran the matching test file and restored the source.
- **Observations — where the AI helped or fell short:** Helpful overall: the questions, specs and plan were clear. (Reviewed by: Santiago)
- **Reviewed by:** Santiago (2026-12-05)

### Session 7 — 2026-12-05 — M5 Live graph (Claude Code)
- **Task given to the AI:** Read CONTEXT, SPEC, STYLE and AGENTS; work on M5 (F-01, B-08). Before code: ask OQ-06 (chart library, must work in Expo Go) and any other design decisions (lines, live window, keeping up with 50 Hz, what is shown after Stop, placement) one at a time with a recommendation; propose the specs for ElevationChart and the M5 changes to MeasurementViewModel and MeasurementScreen, saying which existing tests change, and wait for confirmation; present the plan and wait for approval. Check the SDK 58 docs and that the chart library and its dependencies are in Expo Go; ask before adding a library; run the done gate; test a slow and a quick motion on the iPhone while watching the live graph and the full graph after Stop; explain in the "where it is, what goes in, what comes out, why it matters" format; end with the ritual, explanation, teachback and mutation tests.
- **What it produced:** Facts checked first (SDK 58 docs: `react-native-svg` 15.16.0 and `@shopify/react-native-skia` 2.14.0 both "Included in Expo Go", same versions in `expo/bundledNativeModules.json`; neither installed). 6 questions asked one at a time; specs with 8 test ideas (7 confirmed); the M5 plan; `buildLinePath`, `ElevationChart`, the `chartWindow` state and the screen change; the tests; done gate (9 suites / 71 cases, lint 0, tsc 0); two layout fixes after the iPhone test; 7 mutation tests, all killed; the end-of-session explanation and a 4-question teachback; doc updates.
- **My answers (decisions):**
  1. OQ-06: `react-native-svg` + an own chart component (no chart library).
  2. Lines: raw + Algorithm 1 + Algorithm 2.
  3. Live window: 10 s.
  4. Refresh: chart at ~10 Hz, numbers at every sample.
  5. After Stop: the whole recording fitted to the width.
  6. Placement: graph **above** the numbers.
  7. Y-axis: fixed 0–180°.
  8. Tests: G1–G4, M9–M11 (not the M5 extension). Plan approved.
  9. After the iPhone test: subtle status text, graph more centred, buttons near the bottom; then the status text right above the graph.
- **What I kept or changed (and why):** Kept the AI's recommendation in every decision except the placement. Changed: graph above the numbers instead of below. Why: "so the graph could be more central since the user just sees it and doesn't interact with it, while the numbers could be closer to the buttons." Did not take the M5 test extension (restart clears `chartWindow`). Other reasons recorded as the AI stated them, which I accepted. (Reviewed by: Santiago)
- **What the AI ran (factual):** `npx expo install react-native-svg` (15.16.0, no `app.json` change); `npm test`, `npx expo lint` (`--fix` after the layout changes, indentation only), `npx tsc --noEmit`; `npx expo-doctor` and `npx expo install --check` (no issue from `react-native-svg`; `@expo/ui` now also listed with `expo` and `expo-router`, deferred to M6); a Node mutation script in the session's temp folder (one change at a time, only the matching test, source restored), then the full suite (71/71).
- **Observations — where the AI helped or fell short:**
  1. The status text was first hidden by the black top area, and the AI's first fix (`SafeAreaView`) still left it behind the "Measurement" header; the second fix (moving it right above the graph) solved it. My view: a shortcoming at first, but correctly fixed. (Reviewed by: Santiago)
  2. Before recommending the chart approach, the AI checked the SDK 58 docs and the installed Expo package to confirm `react-native-svg` works in Expo Go. My view: helpful. (Reviewed by: Santiago)
- **Reviewed by:** Santiago (2026-12-05)

### Session 8 — 2026-12-05 — M6 Polish (Claude Code)
- **Task given to the AI:** Read CONTEXT, SPEC, STYLE and AGENTS; work on M6 (H-01, H-02 structural part, Q-01…Q-05). Before code: ask OQ-07 (what "polish" includes, at least H-02's structure and an H-01 code review; candidates: pruning template libraries, the deferred expo-doctor updates, α tuning, the Algorithm 2 shake check) and any design decisions one at a time; do the code review first and present its findings (file, layer, rule, why it matters); propose the component changes and tests, saying which existing tests change; present the plan and wait for approval. Check the SDK 58 docs; run `npx expo install --fix` only if approved; ask before adding or removing a library; run the done gate; hand over for on-device testing of every designed state plus a slow and a quick motion; explain in the "where it is, what goes in, what comes out, why it matters" format; end with the ritual, explanation, teachback and mutation tests.
- **What it produced:** Facts checked first (SDK 58 docs: safe-area-context in Expo Go and provided by Expo Router, Stack `headerShown`/`title`, `expo install --fix`; installed `expo-sensors`: on iOS Accelerometer/Gyroscope have no native permission function, so "permission denied" and "unavailable" cannot happen on the iPhone). A code review with 10 findings (R1–R10: file, layer, STYLE rule / Q requirement, why). 6 questions asked one at a time; specs with 4 new test ideas (3 confirmed) and 3 changed tests; the M6 plan; `npx expo install --fix` + expo-doctor 20/20 + done gate on the unchanged code; `ChartWindowBuilder`, `StartErrorText`, the `InternalSensorSource` start guard, `ActionButton`, `StatePanel`, `AngleReading`, `theme.ts`, both screens redone per state, Home without header; STYLE §3/§8 and README updated; done gate (9 suites / 76 cases, lint 0, tsc 0); 6 temporary forced-failure runs on the iPhone; 5 mutation tests, all killed; the end-of-session explanation and a 4-question teachback; doc updates.
- **My answers (decisions):**
  1. OQ-07: H-02 structure + H-01 review + expo-doctor updates only (no shake check, no pruning, no α re-tuning).
  2. Code review: fix all findings now (R1, R2, R7, R8–R10).
  3. Error state: inline panel + Try again (STYLE §8 reworded).
  4. After Stop: no-data panel + Measure again.
  5. Loading: stable layout + spinner.
  6. Home: content in the middle, Start at the bottom, spinner while checking, unavailable panel + Check again.
  7. States iOS cannot produce: temporary forced failures on the iPhone.
  8. Tests: I6, I7, M12 (not H3). Plan approved.
- **What I kept or changed (and why):** Kept the AI's recommendation in every decision except OQ-07, where I left out the Algorithm 2 shake check. Why: "the M4 plots already showed Algorithm 2 recovers fine." (The AI noted that the M4 runs had no shaking, so the shake case stays an open Known issue.) Also chose I7, which the AI offered as an optional extra. Other reasons recorded as the AI stated them, which I accepted. (Reviewed by: Santiago)
- **What the AI ran (factual):** `npx expo install --fix` (expo 58.1.1, expo-router 58.0.34, @expo/ui 58.1.x; no library added or removed), `npx expo-doctor` (20/20); `npm test`, `npx expo lint` (`--fix` for Prettier line wraps), `npx tsc --noEmit`; 6 temporary forced-failure edits (marked `TEMP M6`, each removed; none left, checked with grep); a Node mutation script in the session's temp folder (one change at a time, only the matching test, source restored), then the full suite (76/76).
- **Observations — where the AI helped or fell short:**
  1. The AI found from the installed `expo-sensors` source that iOS never denies motion access, so three designed states could only be seen with temporary forced failures; all six runs worked on the iPhone. (Reviewed by: Santiago)
  2. Two AI mistakes (character encoding broken by a PowerShell replace; the `onSample` line commented out while removing a temporary change). My view: "both were caught and fixed without much trouble." (Reviewed by: Santiago)
- **Reviewed by:** Santiago (2026-12-05)

---

## 5. Representative prompts (3–5)

### Prompt 1
- **Prompt:** "Do not assume anything, ask me about things that aren't clear or require my decision as to how it should be done." + the skateboard → car image for the milestone strategy.
- **Why this one was chosen / what made it work:** The image communicated the vertical-slice milestone idea faster than text could, and "do not assume" set the rule that all decisions are mine. Reviewed by: Santiago

### Prompt 2
- **Prompt:** "Ask me one by one and give me your recommendations, like Claude Code does, then after I answer all your questions do the md files."
- **Why this one was chosen / what made it work:** A long list of questions got skipped or answered with assumptions; asking one at a time with a recommendation made each decision quick and explicit. Reviewed by: Santiago

---

## 6. AI mistakes and how I handled them

| Date | What the AI got wrong | How I found it | What I did |
|---|---|---|---|
| 2026-12-01 | Filled in default answers (features, sensor, file layout, libraries…) instead of asking, despite the instruction not to assume | Read the first version of the files and the AI's summary of its assumptions | Rejected the files; required one-by-one questions with recommendations; files were regenerated from my answers |
| 2026-12-02 | Installed the Jest packages as app dependencies instead of dev dependencies (wrong flag) | The AI noticed it in the install output | The AI moved them to `devDependencies` with the same versions |
| 2026-12-02 | Asked me to write "what I kept or changed" myself instead of filling in the facts | I noticed it when asked | Told the AI to fill in facts itself and ask me only for reasons/opinions, one by one |
| 2026-12-02 | Broke the layer table in STYLE.md §1 by inserting the "ViewModel form" block in the middle of it (Model row split off) | The AI noticed it while re-reading the files for the Lab B:3 update | The AI fixed the table |
| 2026-12-03 | During the mutation tests, one backup-copy command targeted a path outside the project (`/tmp_p.bak`, i.e. the Git install folder); it was not created, and a later cleanup command on that path was blocked by Claude Code's safety check | The AI checked the path afterwards | No file was created; the backups actually used (in the temp folder) were deleted by explicit path |
| 2026-12-04 | Wrote test P8 with inputs that could not reveal the bug it targets (filter already at 0°, leaked invalid value also 0) | The AI's mutation test 2 survived | The AI explained the cause and asked; I approved changing P8 to start at 90°; the mutation then failed as expected |
| 2026-12-04 | Teachback questions named fields/functions (`latestAngularVelocityRadPerSec`, `isFiniteVector`, P9) without saying where they are or which layer they belong to, gave wrong line numbers for P9 (107–116 instead of 112–121), and then pasted code without explaining inputs/outputs | I could not find or follow what it referred to and said so several times | The AI re-explained in a short "if this goes in, this comes out" format with location and role in the app, and saved it as a standing preference |
| 2026-12-04 | First diagnosis of the on-device lag ("the gyro term adds almost nothing") was wrong | The AI's own diagnostic logs showed the gyro path correct | The AI said so, measured the ViewModel output too, found the real cause (the hold-phase creep), and removed the temporary logs |
| 2026-12-05 | The spec said only the MeasurementViewModel tests would change, but adding `sensorName` to the `SensorSource` interface also broke the fake source in `HomeViewModel.test.ts` | `npx tsc --noEmit` failed in the done gate | The AI added `sensorName: "fake"` to that fake (setup only, no assertion changed) and recorded it in SPEC §4 and the test report |
| 2026-12-05 | The first mutation script (PowerShell) stopped on Jest's error output and then could not parse the results | The AI saw the script print nothing / errors | The AI checked that the source file was restored, rewrote the script in Node with Jest's JSON output, and re-ran the full suite afterwards (64/64) |
| 2026-12-05 | The measurement screen layout hid the status text: first under the black top area (top-aligned), then, after the `SafeAreaView` fix, behind the "Measurement" header | The student saw it on the iPhone, twice | The AI moved the status text into the centred part right above the graph (student's suggestion); re-tested and passed |
| 2026-12-05 | A PowerShell text replace read three View files with the wrong encoding and broke the `–`, `°` and `…` characters | The AI noticed it in the command output | The AI repaired them (byte-level fix for two files, Edit tool for the chart), checked the diff, and used only the Edit tool for edits afterwards |
| 2026-12-05 | While removing a temporary forced-failure change (run 5), the AI also removed a line break, so `onSample(...)` ended up inside a comment and the app received no data; it first blamed a stale bundle and suggested `--clear` | The student saw "Waiting for data…" on the iPhone, even after `--clear` | The AI read the file, found and fixed the line, re-ran the sensor tests (9/9), and later the full done gate; the student re-checked a normal run + export on the iPhone |
| 2026-12-05 | Mutation 3 first changed the identical text in the constructor instead of `start()`, so it "survived"; the script also mislabelled the other killed mutations | The AI checked the results (failed-test counts did not match the labels) | The AI fixed the script (failed-test names, the second occurrence) and re-ran all five: all killed |
