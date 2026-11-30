# Copilot tasks

Create one GitHub issue per task. Copy the title and text, then assign the issue to Copilot. Do them in order. Test and merge each pull request before starting the next.

Add this line to every issue:

> Follow `.github/copilot-instructions.md` and `docs/PLAN.md`. Do only this task. Add tests and update the phase status file.

## Phase 1: Design and course map
**1.1 Project setup.** Create the React, TypeScript, Vite, Tailwind and shadcn/ui project, with lint, type check, Vitest, Playwright and a GitHub Actions workflow. Done: all checks pass on a clean install.

**1.2 Design system and layout.** Colour and type tokens, light and dark mode, navigation, translation setup, home and about and privacy pages. Done: no sideways scroll at 360 px; keyboard focus visible.

**1.3 Course map.** Course and module pages from typed data files for all 11 curriculum modules. Unwritten modules are clearly marked "Not available yet" and cannot be opened. Done: the map works on phone and desktop.

## Phase 2: Player and Module 1
**2.1 Content format and lesson player.** Validated lesson and challenge data, glossary, lazy-loaded routes.

**2.2 Challenge player.** Three panels and phone tabs, CodeMirror, hints, saved work, "continue where you stopped". No Run button until the simulator exists. Challenges in this phase use multiple choice or matching.

**2.3 Module 1.** Introduction to microcontrollers: what they are, CPU, Flash, SRAM, EEPROM, I/O, timers, ADC, interrupts, buses, clock, microcontroller vs microprocessor vs PLC, embedded systems, families. Small lessons, one idea each, a module project, all marked `needs_review`.

**2.4 Uno pinout.** Interactive labelled pinout, usable by touch and keyboard.

## Phase 3: Uno simulator
**3.1 Engine interface and parser** for the subset in the plan, with beginner errors and line numbers.

**3.2 Interpreter in a Web Worker.** Virtual clock, 16-bit int on Uno, instruction limit, run, pause, stop, reset, step, speed, line highlight, variable watch, Serial Monitor, pin table.

**3.3 Breadboard canvas.** Add, drag, rotate, delete, zoom, pan, coloured wires, snap to holes, tap-to-wire, undo and redo.

**3.4 Circuit model.** Nets and a simple solver for LED, resistor, button and potentiometer.

**3.5 Circuit checker.** LED without resistor, short circuit, missing ground, wrong pin. Plain messages.

**3.6 Free Build.** Local saved projects, share link, image export, supported-features help page.

## Phase 4: Tests and progress
**4.1 Behaviour test runner** (inputs, virtual time, pin, serial and wiring checks) with a tick or cross for each test.

**4.2 Hints and solution** after 3 failed tries.

**4.3 Progress bar, streaks, badges, module projects.**

**4.4 Basic electronics and first programming challenges** with working tests.

## Phase 5: Boards and parts (one issue per line)
- 5.1 Nano rules and pinout
- 5.2 Mega 2560 rules and pinout
- 5.3 ESP32 DevKit rules, pinout, 5 V and boot pin warnings, comparison table
- 5.4 RGB LED, buzzer, 7-segment, 74HC595
- 5.5 LDR, LM35, PIR, soil, gas, joystick, keypad
- 5.6 HC-SR04 and DHT11
- 5.7 Servo, relay, DC motor with L298N, stepper, motor-from-pin warning
- 5.8 LCD I2C and OLED
- 5.9 `attachInterrupt` and debouncing

Each issue must state which parts are simulated, which are not, and which libraries are supported.

## Phase 6: Accounts and teaching
- 6.1 Supabase schema, row-level security and access tests
- 6.2 Username and password accounts; move guest progress; teacher password reset
- 6.3 Classes, join codes, teacher dashboard, common mistakes
- 6.4 Admin lesson editor with preview and publish
- 6.5 Final test, certificate and verification

## Phase 7: Content and release
- 7.1 to 7.9 Finish one curriculum module per issue (modules 2 to 10)
- 7.10 Exam practice: multiple choice, structured, design with marking guides, timed mode
- 7.11 Installable PWA, lesson downloads, offline simulator
- 7.12 Accessibility, speed, security and real-phone testing; release checklist

Large tasks (3.2, 3.3, 5.5, 5.7) may need follow-up issues. Split them if a pull request is too big to test.
