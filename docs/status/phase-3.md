# Phase 3 — Uno simulator

## Existing simulator audit

The repository already had one simulator, so this phase reuses it. The simulator includes a parser/interpreter, Web Worker engine, Uno board model, SVG breadboard, actual hole-and-wire net solving, CodeMirror, line errors, run controls, speed, step, variables, Serial output, pin state table, undo/redo, touch-to-wire, zoom and pan. It does not use `eval` or `new Function`. Its simplified circuit calculations are teaching approximations, not a professional electronics solver.

## What works

- Added a Free Build page at `/build`. It starts with the Uno and a Blink sketch, reuses the existing Workbench and CodeMirror, and does not create a second simulator.
- Added local save/open/delete for up to 30 projects, a share-by-URL copy link, and SVG circuit export.
- Added `/help/simulator` to list the supported code and parts and make the teaching-model limits clear.
- Added tests for Blink, disconnected LED, button-driven LED, potentiometer PWM dimming, missing ground, LED without resistor, short circuit, invalid pin line errors and unsupported library code.
- The current interpreter has AVR-style 16-bit `int` and an instruction budget in worker ticks.

## Incomplete / limitations

- The existing simulator still contains older board profiles and extra component models. Free Build is deliberately locked to Uno, but the codebase has not been fully trimmed to Uno-only.
- A share URL contains the project data itself. Do not use it for private content; large projects can exceed browser or chat limits.
- SVG export styling can vary slightly by browser. Check the downloaded file in an SVG viewer.
- Simulation is a simplified educational estimate. It is not hardware certification; compare important circuits with a teacher and real parts.
- No license is needed for the original SVG drawings used here; no third-party part artwork was added.
- No test, lint, type-check or production-build commands could be executed in this tool session. Results are therefore unverified. `package.json` currently has no type-check script; use `npx tsc --noEmit` as a manual check if the project tsconfig supports it.
- No real 360 px handset or slow-network test was run.

## How to test

1. Run `npm install`, `npm run lint`, `npm test`, `npx tsc --noEmit`, and `npm run build` locally.
2. Visit `/build`, run the starter Blink, and confirm the simulator time and built-in LED change.
3. Add a wired LED and resistor. Remove one wire and confirm the LED no longer follows pin 13.
4. Add a button and connect it to pin 2 and GND. Use `INPUT_PULLUP` and confirm pressing changes the LED behaviour.
5. Connect a potentiometer to 5 V, A0 and GND and test a PWM output with `map`.
6. Try an LED without a resistor, a 5 V/GND short, and a non-existent pin. Confirm each has a clear warning or source-line error.
7. Save a project, reload the page, open it, copy a share link, and export the SVG.
8. Check `/build` at 360 px and operate the workbench with keyboard and touch.
9. Open `/help/simulator` and verify the support list against the actual interpreter before teaching from it.
