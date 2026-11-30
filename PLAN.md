# Circuit Class: Build Plan

Status: draft for teacher approval. No code yet.

## 1. Sitemap

| Route | Page | Who | Phase |
|---|---|---|---|
| `/` | Home, "Continue where you stopped" | All | 1 |
| `/courses` | Course map | All | 1 |
| `/courses/:course` | Modules and lessons | All | 1 |
| `/learn/:course/:module/:lesson` | Lesson | All | 2 |
| `/challenge/:id` | Player (phone tabs: Learn, Code, Circuit, Serial) | All | 2-4 |
| `/boards`, `/boards/:board` | Pinouts and comparison table | All | 2 (Uno), 5 (others) |
| `/build`, `/build/:projectId` | Free Build | All | 3 |
| `/projects` | My saved projects | All | 3 |
| `/share/:token` | Shared project (opens a copy) | All | 3 (link), 6 (short link) |
| `/progress` | Progress, streaks, badges | All | 4 |
| `/exam` | Exam practice and timed mode | All | 7 |
| `/test/:course` | Final test | All | 6 |
| `/certificate/:code` | View and verify certificate | All | 6 |
| `/login`, `/register`, `/account` | Username and password only | All | 6 |
| `/join` | Join a class with a code | Student | 6 |
| `/teacher`, `/teacher/classes/:id` | Classes, progress, common mistakes | Teacher | 6 |
| `/admin/lessons`, `/admin/lessons/:id` | Lesson editor, preview, publish | Teacher/admin | 6 |
| `/downloads` | Offline lessons and storage used | All | 7 |
| `/help/simulator` | Supported code and parts | All | 3 |
| `/about`, `/privacy` | Information | All | 1 |

A route appears in menus only when it works.

## 2. Data model

Backend: Supabase (Postgres, authentication, row-level security). Guests store the same shapes in the browser (IndexedDB).

### Content

| Table | Main fields |
|---|---|
| courses | id, slug, title (by language), order, status |
| modules | id, course_id, title, order, project_challenge_id |
| lessons | id, module_id, title, blocks (JSON), glossary_terms, order, status, version |
| challenges | id, lesson_id, board, explanation, example, task, starter_code, starter_circuit, tests, hints[3], solution, version |
| glossary | term, simple_meaning, comparison, language |
| questions | id, module_id, type (mcq, structured, design), prompt, options, answer, marking_guide |

`status` is draft, needs_review or published. Students see published content only.

### Learners

| Table | Main fields |
|---|---|
| profiles | user_id, username, role (student, teacher, admin) |
| progress | user_id, challenge_id, status, content_version, completed_at |
| code_saves | user_id, challenge_id, code, circuit, updated_at |
| attempts | user_id, challenge_id, passed_tests, failed_tests, error_codes, created_at |
| activity_days | user_id, local_date (for streaks) |
| badges, user_badges | badge rule; user_id, badge_id, earned_at |
| projects | id, owner_id, title, board, code, circuit, share_token |
| exam_attempts | user_id, mode, answers, score, duration |
| certificates | code, user_id, course_id, issued_at, score |

### Classes

| Table | Main fields |
|---|---|
| classes | id, teacher_id, name, join_code, active |
| class_members | class_id, student_id, joined_at |

### Access rules

- Students read and write only their own rows.
- A teacher reads progress and attempts only for members of that teacher's classes.
- Students cannot list classmates.
- Only admins grant the teacher role.
- Joining by code and certificate verification use server functions that return the minimum data.
- Only server code issues certificates.
- Supabase password sign-in expects an email or phone. Use a hidden internal address built from the username, with email confirmation off. Nobody types or sees it.
- With no email, there is no self-service password reset. A teacher resets passwords for their own students through a server function.
- Automated tests must prove each access rule, including the refusals.

## 3. Simulator architecture

```
UI (React): code editor, breadboard canvas, serial monitor, pin table
        |  commands                 ^  events
        v                           |
Engine interface (load, run, pause, stop, reset, step, speed, setInput)
        |
Web Worker
  1. Parser      Arduino C++ subset -> syntax tree -> instructions
  2. Interpreter one line at a time, virtual clock, no eval or Function
  3. Board model pins, voltage, ADC bits, PWM pins, int size, limits
  4. Circuit     holes and wires -> nets -> voltages and currents
  5. Parts       one model per part
  6. Checker     plain-language warnings
  7. Test runner set inputs, advance virtual time, check behaviour
```

**Engine interface.** The UI never imports the interpreter directly. Engines declare which boards, language features and parts they support. Later, an avr8js engine can serve Uno, Nano and Mega, fed by a compile server (each chip and its peripherals needs its own setup and testing). ESP32 needs a different engine.

**Version 1 language subset.** `setup`, `loop`, `int`, `long`, `unsigned long`, `byte`, `bool`, `char`, `float`, `const`, one-dimensional arrays, arithmetic, comparison and logic operators, `if/else`, `for`, `while`, `do/while`, `break`, `continue`, `return`, user functions, `pinMode`, `digitalWrite`, `digitalRead`, `analogRead`, `analogWrite`, `delay`, `delayMicroseconds`, `millis`, `micros`, `map`, `constrain`, basic `Serial`. Later: `String` basics, `attachInterrupt`, and named libraries one by one. Pointers, classes, templates and direct register access are not supported.

**Correct behaviour matters.** `int` is 16-bit on AVR boards and 32-bit on ESP32. Integer division and overflow must match.

**Circuit model.** Breadboard holes join into nets. A small solver handles supply, ground, resistors, potentiometers, LEDs and diodes (simplified forward voltage). It is a teaching model, not a professional circuit simulator. The screen says so.

