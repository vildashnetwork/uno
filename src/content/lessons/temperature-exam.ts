import type { Lesson } from "../types";

export const temperatureExamLessons: Lesson[] = [
  {
    id: "m11-temperature-plan",
    title: "Practical exam: turn the brief into a plan",
    status: "needs_review",
    blocks: [
      {
        t: "p",
        text: "Start by translating the written brief into inputs, processing, and outputs. In this system, the LM35 is the input, the Uno reads and converts its voltage before comparing the temperature with two limits, and the fan and heater are the outputs. A labelled block diagram and a clear algorithm make the later code and wiring easier to check.",
      },
      { t: "h", text: "Functional block diagram" },
      {
        t: "list",
        items: [
          "Temperature in the compartment → LM35 sensor → analog voltage on A0",
          "A0 reading → Arduino Uno: convert to °C and compare with 20°C and 30°C",
          "Uno pin 3 → fan relay/driver → cooling fan",
          "Uno pin 2 → heater relay/driver → heater",
        ],
      },
      { t: "h", text: "Write the algorithm before the code" },
      {
        t: "list",
        items: [
          "Start; configure pins 3 and 2 as outputs and switch both outputs off.",
          "Read the LM35 output on A0 and convert the reading to temperature in °C.",
          "If temperature is greater than 30°C, turn the fan on and the heater off.",
          "Otherwise, if temperature is less than 20°C, turn the heater on and the fan off.",
          "Otherwise (20°C through 30°C inclusive), turn both outputs off.",
          "Repeat the reading and decisions.",
        ],
      },
      { t: "h", text: "Worked example" },
      {
        t: "p",
        text: "At 32°C, the first test is true, so the fan is on and the heater is off. At 18°C, the first test is false and the second is true, so the heater is on and the fan is off. At exactly 20°C or 30°C, neither strict comparison matches, so both outputs are off.",
      },
      {
        t: "table",
        head: ["Temperature", "Fan", "Heater", "Decision"],
        rows: [
          ["T < 20°C", "OFF", "ON", "Heating"],
          ["20°C ≤ T ≤ 30°C", "OFF", "OFF", "Dead band"],
          ["T > 30°C", "ON", "OFF", "Cooling"],
        ],
      },
      {
        t: "note",
        text: "The paper's strict comparisons leave both outputs off at exactly 20°C and 30°C. Follow those stated conditions rather than changing them to >= or <=.",
      },
    ],
    glossary: [
      {
        term: "Dead band",
        meaning: "The interval between control thresholds where neither output is active.",
        language: "en",
      },
    ],
    quiz: [
      {
        q: "What should the outputs do at exactly 30°C under the stated rules?",
        options: ["Fan on", "Heater on", "Both off"],
        answer: 2,
        why: "The fan condition is greater than 30°C, not greater than or equal to 30°C.",
      },
      {
        q: "Which order best describes this controller?",
        options: [
          "Sensor input → Arduino decision → fan/heater outputs",
          "Fan output → sensor input → Arduino power",
          "Heater → computer monitor → A0",
        ],
        answer: 0,
        why: "The sensor provides input, the Uno processes it, and output pins control the loads through suitable drivers.",
      },
    ],
    challenge: null,
  },
  {
    id: "m11-lm35-reading",
    title: "Practical exam: read the LM35 with an Uno",
    status: "needs_review",
    blocks: [
      {
        t: "p",
        text: "The LM35 is an analog temperature sensor. Within its specified operating range, its output is approximately 10 millivolts per degree Celsius. The Uno's analog-to-digital converter samples the voltage at A0 and returns a number from 0 to 1023. Convert that number to volts, then use the LM35 scale to estimate °C.",
      },
      { t: "h", text: "Connect by signal, supply, and ground" },
      {
        t: "list",
        items: [
          "Connect the sensor supply and ground to the values required by the exact LM35 package and its datasheet.",
          "Connect the sensor's output pin to Arduino A0.",
          "Use a common signal ground where the circuit design requires it.",
          "Check the sensor's face, package, and datasheet for pin order; do not assume every three-pin part has the same layout.",
        ],
      },
      { t: "h", text: "Convert the analog reading" },
      {
        t: "code",
        code: "voltage = reading * (5.0 / 1023.0);  // Uno, default ~5 V reference\n temperatureC = voltage * 100.0;        // LM35: ~10 mV per °C",
      },
      { t: "h", text: "Worked example" },
      {
        t: "p",
        text: "For an ideal 25°C LM35 output, Vout is about 25 × 0.010 = 0.250 V. With a 5.0 V reference, the Uno reading is about (0.250 / 5.0) × 1023 = 51. The code converts that reading back to approximately 0.249 V and 24.9°C; real readings vary with the actual reference, sensor accuracy, wiring, and electrical noise.",
      },
      {
        t: "note",
        text: "The 5.0 V conversion assumes a standard Uno R3 using its default analog reference. A different board, reference setting, or measured supply voltage requires a different conversion. Use the exact sensor datasheet for its supply and temperature limits.",
      },
      {
        t: "note",
        text: "An LM35 and a TMP36 are not interchangeable in the formula: a TMP36 has a 500 mV offset, while the LM35's Celsius output is approximately 10 mV per °C. Do not copy a formula for the wrong sensor.",
      },
    ],
    glossary: [
      {
        term: "ADC",
        meaning: "Analog-to-Digital Converter: circuitry that represents a measured voltage as a number.",
        language: "en",
      },
      {
        term: "Reference voltage",
        meaning: "The voltage range an analog-to-digital conversion uses to interpret its reading.",
        language: "en",
      },
    ],
    quiz: [
      {
        q: "What is the nominal LM35 output at 25°C?",
        options: ["About 0.25 V", "About 2.5 V", "About 25 V"],
        answer: 0,
        why: "At approximately 10 mV per °C, 25°C corresponds to about 250 mV.",
      },
      {
        q: "Where should the LM35 output signal go in this exam circuit?",
        options: ["A0", "Pin 13 only", "The USB connector"],
        answer: 0,
        why: "A0 is the analog input used to read the sensor voltage.",
      },
    ],
    challenge: null,
  },
  {
    id: "m11-temperature-code",
    title: "Practical exam: write the temperature-control sketch",
    status: "needs_review",
    blocks: [
      {
        t: "p",
        text: "A reliable sketch separates one-time pin setup from the repeated control cycle. In setup(), configure the fan output on pin 3 and heater output on pin 2. In loop(), read A0, convert the LM35 voltage to °C, choose exactly one operating state, and write both outputs on every pass so an old state cannot accidentally remain active.",
      },
      { t: "h", text: "Worked example" },
      {
        t: "code",
        code: `const byte sensorPin = A0;
const byte fanPin = 3;
const byte heaterPin = 2;

void setup() {
  digitalWrite(fanPin, LOW);
  digitalWrite(heaterPin, LOW);
  pinMode(fanPin, OUTPUT);
  pinMode(heaterPin, OUTPUT);
}

void loop() {
  int reading = analogRead(sensorPin);
  float voltage = reading * (5.0 / 1023.0);
  float temperatureC = voltage * 100.0;

  if (temperatureC > 30.0) {
    digitalWrite(fanPin, HIGH);
    digitalWrite(heaterPin, LOW);
  } else if (temperatureC < 20.0) {
    digitalWrite(fanPin, LOW);
    digitalWrite(heaterPin, HIGH);
  } else {
    digitalWrite(fanPin, LOW);
    digitalWrite(heaterPin, LOW);
  }

  delay(500);
}`,
      },
      {
        t: "p",
        text: "The first condition handles temperatures above 30°C. The else-if handles temperatures below 20°C only when the first condition was false. The final else covers every value from 20°C through 30°C, including both boundaries. This makes the fan and heater mutually exclusive and gives a clear output state for every reading.",
      },
      {
        t: "list",
        items: [
          "const byte gives each pin a readable name.",
          "analogRead(A0) returns an Uno ADC value from 0 to 1023.",
          "The temperature calculation assumes a 5.0 V analog reference and an LM35.",
          "HIGH means active in this example because the paper specifies logic 1 to switch an output on.",
          "delay(500) pauses briefly between readings; loop() then repeats.",
        ],
      },
      {
        t: "note",
        text: "This code assumes active-HIGH relay/driver inputs, as stated in the paper. Some relay modules are active-LOW; check the module documentation and verify its logic using a safe low-voltage test before connecting any load.",
      },
      {
        t: "note",
        text: "A fan or heater must never be powered directly from an Arduino pin. Use a correctly rated isolated driver designed for the load. The paper lists 220 V AC equipment: mains wiring and testing must be done only by a qualified, authorized person using approved equipment. For student practice, use low-voltage indicator LEDs or a supervised safe simulator instead.",
      },
    ],
    glossary: [
      {
        term: "Active-HIGH",
        meaning: "A control input is on when the signal is HIGH.",
        language: "en",
      },
      {
        term: "Mutually exclusive",
        meaning: "Two outputs are arranged so they cannot be on at the same time.",
        language: "en",
      },
    ],
    quiz: [
      {
        q: "Which test turns on the fan according to the paper?",
        options: ["temperatureC > 30.0", "temperatureC < 20.0", "temperatureC == 20.0"],
        answer: 0,
        why: "The fan is on only when the measured temperature is greater than 30°C.",
      },
      {
        q: "Why does the sketch write both outputs in every branch?",
        options: [
          "To ensure the unused load is switched off",
          "To make analogRead return 1023",
          "To avoid declaring a pin",
        ],
        answer: 0,
        why: "Explicitly setting both outputs prevents the previous state from being left on.",
      },
    ],
    challenge: null,
  },
  {
    id: "m11-temperature-workshop",
    title: "Practical exam: build, test, observe, report",
    status: "needs_review",
    blocks: [
      {
        t: "p",
        text: "The paper gives 30 marks for classroom planning and 70 marks for workshop implementation and reporting. Treat those as two linked phases: first prepare a diagram, algorithm, materials list, and code; then get the wiring checked, verify and upload the sketch, test the three temperature regions, record observations, and write a clear report.",
      },
      { t: "h", text: "Materials to identify and check" },
      {
        t: "list",
        items: [
          "Arduino Uno and USB cable",
          "LM35 temperature sensor, identified by its exact package and datasheet",
          "Wiring board and jumper wires",
          "Fan and heater/bulb, only as specified and supervised by the workshop",
          "Two correctly rated, isolated relay/driver channels, if required by the loads",
          "A safe low-voltage substitute, such as indicator LEDs, for classroom code tests",
        ],
      },
      { t: "h", text: "Safe implementation and upload sequence" },
      {
        t: "list",
        items: [
          "Check the circuit drawing and component pin labels; leave all load power disconnected.",
          "Wire the sensor signal to A0 and the control inputs to pins 3 and 2 as specified.",
          "Ask the instructor/jury to check the low-voltage control wiring before powering it.",
          "Select the correct board and port in Arduino IDE; verify the sketch and fix compiler errors.",
          "Upload only after the wiring and output logic have been checked.",
          "Test output states with safe indicators before any real load is considered.",
        ],
      },
      { t: "h", text: "Worked example" },
      {
        t: "table",
        head: ["Temperature", "Fan", "Heater", "Remark"],
        rows: [
          ["20°C ≤ T ≤ 30°C", "OFF", "OFF", "Dead band"],
          ["T < 20°C", "OFF", "ON", "Heating"],
          ["T > 30°C", "ON", "OFF", "Cooling"],
        ],
      },
      {
        t: "p",
        text: "At an observed 18°C, record fan OFF, heater ON, and the remark Heating. Repeat safely in the middle and upper bands. Do not claim a result you did not observe; if the sensor reading is unstable or a relay behaves differently than expected, record the issue and check the wiring, reference voltage, and relay input logic with the instructor.",
      },
      { t: "h", text: "A complete practical report" },
      {
        t: "list",
        items: [
          "Title and objective: state what the system is intended to control.",
          "Materials: list the actual board, sensor, drivers, loads, and wiring used.",
          "Principle: explain the LM35 input, Uno processing, thresholds, and outputs.",
          "Diagram and algorithm: label the signal path and show the decision steps.",
          "Procedure: describe checked wiring, verification, upload, and safe tests.",
          "Results: include the completed observation table with measured values.",
          "Discussion: explain whether results matched the three expected output states and note any limitations.",
          "Conclusion: say whether the objective was achieved, based on the recorded results.",
        ],
      },
      {
        t: "note",
        text: "The paper's fan is listed as 220 V AC. Never let students wire or handle mains voltage. Mains equipment requires qualified, authorized personnel, an appropriately rated and enclosed installation, and local electrical safety procedures. A relay board alone does not make a circuit safe.",
      },
      {
        t: "note",
        text: "The paper mentions two correction attempts for code and operation. Use each attempt methodically: observe the symptom, check one likely cause at a time, change the code or wiring only with approval, and retest the same temperature band.",
      },
    ],
    glossary: [
      {
        term: "Verification",
        meaning: "Checking that a sketch compiles without errors before uploading it.",
        language: "en",
      },
      {
        term: "Observation",
        meaning: "A result actually seen or measured during a test.",
        language: "en",
      },
    ],
    quiz: [
      {
        q: "Which output state should be recorded for 25°C?",
        options: ["Fan OFF, heater OFF", "Fan ON, heater OFF", "Fan OFF, heater ON"],
        answer: 0,
        why: "25°C is inside the inclusive 20–30°C band, where both outputs are off.",
      },
      {
        q: "When should the full practical results be written in the report?",
        options: [
          "After testing, using actual observations",
          "Before the circuit is tested, by guessing",
          "Only if the system fails",
        ],
        answer: 0,
        why: "The results section should report observations actually made during the test.",
      },
    ],
    challenge: null,
  },
];
