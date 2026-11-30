# Circuit Class

ROLE

You are a senior product designer, full-stack engineer and electronics teacher.

Plan, then build in phases, a fully responsive learning website called

"Circuit Class" for Arduino Uno, Nano, Mega 2560 and ESP32.



AUDIENCE

Upper Sixth Industrial Computing students in Cameroon (GCE Board). They have

NEVER programmed. Many use low-cost phones and slow or costly internet.

Use very simple English, short sentences and everyday comparisons.

Explain every new word the first time it appears.



LEARNING EXPERIENCE (like freeCodeCamp in structure, with an original design)

- Course map: Courses > Modules > small Lessons > Challenges > Module project >

  Final test > Certificate of completion.

- Challenge screen: instructions on the left, code editor in the middle,

  circuit simulator on the right. On phones use tabs: Learn | Code | Circuit |

  Serial.

- Each challenge teaches ONE idea and has: short explanation, example, task,

  starter code, circuit, automatic tests with a tick or cross for each, 3 levels

  of hints, a solution after 3 failed tries, and a Next button.

- Tests check behaviour (pin states, timing, serial output, wiring), not exact

  text.

- Progress bar, saved code, "continue where you stopped", streaks, badges.

- Guest mode first. Optional account with username and password only. Collect no

  other personal data.

- Teacher dashboard: create a class, share a join code, see each student's

  progress and common mistakes. Students cannot see each other's data.



CURRICULUM

1. Introduction to microcontrollers: what they are, CPU, Flash, SRAM, EEPROM,

   I/O, timers, ADC, interrupts, buses, clock; microcontroller vs

   microprocessor vs PLC; embedded systems; families.

2. Basic electronics: voltage, current, resistance, Ohm's law, resistor

   colours, breadboard, LED, diode, capacitor, transistor, safety.

3. The boards, each with an interactive labelled pinout and a comparison table:

   Uno R3, Nano, Mega 2560, ESP32 DevKit.

4. Programming from zero: algorithm, flowchart, setup/loop, syntax mistakes,

   variables, data types, operators, if/else, loops, arrays, functions, Serial,

   millis, interrupts.

5. Digital and analog input/output, ADC, PWM, debouncing.

6. Sensors: button, potentiometer, LDR, LM35, DHT11, HC-SR04, PIR, soil, gas,

   joystick, keypad.

7. Outputs: LED, RGB, buzzer, 7-segment, 74HC595, LCD I2C, OLED, relay, servo,

   DC motor with L298N, stepper.

8. Communication: UART, I2C, SPI, Bluetooth, WiFi, nRF24L01, 433 MHz, IR, RFID,

   RTC, SD card, GSM.

9. ESP32: WiFi, web server, Bluetooth, 3.3 V logic, sleep mode, IoT project.

10. Projects: traffic light, night light, temperature fan, obstacle alarm,

    emergency stop, smart gate, IoT monitor.

11. Exam practice: multiple choice, structured questions, design questions with

    marking guides, timed mode. Never present them as official GCE questions.



BOARD FACTS (keep correct everywhere)

- Uno and Nano: ATmega328P, 5 V, 16 MHz, 10-bit ADC, PWM on 3,5,6,9,10,11.

  Nano also has analog-only A6 and A7.

- Mega 2560: ATmega2560, 5 V, 54 digital pins, 15 PWM, 16 analog, 4 serial ports.

- ESP32: 3.3 V logic, 12-bit ADC (0-4095), WiFi and Bluetooth, GPIO34-39 input

  only, GPIO6-11 reserved for flash, warn about boot (strapping) pins.

Check details against official Arduino and Espressif documentation. Mark

anything unverified for teacher review.



SIMULATOR (the most important feature)

- Breadboard canvas: drag parts, rotate, zoom, pan, draw coloured wires, snap to

  holes, delete, undo/redo. Touch friendly: tap one pin, then another, to wire.

- Choose any of the four boards; pins and rules change with the board.

- Circuit checker with plain messages: LED without resistor, short circuit,

  missing ground, 5 V into an ESP32 pin, motor driven from a pin, wrong pin.

- Behaviour must follow the actual wiring. A disconnected part does nothing.

- Code editor (CodeMirror) with line numbers, highlighting and auto-indent.

- Run, Pause, Stop, Reset, Step one line, speed control, line highlight,

  variable watch, Serial Monitor, pin state table.

- Beginner error messages with line numbers.

- Free Build mode, saved projects, share link, circuit image export.

- Version 1 engine: a safe in-browser interpreter for a documented subset of

  Arduino C++, running in a Web Worker, never using eval. State clearly on

  screen what it supports. Never fake a result for unsupported code or parts.

- Keep the engine behind an interface so that later we can add real AVR

  emulation (avr8js, MIT licence) fed by a compile server for Uno, Nano and Mega.

  ESP32 needs a different engine; do not claim avr8js simulates it.

- Use original SVG parts or properly licensed ones such as @wokwi/elements.



DESIGN

Modern, bright, friendly electronics workbench. Circuit-board green and copper

accents, large readable text, clear icons, light and dark mode. Mobile first

from 360 px, no sideways page scrolling, keyboard accessible, high contrast.

Do not copy freeCodeCamp's logo, colours or text.



TECHNICAL

React, TypeScript, Tailwind, shadcn/ui. Backend with authentication, database

and row-level security. Lessons stored as structured data, with an admin editor

so the teacher can add lessons without code. Lazy-load pages. Installable PWA

that works offline for downloaded lessons and the simulator. English first,

ready for French later.



HOW TO WORK

First reply with: sitemap, data model, simulator architecture, phase plan, risks

and your questions. Do not write code yet.

Phases:

1) Design system, layout, course map.

2) Lesson and challenge player with Module 1.

3) Simulator with Uno only: LED, resistor, button, potentiometer, wiring checks.

4) Automatic tests and progress.

5) Nano, Mega, ESP32 and more parts.

6) Accounts, teacher dashboard, certificates.

7) Remaining lessons, offline mode, testing.

After each phase, list what works, what is incomplete and how to test it.

No empty buttons, no placeholder lessons presented as finished. It should be mobile first friendly

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/56d63ecd-aebf-4a0a-ac7f-8a3a1bf88b59).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