**Honesty rule.** Unsupported code stops with the line number and a clear message. Unsupported parts are labelled "Not simulated" and can never pass a test.

**Tests as data.** Example: press button at 100 ms; expect pin 13 HIGH by 150 ms; expect the connected LED lit. Wiring tests check connections between pins, not screen positions.

**Safety.** An instruction limit per time slice stops endless loops from freezing the page. The Stop button can always end the Worker.

**Phones.** Tap one pin, then another, to wire. Large hit areas, zoom while wiring, undo always visible.

## 4. Technology

React, TypeScript, Vite, Tailwind, shadcn/ui, React Router (lazy pages), CodeMirror 6, SVG canvas, Web Worker, IndexedDB, Supabase, react-i18next, vite-plugin-pwa, Vitest, Playwright. Original SVG parts first; check the licence of anything imported.

Starting targets (to confirm on a real low-cost phone): first load under 200 KB compressed, editor and simulator loaded only when needed, system fonts or one small self-hosted font.

## 5. Phase plan

The original brief did not give a phase to the admin editor, Free Build, sharing, image export, the final test or exam practice. They are placed below.

| Phase | Delivers | Done when |
|---|---|---|
| 1 Design and map | Project setup, colours and type, light and dark mode, layout, course map, translation keys, automatic checks | No sideways scroll at 360 px; keyboard works; checks pass |
| 2 Player and Module 1 | Content format, lesson and challenge screens, CodeMirror, hints, glossary, multiple-choice checks, Module 1, Uno pinout | A guest finishes Module 1 and resumes after reload |
| 3 Uno simulator | Parser, interpreter, Worker, canvas, LED, resistor, button, potentiometer, checker, Serial, step, watch, pin table, Free Build, local projects, URL sharing, image export | Blink, button and potentiometer work; wrong wiring changes the result |
| 4 Tests and progress | Behaviour tests, solution after 3 fails, progress, streaks, badges, module projects | Correct but differently written code passes; broken wiring fails |
| 5 Boards and parts | 5a: Nano, Mega, ESP32 rules and pinouts. 5b: parts in small groups | Each board and part has tests and a listed support level |
| 6 Accounts and teaching | Accounts, guest progress transfer, classes, dashboard, admin editor, final test, certificates | Access-rule tests pass; teacher adds a lesson without code |
| 7 Content and release | Remaining modules in batches, exam practice, offline downloads, testing on real phones | Teacher approves lessons; downloaded lessons and simulator work in airplane mode |

After each phase, `docs/status/phase-N.md` lists what works, what is incomplete and how to test it.

## 6. Risks

| Risk | Effect | Response |
|---|---|---|
| The full brief is very large | Unfinished or shallow features | Small tasks; release after Phase 4 to one class |
| Interpreter differs from real boards | Students learn wrong behaviour | Documented subset, tests, compare sample sketches on real boards |
| Many parts are complex (WiFi, GSM, SD, radio, RFID) | Fake or missing simulation | Label "real hardware only" until a real model exists |
| AI-written electronics has errors | Wrong lessons or damaged boards | New content starts as needs_review; teacher publishes |
| Small screens | Wiring is frustrating | Test on a low-cost phone from Phase 3 |
| Slow or costly internet | Students give up | Size limits, lazy loading, install early, offline downloads |
| Tests run in the browser | A student can cheat | Certificates are learning awards, not secure qualifications |
| Forgotten passwords | Lost progress | Teacher reset; guest export file |
| Free hosting or database limits | Service pauses or costs money | Check current limits before choosing; keep regular backups |
| Copilot credits run out or tasks drift | Delays | One task per pull request; review before the next |

## 7. Board facts

| Fact | Check status |
|---|---|
| Mega 2560: 54 digital pins, 15 PWM (2-13, 44-46), 16 analog inputs, 4 UARTs | Checked against Arduino sources, 30 Nov 2026 |
| ESP32: GPIO34-39 input only, no internal pull-up or pull-down | Checked against Espressif documentation |
| ESP32: GPIO6-11 used by flash (16-17 also on PSRAM modules) | Checked against Espressif documentation |
| ESP32 strapping pins: GPIO0, 2, 5, 12, 15 | Checked against Espressif documentation |
| ESP32: ADC2 pins cannot be used while WiFi is on | Checked against Espressif documentation |
| Uno and Nano: ATmega328P, 5 V, 16 MHz, 10-bit ADC, PWM 3,5,6,9,10,11; Nano A6, A7 analog only | From the brief; needs teacher review |
| Mega 5 V and 16 MHz; ESP32 3.3 V, 12-bit ADC, WiFi, Bluetooth | From the brief; verify exact board pages in Phase 5 |

## 8. Questions for the teacher

The text in brackets is the default if you do not answer.

1. What is the GitHub repository name, and is it empty? (Assume empty.)
2. Which Copilot plan do you have? (Assume you still need access.)
3. Can you share the ATVEE syllabus for this subject and the exam format? (Use the brief's curriculum and mark alignment as unverified.)
4. Is Supabase acceptable, and what monthly budget is possible? (Supabase, start on free tiers.)
5. Which phones and browsers do students use? (Android Chrome, 360 px.)
6. Which boards and parts does your school really own? (Teach Uno first.)
7. How will you match usernames to students? (You keep a private list outside the site.)
8. What is needed to earn a certificate? (All challenges and projects, final test at 60% or more.)
9. May students type their real name on a printed certificate without saving it? (Yes.)
10. Do you want English only at launch? (Yes, French later.)
