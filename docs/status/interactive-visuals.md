# Interactive visual lesson update

## What works
- Lesson pages for Uno board, breadboard, ultrasonic sensor, distance/motion and obstacle-alarm topics now include original SVG teaching drawings.
- Added a keyboard- and touch-operable car-distance visual model. Moving the slider moves a drawn car and updates an estimated ultrasonic echo time using the simplified round-trip formula.
- The user can choose to hear a short synthesized ping after tapping the sound button. Audio is never autoplayed.
- The visual clearly says it is a teaching model, not a physical sensor reading, real car system, or safety tool. Water sensor, servo, ultrasonic hardware and other unsupported parts are not presented as working simulator components.
- Added tests for the simplified echo-time calculation.

## Incomplete / limitations
- Drawings are original instructional SVGs, not photos or exact product renderings. The supplied kit photo is not embedded because its reuse licence was not provided.
- The car scene is a deterministic educational animation. It is not a physics model, real vehicle, or HC-SR04 simulator. It cannot test wiring or student code.
- Only ultrasonic-distance, Uno and breadboard lessons currently show custom illustrations. Other kit parts remain text-based until their visuals can be built and checked.
- Sound uses browser Web Audio and requires a student click; some browsers/devices may not support it or may mute it.
- No lint, type-check, tests or production build could be run from this repository tool session. No real-device accessibility test was run.

## How to test
1. Run `npm run lint`, `npx tsc --noEmit`, `npm test` and `npm run build`.
2. Open `/learn/m3-uno-board` and inspect the labelled original Uno drawing.
3. Open `/learn/m2-breadboard` and inspect the connected-hole illustration.
4. Open `/learn/m3-uno-sensors-ultrasonic-water`; move the distance slider and confirm the car and echo time change.
5. Press **Send sound pulse**; confirm sound only starts after the button press. Test muted and unsupported browser cases.
6. Check all lessons at 360 px and keyboard-only. Verify board/module wiring and sensor facts with the exact official documentation and kit datasheets before teaching.
