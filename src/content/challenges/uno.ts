import { EMPTY_CIRCUIT, mkPart, mkWire, type Circuit } from "@/sim/circuit";
import type { TestSpec } from "@/sim/testSpec";
import type { BoardId, ContentStatus } from "../types";

export interface UnoChallenge {
  id: string;
  title: string;
  status: ContentStatus;
  board: BoardId;
  idea: string;
  explanation: string;
  walkthrough: string[];
  example: string;
  task: string[];
  starterCode: string;
  starterCircuit: Circuit;
  tests: TestSpec[];
  hints: [string, string, string];
  solutionCode: string;
  solutionCircuit: Circuit;
  nextId?: string;
  project?: boolean;
}

const ledCircuit: Circuit = {
  parts: [mkPart("led", "led", 10, 2), mkPart("res", "resistor", 11, 2, 0, 220)],
  wires: [mkWire("pin-led", "P13", "h10.0"), mkWire("gnd-led", "h15.0", "PGND")],
};
const buttonCircuit: Circuit = {
  parts: [...ledCircuit.parts, mkPart("button", "button", 20, 4)],
  wires: [
    ...ledCircuit.wires,
    mkWire("button-pin", "P2", "h20.0"),
    mkWire("button-gnd", "h22.0", "PGND"),
  ],
};
const potCircuit: Circuit = {
  parts: [
    mkPart("led", "led", 10, 2),
    mkPart("res", "resistor", 11, 2, 0, 220),
    mkPart("pot", "pot", 20, 4),
  ],
  wires: [
    mkWire("pwm-led", "P9", "h10.0"),
    mkWire("gnd-led", "h15.0", "PGND"),
    mkWire("pot-gnd", "PGND", "h20.0"),
    mkWire("pot-wiper", "PA0", "h21.0"),
    mkWire("pot-vcc", "P5V", "h22.0"),
  ],
};
const empty = EMPTY_CIRCUIT;
const steadyLed = `void setup() {\n  pinMode(13, OUTPUT);\n  digitalWrite(13, HIGH);\n}\nvoid loop() {}`;
const blink = `void setup() { pinMode(13, OUTPUT); }\nvoid loop() {\n  digitalWrite(13, HIGH);\n  delay(500);\n  digitalWrite(13, LOW);\n  delay(500);\n}`;

