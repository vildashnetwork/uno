# Phase 2 — Lesson and challenge player with Module 1

## What works
- Existing lesson player remains lazy-loaded and guest progress uses the existing device-local store.
- Module 1 lesson content and quizzes remain available and are now marked `needs_review` in data.
- Lesson pages show the lesson content without a review banner.
- A working Arduino Uno R3 pinout route is available at `/boards/uno`.
- Existing desktop phone-tab workbench and CodeMirror integration remain reused from the simulator code.

## Incomplete
- The full challenge route is not yet a complete 3-panel challenge product. The repository's existing course lessons use multiple choice; code challenges remain Phase 3/4 work.
- Three hint levels and solution-after-three-failed tries are not implemented for code challenges.
- The Uno pinout facts in the board model need exact official board-page verification.
- Full lint, type-check, tests and build have not been run in this repository tool session.

## How to test
1. Run `npm install`, `npm run lint`, `npm test`, `npm run build`, and add a type-check script if required.
2. Open `/learn`, finish a Module 1 multiple-choice lesson, reload, and confirm `Continue where you stopped` appears.
3. Open `/learn/m1-inside` and confirm the explanation and quick check are visible.
4. Open `/boards/uno` at 360 px and with a keyboard; open pin details and verify layout and focus.
5. Open the existing workbench and confirm desktop panels and phone tabs still work.
