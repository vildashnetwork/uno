# Phase 1 — Design system, layout and course map

## What works

- The existing Circuit Class app shell uses a responsive, keyboard-focusable layout and offers a saved light/dark theme.
- The course map now names all 11 curriculum modules.
- Module 1 remains the only open module. Modules 2–11 are explicitly marked **Not available yet** and show planned topics rather than fake lessons.
- Course progress counts available lessons only.
- Added roadmap tests to guard the module count, ordering and unavailable-content behavior.

## Incomplete

- Run the app's complete lint, type-check, unit-test and production-build commands in a local environment before release.
- The module 1 project and final review still need teacher review and publication.
- No French translations are included yet; the content structure remains ready for later translation work.
- Full Playwright and real 360 px phone checks have not been run here.

## How to test

1. Run `npm install` and `npm run dev`.
2. Open `/learn` on a phone-width viewport (360 px) and a desktop viewport.
3. Confirm all 11 modules appear, and modules 2–11 have no lesson links and are marked **Not available yet**.
4. Open Module 1 lessons and confirm they still work.
5. Run `npm test` and `npm run lint`.
