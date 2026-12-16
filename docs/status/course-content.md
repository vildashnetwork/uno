# Course content expansion — Modules 1–11 and Uno parts chapter

## What works
- The `/learn` course map now lists lesson entries for all 11 curriculum modules instead of showing Modules 2–11 as unavailable.
- Lesson pages remain lazy-loaded. Added module lesson records include a short explanation, a glossary word, a multiple-choice check, and `needs_review` status.
- Module 3 is a dedicated Uno and parts chapter. It covers board facts, pins and power, PWM/Serial/I2C/SPI, LED and resistor, button and potentiometer, servo/relay/motor drivers, ultrasonic and water sensors, other sensors, and displays/communication accessories.
- Lesson pages show their learning content without review banners; board and component notes give learners concrete model and safety checks. Publication status remains internal metadata.
- The lesson chapter does not claim unsupported sensors, displays, servo or motor parts are simulated. The lesson text identifies them as hardware topics, not live simulator models.
- Added catalogue tests for every module, lazy lesson lookup, checks, status, and Uno topic coverage.

## Incomplete / limitations
- This is a first, short learning pass across the course, not a teacher-approved textbook or syllabus alignment claim. Teachers should edit, deepen, and review before classroom use.
- The Uno simulator remains limited to the parts listed by `/help/simulator`; adding curriculum lessons does not add simulator models for servo, ultrasonic, water, display or other components.
- Exact Uno facts and each component's wiring/safety depend on board revision and module. Check official documentation and classroom part data sheets before use.
- Lint, type-check, tests, production build and real-phone checks were not run in this tool session.

## How to test
1. Run `npm install`, `npm run lint`, `npx tsc --noEmit`, `npm test`, and `npm run build`.
2. Open `/learn`: confirm modules 1–11 contain visible lesson links and lesson pages show the learning content without review banners.
3. Open lessons from Module 2, the Uno chapter in Module 3, and Module 11. Confirm their body loads and quick check works.
4. Open `/help/simulator` and confirm lessons do not imply servo, ultrasonic, water sensor or display simulation.
5. Check on a 360 px viewport and by keyboard. Review facts against official Arduino pages and the exact school hardware documentation before teaching.