export const UNO_CHALLENGES: UnoChallenge[] = [
  {
    id: "uno-led-on",
    title: "Switch on an LED",
    status: "needs_review",
    board: "uno",
    idea: "One output pin can switch an LED on.",
    explanation:
      "A digital output is a pin the program controls. Setting it HIGH lets the pin produce the board's logic-high signal; setting it LOW produces logic-low. The external LED still needs a complete, correctly oriented path with a current-limiting resistor.",
    walkthrough: [
      "pinMode(13, OUTPUT) configures pin 13 so the program can control it.",
      "digitalWrite(13, HIGH) changes the pin to its high state. The LED lights only if its wiring, polarity, resistor, and return to GND are correct.",
      "setup() runs once after start or reset. With no changing instructions in loop(), the pin stays HIGH.",
    ],
    example: "pinMode(13, OUTPUT);\ndigitalWrite(13, HIGH);",
    task: ["Set pin 13 as an output.", "Make pin 13 HIGH so the connected LED lights."],
    starterCode: "void setup() {\n  // Set pin 13 and switch it on\n}\nvoid loop() {}",
    starterCircuit: ledCircuit,
    tests: [
      { kind: "pin-mode", label: "Pin 13 is an output", pin: "13", mode: "output" },
      { kind: "wiring-led", label: "The LED is really connected to pin 13", pin: "13" },
      {
        kind: "scenario",
        label: "Pin 13 becomes HIGH",
        steps: [{ atMs: 20, expectPin: { pin: "13", level: 1 } }],
      },
    ],
    hints: [
      "Arduino pins need a mode before use.",
      "Use pinMode(13, OUTPUT) in setup().",
      "Then write HIGH to pin 13. Keep the resistor and LED connected in series.",
    ],
    solutionCode: steadyLed,
    solutionCircuit: ledCircuit,
    nextId: "uno-blink",
  },
  {
    id: "uno-blink",
    title: "Make an LED blink",
    status: "needs_review",
    board: "uno",
    idea: "A delay pauses a program for a time.",
    explanation:
      "loop() repeats its instructions while the board is running. Alternating the output state and waiting between changes creates a visible blink. delay(500) means 500 milliseconds, or half a second.",
    walkthrough: [
      "Set pin 13 to OUTPUT once in setup().",
      "Write HIGH, then wait 500 ms so the LED has time to appear on.",
      "Write LOW, wait another 500 ms, then let loop() start the sequence again. One full on/off cycle takes about one second.",
    ],
    example: "digitalWrite(13, HIGH);\ndelay(500);",
    task: ["Make pin 13 HIGH and LOW in turn.", "Wait about half a second after each change."],
    starterCode:
      "void setup() { pinMode(13, OUTPUT); }\nvoid loop() {\n  // Change the LED and wait\n}",
    starterCircuit: ledCircuit,
    tests: [
      { kind: "wiring-led", label: "LED is wired to pin 13", pin: "13" },
      {
        kind: "blink",
        label: "Pin 13 blinks about every 500 ms",
        pin: "13",
        highMs: 500,
        lowMs: 500,
        tolerancePct: 15,
        cycles: 2,
      },
    ],
    hints: [
      "Put the repeated steps in loop().",
      "Use digitalWrite with HIGH and LOW.",
      "Put delay(500) after both writes.",
    ],
    solutionCode: blink,
    solutionCircuit: ledCircuit,
    nextId: "uno-wiring",
  },
  {
    id: "uno-wiring",
    title: "Check the LED path",
    status: "needs_review",
    board: "uno",
    idea: "Electric current needs a complete path.",
    explanation:
      "Current needs a closed path. For this output circuit, trace from pin 13 through a resistor and the LED in the correct direction, then back to GND. A wire touching the wrong breadboard strip does not complete the path.",
    walkthrough: [
      "The LED's anode (+, commonly the longer leg) must face the positive side of the circuit; its cathode (-) faces the return path.",
      "Put the resistor in series with the LED so the same current passes through both parts. Its exact position before or after the LED does not matter in a simple series path.",
      "On this simulator's breadboard, holes a-e in one numbered column connect together; f-j connect separately. The centre trench separates the two groups.",
    ],
    example: "pin 13 → resistor → LED → GND",
    task: [
      "Use the circuit canvas to connect the LED and resistor to pin 13 and GND.",
      "Run the test to check the real wiring.",
    ],
    starterCode: steadyLed,
    starterCircuit: empty,
    tests: [
      { kind: "wiring-led", label: "LED follows pin 13", pin: "13" },
      { kind: "no-problems", label: "No circuit error" },
    ],
    hints: [
      "The long LED leg is positive.",
      "Put a 220 Ω resistor in the same path as the LED.",
      "Connect pin 13 to one side of the resistor path and the other LED leg to GND.",
    ],
    solutionCode: steadyLed,
    solutionCircuit: ledCircuit,
    nextId: "uno-button",
  },
  {
    id: "uno-button",
    title: "Read a button",
    status: "needs_review",
    board: "uno",
    idea: "An input pin can read a button.",
    explanation:
      "INPUT_PULLUP connects the input to a weak internal pull-up, so an open button reads HIGH. Pressing a button wired to GND connects the input to ground and makes it read LOW. This active-low logic is the reverse of the intuitive 'pressed means HIGH' assumption.",
    walkthrough: [
      "Configure pin 2 as INPUT_PULLUP and pin 13 as OUTPUT in setup().",
      "Read pin 2 with digitalRead(2). When the button is pressed, the result is LOW because the button connects the input to GND.",
      "Turn the LED on for LOW and off for HIGH. The challenge simulator presses and releases the modeled button during its checks.",
    ],
    example: "pinMode(2, INPUT_PULLUP);\nint pressed = digitalRead(2) == LOW;",
    task: [
      "Set pin 2 to INPUT_PULLUP.",
      "Use the button reading to switch the LED on only while pressed.",
    ],
    starterCode:
      "void setup() {\n  // Set the button and LED pins\n}\nvoid loop() {\n  // Read the button\n}",
    starterCircuit: buttonCircuit,
    tests: [
      { kind: "wiring-button", label: "Button changes pin 2", pin: "2" },
      { kind: "wiring-led", label: "LED follows pin 13", pin: "13" },
      {
        kind: "scenario",
        label: "Pressing the button changes the LED",
        steps: [
          { atMs: 20, expectPin: { pin: "13", level: 0 } },
          { atMs: 100, press: "2", expectPin: { pin: "13", level: 1 } },
          { atMs: 200, release: "2", expectPin: { pin: "13", level: 0 } },
        ],
      },
    ],
    hints: [
      "Set pin 2 to INPUT_PULLUP.",
      "A pressed pull-up button reads LOW.",
      "Write HIGH to pin 13 when the reading is LOW; otherwise write LOW.",
    ],
    solutionCode: `void setup() {\n  pinMode(2, INPUT_PULLUP);\n  pinMode(13, OUTPUT);\n}\nvoid loop() {\n  digitalWrite(13, digitalRead(2) == LOW ? HIGH : LOW);\n}`,
    solutionCircuit: buttonCircuit,
    nextId: "uno-pot-read",
  },
  {
    id: "uno-pot-read",
    title: "Read a potentiometer",
    status: "needs_review",
    board: "uno",
    idea: "An analog input can measure a changing voltage.",
    explanation:
      "A potentiometer has two end terminals and a movable middle contact called the wiper. Connecting the ends to GND and 5 V makes the wiper voltage change as the knob moves. The Uno's 10-bit ADC represents that voltage as an integer from 0 (near GND) to 1023 (near its reference voltage).",
    walkthrough: [
      "Connect one end of the potentiometer to GND, the other end to 5 V, and the middle wiper to A0.",
      "analogRead(A0) samples the wiper voltage and returns a number from 0 to 1023 on the Uno model.",
      "Serial.println(value) sends the result to the Serial Monitor so you can compare the value at different knob positions.",
    ],
    example: "int value = analogRead(A0);",
    task: ["Read the potentiometer on A0.", "Print the reading to Serial."],
    starterCode:
      "void setup() {\n  Serial.begin(9600);\n}\nvoid loop() {\n  // Read A0 and print it\n  delay(50);\n}",
    starterCircuit: potCircuit,
    tests: [
      { kind: "wiring-pot", label: "Potentiometer changes A0", pin: "A0" },
      {
        kind: "scenario",
        label: "Serial shows a low and high reading",
        steps: [
          { atMs: 0, pot: { pin: "A0", pos: 0.1 }, expectLastNumber: { min: 0, max: 250 } },
          { atMs: 100, pot: { pin: "A0", pos: 0.9 }, expectLastNumber: { min: 750, max: 1023 } },
        ],
      },
    ],
    hints: [
      "Start Serial with Serial.begin(9600).",
      "Use analogRead(A0).",
      "Print the value with Serial.println(value).",
    ],
    solutionCode: `void setup() { Serial.begin(9600); }\nvoid loop() {\n  int value = analogRead(A0);\n  Serial.println(value);\n  delay(50);\n}`,
    solutionCircuit: potCircuit,
    nextId: "uno-pwm",
  },
  {
    id: "uno-pwm",
    title: "Change LED brightness",
    status: "needs_review",
    board: "uno",
    idea: "PWM can make an LED look dimmer.",
    explanation:
      "Pulse-width modulation (PWM) rapidly switches a supported pin between LOW and HIGH. The duty cycle is the fraction of each cycle spent HIGH; the LED appears dimmer when that fraction is smaller. On the Uno, analogWrite uses values from 0 (off) to 255 (fully on); this is not a steady analog voltage.",
    walkthrough: [
      "analogRead(A0) produces 0-1023, while analogWrite(9, value) expects 0-255.",
      "map(value, 0, 1023, 0, 255) scales the potentiometer reading to the PWM range.",
      "Pin 9 is a PWM pin on the Uno. The circuit still needs the LED, series resistor, and GND return; the simulator displays a simplified average brightness.",
    ],
    example: "analogWrite(9, 128);",
    task: ["Read the potentiometer on A0.", "Use its value to set brightness on PWM pin 9."],
    starterCode:
      "void setup() { pinMode(9, OUTPUT); }\nvoid loop() {\n  // Read A0 and set PWM on pin 9\n}",
    starterCircuit: potCircuit,
    tests: [
      { kind: "wiring-pot", label: "Potentiometer changes A0", pin: "A0" },
      { kind: "wiring-led", label: "LED is controlled by PWM pin 9", pin: "9" },
      {
        kind: "scenario",
        label: "Knob changes PWM brightness",
        steps: [
          { atMs: 0, pot: { pin: "A0", pos: 0.2 }, expectPwm: { pin: "9", min: 30, max: 100 } },
          { atMs: 100, pot: { pin: "A0", pos: 0.8 }, expectPwm: { pin: "9", min: 150, max: 230 } },
        ],
      },
    ],
    hints: [
      "analogRead gives 0 to 1023; PWM uses 0 to 255.",
      "Use map to change one range into the other.",
      "Pass the mapped value to analogWrite(9, value).",
    ],
    solutionCode: `void setup() { pinMode(9, OUTPUT); }\nvoid loop() {\n  int value = analogRead(A0);\n  int brightness = map(value, 0, 1023, 0, 255);\n  analogWrite(9, brightness);\n  delay(10);\n}`,
    solutionCircuit: potCircuit,
    nextId: "uno-serial",
  },
  {
    id: "uno-serial",
    title: "Print a message",
    status: "needs_review",
    board: "uno",
    idea: "Serial sends text to the monitor.",
    explanation:
      "Serial is a data connection between the board and the computer's Serial Monitor. Start the connection with Serial.begin() before sending text. The simulator captures supported Serial output in its Serial panel; it does not connect to a physical USB device.",
    walkthrough: [
      "Serial.begin(9600) starts the simulated connection at a chosen baud rate. The simulator does not model real transmission speed.",
      'Serial.println("Ready") sends the word Ready and then a line break.',
      "Open the Serial panel to read the output. The challenge check looks for the expected text, not an exact program layout.",
    ],
    example: 'Serial.begin(9600);\nSerial.println("Hello");',
    task: ["Start Serial in setup().", "Print the words Ready to the monitor."],
    starterCode: "void setup() {\n  // Start Serial and print Ready\n}\nvoid loop() {}",
    starterCircuit: empty,
    tests: [
      { kind: "serial-includes", label: "Serial prints Ready", texts: ["Ready"], withinMs: 50 },
    ],
    hints: [
      "Put Serial.begin in setup().",
      "Use Serial.println to end the message with a new line.",
      'Print the text in quotation marks: "Ready".',
    ],
    solutionCode: `void setup() { Serial.begin(9600); Serial.println("Ready"); }\nvoid loop() {}`,
    solutionCircuit: empty,
    nextId: "uno-millis",
  },
  {
    id: "uno-millis",
    title: "Check time without delay",
    status: "needs_review",
    board: "uno",
    idea: "millis tells how long the program has run.",
    explanation:
      "millis() returns the number of milliseconds since the program started. Instead of blocking with delay(), store the last time an action happened and check whether at least 1000 ms have elapsed. Other loop work can continue between checks.",
    walkthrough: [
      "Keep a previous-time value and compare millis() - previousTime with 1000. Subtracting elapsed times is robust when the unsigned counter wraps around.",
      "When a second has elapsed, update previousTime, increase the count, and print it.",
      "The loop keeps running between updates, so it remains responsive. Avoid resetting previousTime on every loop iteration or the one-second condition will never be reached.",
    ],
    example: "if (millis() - last >= 1000) { last = millis(); }",
    task: ["Use millis() to print a count once each second.", "Do not use delay()."],
    starterCode:
      "unsigned long last = 0;\nvoid setup() { Serial.begin(9600); }\nvoid loop() {\n  // Check elapsed time without delay\n}",
    starterCircuit: empty,
    tests: [
      { kind: "no-delay", label: "Program does not use delay", runMs: 2500 },
      {
        kind: "serial-includes",
        label: "Serial prints a count",
        texts: ["1", "2"],
        withinMs: 2500,
      },
    ],
    hints: [
      "Store the previous time in an unsigned long.",
      "Compare millis() - last with 1000.",
      "When one second passed, update last and print the next count.",
    ],
    solutionCode: `unsigned long last = 0;\nint count = 0;\nvoid setup() { Serial.begin(9600); }\nvoid loop() {\n  if (millis() - last >= 1000) {\n    last = millis();\n    count++;\n    Serial.println(count);\n  }\n}`,
    solutionCircuit: empty,
    nextId: "uno-module-project",
  },
  {
    id: "uno-module-project",
    title: "Module project: two-light signal",
    status: "needs_review",
    board: "uno",
    idea: "Several outputs can follow a timed sequence.",
    project: true,
    explanation:
      "A signal sequence is a small state machine: at each stage, one LED is on while the other is off, then the program waits and moves to the next stage. Each LED needs its own output and series resistor. This classroom exercise is not a real traffic-control design.",
    walkthrough: [
      "Configure pins 12 and 13 as outputs. Trace each pin through its own resistor and LED to GND.",
      "For the first stage, set pin 13 HIGH and pin 12 LOW; for the second stage, swap those values.",
      "Place a delay after each stage. Because loop() repeats, the two states continue alternating; they do not represent real traffic-light timing or safety logic.",
    ],
    example: "Set both LED pins to OUTPUT, then change them in order.",
    task: [
      "Wire LEDs to pins 12 and 13, each with a resistor.",
      "Make them take turns: first pin 13, then pin 12.",
    ],
    starterCode:
      "void setup() {\n  // Set pins 12 and 13 as outputs\n}\nvoid loop() {\n  // Take turns with both lights\n}",
    starterCircuit: ledCircuit,
    tests: [
      {
        kind: "sequence",
        label: "Two outputs take turns",
        steps: [
          { pins: { "13": 1, "12": 0 }, ms: 100 },
          { pins: { "13": 0, "12": 1 }, ms: 100 },
        ],
      },
      { kind: "no-problems", label: "No circuit errors" },
    ],
    hints: [
      "Use pinMode for both pins.",
      "Write one pin HIGH while the other is LOW.",
      "Wait, swap the pin states, wait again, and let loop repeat.",
    ],
    solutionCode: `void setup() { pinMode(12, OUTPUT); pinMode(13, OUTPUT); }\nvoid loop() {\n  digitalWrite(13, HIGH); digitalWrite(12, LOW); delay(100);\n  digitalWrite(13, LOW); digitalWrite(12, HIGH); delay(100);\n}`,
    solutionCircuit: ledCircuit,
  },
];

export function findUnoChallenge(id: string): UnoChallenge | undefined {
  return UNO_CHALLENGES.find((challenge) => challenge.id === id);
}
