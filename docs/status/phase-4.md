# Phase 4 — Automatic tests and progress

## What works
- Added a typed Uno challenge set: LED on, blink, wiring, button, potentiometer reading, PWM brightness, Serial, millis, and a two-light module project. They retain the internal `needs_review` status without showing a learner-facing review banner.
- Replaced the empty challenge page with a lesson/code/circuit/Serial workbench connected to the existing simulator and its Worker test runner.
- Tests show a text Pass/Try again label, the test reason, and persisted completion. Next only appears after all tests pass.
- Added three progressive hints, solution display after three test runs, guest code/circuit saves, confirmation before resetting starter content, challenge progress, local-date streaks, and simple earned challenge badges.
- Course map links to the challenge set and counts challenge progress. Existing simulator and editor are reused.
- Added phase tests for alternate correct LED and blink code, unsupported code, disconnected wiring, streak dates, and challenge content status.

## Incomplete / limitations
- This commit builds on a simulator already supporting several boards/parts. Challenge screens are locked to the Uno, but the wider simulator code has not been reduced to Uno-only.
- The interpreter's circuit and timing model remains a learning approximation. Test each supplied challenge on a real Uno before teaching it.
- Phase 2 and Phase 3 status reports identify earlier work that still needs local lint, type-check, tests, production build and real-phone checks. Those commands were not run in this tool environment and are not claimed as passing.
- Only sample automated test cases are covered by this added test file; the teacher should validate every challenge on the classroom devices before publishing it.
- Progress is guest-only local storage; clearing browser data removes it.

## How to test
1. Run `npm install`, `npm run lint`, `npx tsc --noEmit`, `npm test`, and `npm run build`.
2. Open `/learn` at a 360 px viewport and choose a challenge. Confirm all visible phone tabs work.
3. Run each challenge's tests with the starter wiring and code, then change code or remove a wire. Confirm results change with behaviour and wiring.
4. Confirm each failure displays text guidance. After three test runs, open the solution details.
5. Pass every test and confirm Next appears. Reload and confirm the pass and saved work remain.
6. Use Reset and cancel once; confirm work stays. Confirm reset and verify starter code/circuit return.
7. Complete challenges on consecutive local dates in a controlled test, and inspect streak/badge display.
8. Check the module project as an original practice project, not an official exam or certificate.
