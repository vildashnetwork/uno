import type { Lesson, ModuleInfo } from "../types";
import { temperatureExamLessons } from "./temperature-exam";

type Topic = {
  id: string;
  title: string;
  idea: string;
  example: string;
  word: string;
  meaning: string;
  question: string;
  options: [string, string, string];
  answer: number;
  why: string;
  note?: string;
  code?: string;
  steps?: string[];
};

const topics: Record<string, Topic[]> = {
  m2: [
    {
      id: "voltage",
      title: "Voltage: electrical push",
      idea: "Voltage is the push that can move electric charge around a circuit. It is measured in volts (V). A 5 V supply is not the same as a current limit. Always check the part's voltage needs.",
      example:
        "In a 5 V LED circuit, the supply provides a difference in electrical potential around the loop. The LED and resistor share that voltage; the resistor must be chosen so the current stays within the LED and pin limits.",
      word: "Voltage",
      meaning: "Electrical push between two points, measured in volts.",
      question: "What unit measures voltage?",
      options: ["Volts", "Ohms", "Metres"],
      answer: 0,
      why: "Voltage is measured in volts (V).",
    },
    {
      id: "current",
      title: "Current: moving charge",
      idea: "Current is the flow of electric charge. It is measured in amperes (A), often written as milliamperes (mA). A part needs a complete path for current to flow.",
      example:
        "In a simple series path through one resistor and one LED, the same current passes through both parts. If the path is open at a wire or switch, the current stops.",
      word: "Current",
      meaning: "Flow of electric charge, measured in amperes.",
      question: "What does current describe?",
      options: ["Flow of electric charge", "The board's program", "A wire's colour"],
      answer: 0,
      why: "Current is the flow of electric charge.",
    },
    {
      id: "resistance-ohms-law",
      title: "Resistance and Ohm's law",
      idea: "Resistance makes current harder to flow. It is measured in ohms (Ω). For a simple resistor, Ohm's law says voltage equals current times resistance: V = I × R. Use the same units in a calculation.",
      example:
        "If a 220 Ω resistor has 3 V across it, Ohm's law gives I = V/R = 3/220 A, about 13.6 mA. The voltage in this calculation is the voltage across the resistor, not automatically the full supply voltage.",
      word: "Resistance",
      meaning: "How much a part opposes current, measured in ohms.",
      question: "In V = I × R, what does R mean?",
      options: ["Resistance", "Rotation", "Reset"],
      answer: 0,
      why: "R stands for resistance.",
    },
    {
      id: "resistor-colours",
      title: "Resistor colour bands",
      idea: "Many resistors show their value with coloured bands. A band has a number, a multiplier, or a tolerance. Read the resistor chart for the exact part. Do not guess a value from a blurry band.",
      example:
        "For a four-band brown-black-red-gold resistor, brown and black are digits 1 and 0, red multiplies by 100, and gold indicates ±5% tolerance: 10 × 100 = 1,000 Ω.",
      word: "Tolerance",
      meaning: "The allowed small difference between a part's marked value and its real value.",
      question: "What should you do if resistor bands are hard to read?",
      options: [
        "Check with a meter or teacher",
        "Guess and connect it to 5 V",
        "Remove all resistors",
      ],
      answer: 0,
      why: "Check the value safely instead of guessing.",
    },
    {
      id: "breadboard",
      title: "How a breadboard joins holes",
      idea: "A breadboard lets you try circuits without soldering. Groups of holes inside are joined by metal strips. The centre gap separates the two sides. Power rails may be split; check the board before using them.",
      example:
        "On a common board, holes a10 through e10 share one connection, while f10 through j10 share another. A chip leg placed across the centre gap can therefore keep the two sides separate.",
      word: "Breadboard",
      meaning: "A board with joined holes for building test circuits without soldering.",
      question: "Why is there a gap in the middle of many breadboards?",
      options: ["To separate the two groups of holes", "To store the program", "To make 5 V"],
      answer: 0,
      why: "The gap separates the two terminal strips.",
    },
    {
      id: "led-diode",
      title: "LEDs and diodes",
      idea: "A diode lets current pass mainly one way. An LED is a diode that gives light. The long leg is often the positive leg, but check the part. Use a current-limiting resistor with an LED.",
      example:
        "If an LED is reversed in a low-voltage circuit, it normally stays dark because it blocks current in that direction. Reversing it does not remove the need for a series resistor.",
      word: "Diode",
      meaning: "An electronic part that allows current to pass mainly in one direction.",
      question: "What extra thing does an LED do compared with a plain diode?",
      options: ["It gives light", "It stores a sketch", "It measures distance"],
      answer: 0,
      why: "LED means light-emitting diode.",
    },
    {
      id: "capacitor-transistor-safety",
      title: "Capacitors, transistors and safety",
      idea: "A capacitor stores a small amount of electrical energy. A transistor can act like a switch or signal control. Some capacitors have polarity. Disconnect power before changing wires. Never connect a motor straight to an Uno pin.",
      example:
        "A microcontroller pin can control a transistor's input, while the transistor switches a separately powered load. The load's current does not pass through the GPIO pin, but the driver and wiring must still be correctly rated.",
      word: "Transistor",
      meaning: "A part that can control a larger current using a smaller signal.",
      question: "Should a motor be connected straight to an Uno pin?",
      options: ["No; use a suitable driver circuit", "Yes, always", "Only with no wires"],
      answer: 0,
      why: "A motor can need more current than a pin can safely provide.",
    },
  ],
  m3: [
    {
      id: "uno-board",
      title: "Arduino Uno R3: board overview",
      idea: "The Arduino Uno R3 is a development board built around an ATmega328P microcontroller. Its headers expose digital pins, analog inputs, power connections and communication signals. USB connects the board to a computer for programming and serial communication; the reset button restarts the running program.",
      example:
        "A beginner can upload a sketch over USB, use a digital pin to control an LED, and read a potentiometer through an analog input. The board helps connect to the chip; it is not itself a sensor or motor driver.",
      word: "Development board",
      meaning: "A board that makes it easier to connect and program a microcontroller.",
      question: "Which microcontroller is listed for the Uno R3?",
      options: ["ATmega328P", "ATmega2560", "ESP32"],
      answer: 0,
      why: "The Uno R3 uses the ATmega328P.",
      note: "Uno boards and clones can differ. Identify the exact model and check its documentation before wiring or relying on a pin specification.",
    },
    {
      id: "uno-programming",
      title: "Program the Arduino Uno",
      idea: "An Arduino sketch is a C/C++ program for a board. Write the instructions, verify that the sketch compiles, choose the correct Uno board and port, then upload it over USB. setup() runs once after reset; loop() repeats while the board has power.",
      example:
        "This first sketch blinks the Uno's built-in LED on pin 13. The simulator can run this supported sketch and show its output; uploading from Arduino IDE requires a connected physical Uno.",
      code: `const int LED_PIN = 13;

void setup() {
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  digitalWrite(LED_PIN, HIGH);
  delay(500);
  digitalWrite(LED_PIN, LOW);
  delay(500);
}`,
      steps: [
        "Install and open Arduino IDE 2, then connect the Uno with a data-capable USB cable.",
        "Choose the matching Arduino Uno board in Tools > Board. Select the connected serial port in Tools > Port.",
        "Paste the sketch and select Verify. Read the first reported error and its line number if it does not compile.",
        "Select Upload and wait for the IDE to report that uploading is complete.",
        "Observe the built-in LED blinking. If no port appears, check the USB cable, board connection, and the board maker's driver instructions.",
      ],
      word: "Upload",
      meaning: "Transfer a compiled sketch from the computer to a microcontroller board.",
      question: "Which Arduino function repeats while the board is running?",
      options: ["loop()", "setup()", "pinMode()"],
      answer: 0,
      why: "After setup() runs once, Arduino repeatedly calls loop().",
      note: "Select the exact board and port before uploading. The in-browser Circuit Class simulator is a teaching model; it does not upload code to physical hardware.",
    },
    {
      id: "uno-pins-power",
      title: "Uno pins and safe power",
      idea: "Digital pins read or send LOW and HIGH signals. Analog inputs measure voltage and use an ADC to produce a number. The standard Uno R3 uses 5 V logic and a 10-bit ADC; its pins are for signals, not for powering motors.",
      example:
        "A potentiometer wiper connected to A0 can give readings from near 0 to near 1023 as its voltage moves across the ADC range. A motor connected to that same pin is not a valid use: the pin is a signal input, not a motor supply.",
      word: "Logic level",
      meaning: "The voltage range a board uses to represent digital signals.",
      question: "What does an analog input do?",
      options: ["Measures a changing voltage", "Moves a motor by itself", "Stores a program"],
      answer: 0,
      why: "An analog input measures voltage for the ADC.",
      note: "Check the exact board's logic voltage and pin limits. Never assume a pin can safely supply the current a motor or other load needs.",
    },
    {
      id: "uno-pwm-serial-buses",
      title: "Uno PWM, Serial, I2C and SPI pins",
      idea: "The Uno pin profile marks PWM on 3, 5, 6, 9, 10 and 11. PWM can make an LED appear dimmer. Pins 0 and 1 are used by hardware Serial. I2C and SPI share pins with other functions. Check the official pinout before wiring several devices.",
      example:
        "Use pin 9 with analogWrite(9, 64) for a low PWM duty cycle; the pin rapidly switches rather than producing a steady 0.25 V. If you also use Serial, leave pins 0 and 1 free for its receive and transmit signals.",
      word: "PWM",
      meaning: "A fast on/off signal that can control the apparent brightness of an LED.",
      question: "Which set is marked PWM in this course's Uno profile?",
      options: ["3, 5, 6, 9, 10, 11", "0, 1, 2, 4, 7, 8", "A0 to A5 only"],
      answer: 0,
      why: "The Uno pin profile lists PWM on 3, 5, 6, 9, 10 and 11.",
      note: "Pin functions are printed on the board and listed in its pinout. Some pins have shared or alternate functions.",
    },
    {
      id: "uno-led-resistor",
      title: "Uno project part: LED and resistor",
      idea: "An LED needs a resistor in series to limit current. A series path carries the same current through each part. Match the LED direction and resistor value to the circuit design. Disconnect power before changing wires.",
      example:
        "A safe low-voltage example is a GPIO output, a calculated resistor, an LED in its forward direction, and a return to GND. Moving the resistor before or after the LED in the same series path still limits the same current.",
      word: "Series",
      meaning: "Parts connected one after another in a single current path.",
      question: "Why add a resistor with an LED?",
      options: ["To limit current", "To increase the program size", "To connect to WiFi"],
      answer: 0,
      why: "The resistor limits current through the LED.",
    },
    {
      id: "uno-button-pot",
      title: "Uno project parts: button and potentiometer",
      idea: "A button can make or break a connection when pressed. A potentiometer is an adjustable resistor with a middle contact called a wiper. Use the wiper as a changing voltage for an analog input. Check the pin connections before powering the board.",
      example:
        "Wire the potentiometer's end terminals to 5 V and GND, and its wiper to A0; turning the knob changes the ADC reading. A button can connect an input to GND when pressed if the sketch uses INPUT_PULLUP.",
      word: "Wiper",
      meaning: "The moving middle contact of a potentiometer.",
      question: "Which potentiometer leg gives the changing middle voltage?",
      options: ["The wiper", "The board's reset pin", "The USB shell"],
      answer: 0,
      why: "The wiper is the middle contact.",
    },
    {
      id: "uno-actuators",
      title: "Uno project parts: servo, relay and motors",
      idea: "A servo moves to a requested position. A relay is an electrically controlled switch. Motors and many servos need more current than an Uno pin can supply. Use a suitable driver and power plan. Keep grounds connected when the circuit design requires it. Do not connect a motor directly to a pin.",
      example:
        "A GPIO can send a control signal to a motor-driver input, while a separate supply provides motor current. The driver, motor voltage, current, and shared-ground needs must match the specific parts.",
      word: "Driver",
      meaning:
        "A circuit that lets a small control signal safely operate a part that needs more power.",
      question: "How should a motor be driven?",
      options: [
        "With a suitable driver circuit",
        "Directly from a GPIO pin",
        "By removing its wires",
      ],
      answer: 0,
      why: "A driver handles the motor's power needs.",
      note: "The lesson has visual servo, relay, and motor-driver models; they do not represent real current or actuator behavior. These parts have different voltage and current needs. Use the exact part's datasheet and a suitable driver circuit.",
    },
    {
      id: "uno-sensors-ultrasonic-water",
      title: "Uno project parts: ultrasonic and water sensors",
      idea: "An HC-SR04-style ultrasonic module sends sound and measures its return time to estimate distance. The lesson has a simplified interactive distance model, not a live sensor or a calibrated measurement. A water sensor gives a signal that depends on its design and wetness; it is not modeled. Check its output voltage and instructions. Some exposed water sensor boards can corrode.",
      example:
        "An ultrasonic sensor can send a pulse and measure the echo time, then estimate distance from the round-trip travel time. A classroom slider or diagram cannot account for target shape, surface, temperature, or a real sensor's timing errors.",
      word: "Ultrasonic",
      meaning: "Sound above the range people can hear.",
      question: "What does the ultrasonic lesson simulation represent?",
      options: [
        "A simplified distance model, not a live sensor reading",
        "A calibrated reading from a real HC-SR04",
        "A water sensor measurement",
      ],
      answer: 0,
      why: "The distance slider is an illustrative model; it is not connected to sensor hardware.",
      note: "Check each sensor's pinout and output voltage. Keep water away from powered electronics, and disconnect power before changing connections.",
    },
    {
      id: "uno-more-sensors",
      title: "Other Uno sensors: light, heat and movement",
      idea: "An LDR changes resistance with light, and the simulator provides simplified LDR and LM35 models. Other temperature and motion modules may have different wiring and output rules; many are not simulated here. Read the exact part data sheet and do not assume every sensor can connect directly to every pin.",
      example:
        "An LDR can be paired with a fixed resistor as a voltage divider; the midpoint voltage changes as the light level changes. A real motion or temperature module may instead provide a digital signal, so its pinout and output voltage matter.",
      word: "Data sheet",
      meaning: "A maker's document that explains a part's pins, limits and use.",
      question: "Where should you check a sensor's voltage limits?",
      options: ["Its data sheet", "A random pin label", "The LED colour"],
      answer: 0,
      why: "The data sheet describes the real part.",
      note: "Sensor modules differ in pinout and output voltage. Check the markings and documentation for the exact module.",
    },
    {
      id: "uno-displays-comms",
      title: "Uno project parts: displays and communication",
      idea: "A display shows information. I2C and SPI are ways to send data between parts. This lesson includes an interactive display model; it does not run display libraries or communicate with hardware. Modules may use different supply voltages and pin layouts. Check the module label and data sheet.",
      example:
        "An I2C display shares SDA and SCL with other I2C devices, but each device needs a usable address and compatible voltage. A module that looks similar may have a different controller or pin order.",
      word: "I2C",
      meaning: "A two-signal-wire method for parts to exchange data, plus power and ground.",
      question: "What should you check before wiring a display module?",
      options: [
        "Its voltage and pin layout",
        "Only its colour",
        "Nothing; every module is identical",
      ],
      answer: 0,
      why: "Modules can have different voltage and pin requirements.",
      note: "Display modules can differ in supply voltage, pin layout, and I2C address. Check the exact module before connecting it.",
    },
  ],
  m4: [
    {
      id: "algorithm-flowchart",
      title: "Algorithms and flowcharts",
      idea: "An algorithm is a clear list of steps to solve a problem. A flowchart draws those steps and choices with shapes and arrows. Plan the steps before writing code.",
      example:
        "For a button-controlled light, write: read the button; if it is pressed, turn the LED on; otherwise, turn it off. A flowchart makes the decision point visible before you translate it into if/else code.",
      word: "Algorithm",
      meaning: "A clear set of steps for solving a problem.",
      question: "What is an algorithm?",
      options: ["A set of steps", "A type of sensor", "A power rail"],
      answer: 0,
      why: "An algorithm is a set of steps.",
    },
    {
      id: "setup-loop",
      title: "setup() and loop()",
      idea: "Arduino sketches use setup() once when the board starts and loop() again and again. Put one-time setup, such as pinMode, in setup(). Put repeated actions in loop().",
      example:
        "Set an LED pin to OUTPUT in setup(). Put the instructions that turn it on, wait, turn it off, and wait again in loop() so the blink sequence repeats.",
      word: "Sketch",
      meaning: "A program written for an Arduino board.",
      question: "Which function repeats?",
      options: ["loop()", "setup()", "reset()"],
      answer: 0,
      why: "The board repeats loop().",
    },
    {
      id: "syntax-errors",
      title: "Find simple code mistakes",
      idea: "A syntax error means the code breaks a writing rule. A missing semicolon is a common example. Read the line number in the error message, then check that line and the line before it.",
      example:
        "If the line `pinMode(13, OUTPUT)` has no semicolon, the parser may report that line or the next one. Add the semicolon, then rerun before changing unrelated code.",
      word: "Syntax",
      meaning: "The writing rules of a programming language.",
      question: "What should you check when an error gives a line number?",
      options: ["That line and nearby punctuation", "Only the board colour", "The internet speed"],
      answer: 0,
      why: "The error line helps locate the code problem.",
    },
    {
      id: "variables-types",
      title: "Variables and data types",
      idea: "A variable is a named place for a value. Its data type tells the program how to interpret that value, such as a whole number or a true/false state. Types also have limits, so choose one that can hold every value your program may need.",
      example:
        "Store an Uno analogRead(A0) result in an int because the reading is a whole number from 0 to 1023. Store elapsed millis() time in an unsigned long so the value can grow beyond the signed 16-bit int range.",
      word: "Variable",
      meaning: "A named place that holds a value while a program runs.",
      question: "What does a data type tell you?",
      options: ["What kind of value a variable holds", "Which wire is red", "The board's age"],
      answer: 0,
      why: "A type describes the kind of value.",
      note: "Type sizes can depend on the board and compiler. Check the selected platform's reference when a calculation depends on a specific range.",
    },
    {
      id: "operators",
      title: "Operators and decisions",
      idea: "Operators do work with values. For example, + adds and == checks whether two values match. if and else let a program choose what to do. Use == to compare; = stores a value.",
      example:
        "Use `if (reading > 500)` to compare a sensor reading with a threshold. Use `reading = 500` to assign a value; replacing `>` with `=` changes the value instead of testing it.",
      word: "Operator",
      meaning: "A sign or word that performs an action on values.",
      question: "Which symbol checks if two values are equal?",
      options: ["==", "=", "+"],
      answer: 0,
      why: "Two equals signs compare values.",
    },
    {
      id: "loops",
      title: "Repeat work with loops",
      idea: "A loop repeats instructions. A for loop is useful when you know how many repeats you need. A while loop repeats while a condition is true. Make sure a loop can stop when needed.",
      example:
        "A for loop can print five readings using a counter from 0 to 4. A while loop can keep checking a condition, but that condition must eventually change or the program can stay in the loop.",
      word: "Loop",
      meaning: "Code that repeats instructions.",
      question: "What must a loop have to avoid running forever by mistake?",
      options: ["A way for its condition to become false", "A brighter LED", "An extra battery"],
      answer: 0,
      why: "A changing condition can let a loop end.",
    },
    {
      id: "arrays-functions",
      title: "Arrays and functions",
      idea: "An array keeps several values under one name, like numbered boxes. A function is a named group of steps you can use again. Keep each function focused on one job.",
      example:
        "Store three LED pin numbers in an array, then use a function such as `setAllOff()` to turn them off together. Array positions start at 0, so three elements use indexes 0, 1, and 2.",
      word: "Array",
      meaning: "A numbered group of values with one shared name.",
      question: "Why use a function?",
      options: ["To group steps that do one job", "To power the board", "To replace every wire"],
      answer: 0,
      why: "Functions organise reusable steps.",
    },
    {
      id: "serial-millis",
      title: "Serial and millis()",
      idea: "Serial sends messages to a computer or monitor. millis() reports time since the program started. It can help a program check time while still doing other work. The app interpreter supports basic Serial and millis functions.",
      example:
        "Print a sensor value every second by checking whether `millis() - lastPrint >= 1000`, updating `lastPrint`, and printing only when that condition is true. The main loop can still read a button between printouts.",
      word: "Serial",
      meaning: "A method for sending and receiving data one bit after another.",
      question: "What does millis() report?",
      options: ["Time since the program started", "The number of LEDs", "The board voltage"],
      answer: 0,
      why: "millis() gives elapsed time in milliseconds.",
    },
  ],
  m5: [
    {
      id: "digital-io",
      title: "Digital input and output",
      idea: "A digital input reads LOW or HIGH. A digital output sets LOW or HIGH. Set the pin mode before using the pin. A floating input has no stable connection and may read unpredictably on real hardware.",
      example:
        "Configure pin 13 as OUTPUT before setting it HIGH to light a correctly wired LED. Configure a button pin as INPUT_PULLUP and remember that a pressed button connected to GND reads LOW.",
      word: "Digital signal",
      meaning: "A signal with two main states, LOW and HIGH.",
      question: "How many main states does a digital signal have?",
      options: ["Two", "Ten thousand", "None"],
      answer: 0,
      why: "Digital signals use LOW and HIGH.",
    },
    {
      id: "analog-adc",
      title: "Analog inputs and ADC",
      idea: "An analog input measures a voltage. The ADC turns it into a number. The Uno profile uses a 10-bit reading from 0 to 1023. A potentiometer can provide a changing voltage when wired correctly.",
      example:
        "If a potentiometer wiper is near half the Uno's reference voltage, analogRead may be near 512. The simulator estimates this reading from the modeled voltage; real ADC readings can vary.",
      word: "ADC",
      meaning: "A converter that changes an analog voltage into a number.",
      question: "What is the Uno ADC range used in this course?",
      options: ["0–1023", "0–255", "0–4095"],
      answer: 0,
      why: "The 10-bit Uno ADC range is 0–1023.",
      note: "ADC range and reference voltage depend on the board and its configuration. Check those details before converting readings into physical units.",
    },
    {
      id: "pwm-debounce",
      title: "PWM and button bounce",
      idea: "PWM is a fast repeating on/off signal used for apparent brightness or speed control. Button contacts can make several quick changes when pressed. Debouncing means ignoring those extra changes. Do not use a PWM pin as a true analog voltage output.",
      example:
        "analogWrite(9, 64) requests a lower duty cycle than analogWrite(9, 192), so an LED may appear dimmer at 64. If a button reports several quick presses, software can accept the first change and ignore further changes briefly.",
      word: "Debouncing",
      meaning: "Filtering fast unwanted changes from a physical button press.",
      question: "What is button debouncing for?",
      options: [
        "Ignoring extra fast contact changes",
        "Making the board connect to WiFi",
        "Saving a program",
      ],
      answer: 0,
      why: "A real button may briefly change several times when pressed.",
    },
  ],
  m6: [
    {
      id: "button-pot-sensors",
      title: "Button and potentiometer sensors",
      idea: "A button reports a pressed or released state. A potentiometer gives a changing voltage from its wiper. Check whether the program uses INPUT_PULLUP, because that reverses the usual pressed logic.",
      example:
        "With INPUT_PULLUP, an open button reads HIGH and a pressed button wired to GND reads LOW. With a potentiometer between GND and 5 V, its middle contact gives an adjustable analog voltage.",
      word: "INPUT_PULLUP",
      meaning: "A pin mode that uses a small internal pull-up so an open input reads HIGH.",
      question: "With INPUT_PULLUP wired to ground by a button, what does a pressed button read?",
      options: ["LOW", "HIGH always", "1023"],
      answer: 0,
      why: "Pressing connects the input to ground.",
    },
    {
      id: "ldr-temperature",
      title: "Light and temperature sensors",
      idea: "An LDR changes resistance as light changes. A temperature sensor turns heat into a voltage or digital reading, depending on its model. Use the data sheet to identify each pin and its range.",
      example:
        "An LDR plus a fixed resistor can make a voltage divider whose midpoint changes with light. An LM35 is an analog example: its output is approximately 10 mV per degree Celsius when used within its specified supply and measurement range.",
      word: "LDR",
      meaning: "A light-dependent resistor that changes resistance with light.",
      question: "What does an LDR respond to?",
      options: ["Light", "Sound above hearing", "A program loop"],
      answer: 0,
      why: "LDR means light-dependent resistor.",
      note: "Read the sensor's datasheet and wiring guide; breakout boards can add components that change how the sensor connects.",
    },
    {
      id: "distance-motion",
      title: "Distance and motion sensors",
      idea: "An ultrasonic sensor estimates distance from sound travel time. A simplified interactive lesson model illustrates this estimate but does not read hardware. A PIR sensor notices changes in infrared heat, often from moving people. Their output timing and voltage depend on the exact model.",
      example:
        "An ultrasonic module can report a nearby wall from the time between sending and receiving a sound pulse. A PIR module instead signals a change in its field of view; it does not measure exact distance.",
      word: "PIR sensor",
      meaning: "A sensor that can detect changes in infrared heat, often caused by movement.",
      question: "Does the ultrasonic lesson model read a real sensor?",
      options: [
        "No, it is an illustrative distance model",
        "Yes, it is a calibrated hardware reading",
        "Yes, every sensor is modeled exactly",
      ],
      answer: 0,
      why: "The interactive distance estimate is not connected to a physical sensor.",
      note: "Sensor modules differ. Verify the pin labels and voltage limits for the exact part before powering it.",
    },
    {
      id: "soil-gas-joystick-keypad",
      title: "Soil, gas, joystick and keypad sensors",
      idea: "Soil and gas modules may give analog or digital outputs. A joystick often has two changing voltages and a button. A keypad uses rows and columns. Check the model's wiring guide. These devices are not simulated here.",
      example:
        "A joystick can provide one analog reading for left-right movement and another for up-down, plus a digital button input. A matrix keypad scans rows and columns to identify which switch is pressed.",
      word: "Keypad matrix",
      meaning: "Buttons arranged in rows and columns so fewer pins can read many keys.",
      question: "Why check the exact sensor guide?",
      options: [
        "Modules can use different pins and voltage",
        "All sensors are identical",
        "It changes the Uno clock",
      ],
      answer: 0,
      why: "Module connections and limits can differ.",
      note: "Use the documentation for your exact module, then test its output safely before using the reading in a project.",
    },
  ],
  m7: [
    {
      id: "rgb-buzzer",
      title: "RGB LEDs and buzzers",
      idea: "An RGB LED combines red, green and blue light channels. Each channel usually needs current limiting. A buzzer makes sound. This simulator has limited electrical models for these parts, not real light mixing or sound output.",
      example:
        "To mix purple light, drive the red and blue channels while leaving green off. Use one resistor for each channel; a single resistor on the shared leg does not limit each colour independently.",
      word: "RGB",
      meaning: "Red, green and blue light channels combined in one LED part.",
      question: "How many colour channels are in an RGB LED?",
      options: ["Three", "One hundred", "None"],
      answer: 0,
      why: "RGB has red, green and blue channels.",
      note: "Identify whether the RGB LED is common-anode or common-cathode, and use a current-limiting resistor for each colour channel.",
    },
    {
      id: "seven-segment-shift",
      title: "Seven-segment displays and 74HC595",
      idea: "A seven-segment display uses LED segments to show digits. A 74HC595 shift register can send a group of output bits using a few control wires. Use current-limiting resistors and the correct wiring diagram. Neither part is simulated here.",
      example:
        "To show the digit 1, a seven-segment display lights the two right-hand segments. A 74HC595 can store and present a pattern of output bits, but you must match that pattern to the display's common-anode or common-cathode wiring.",
      word: "Shift register",
      meaning: "A chip that stores and shifts a group of bits to control several outputs.",
      question: "What can a 74HC595 help control?",
      options: ["Several output bits using fewer control pins", "Water level", "The Uno battery"],
      answer: 0,
      why: "A shift register expands outputs using serial data.",
      note: "Display pinouts and current requirements vary. Follow the display datasheet and include the specified current-limiting resistors.",
    },
    {
      id: "lcd-oled",
      title: "LCD and OLED displays",
      idea: "LCD and OLED modules show text or images. The lesson includes an interactive 16×2 display teaching model, not a simulation of a display library or physical I2C bus. Some modules use I2C to reduce the number of signal wires. Check the module's supply voltage and address.",
      example:
        "An I2C text display may share SDA and SCL with another device, provided each device has a distinct address and the board and display use compatible logic levels.",
      word: "OLED",
      meaning: "A display that uses light-emitting pixels to make an image.",
      question: "What should you check for an I2C display?",
      options: ["Its voltage and address", "Only the LED colour", "The water level"],
      answer: 0,
      why: "Voltage and I2C address matter.",
      note: "Check the module's voltage, I2C address, and library instructions; similar-looking displays may behave differently.",
    },
    {
      id: "relay-servo-motors",
      title: "Relays, servos and motor drivers",
      idea: "Interactive lesson models let you change a servo angle, switch a relay's separate load path, and vary a motor driver's requested PWM. They illustrate the idea only; they do not simulate motor current, physical movement, or a relay's electrical ratings. DC and stepper motors need suitable drivers and power. Do not power motors directly from an Uno pin.",
      example:
        "A microcontroller output can signal a driver to switch a motor supply. The GPIO controls the driver input; the separate, correctly rated power path supplies the motor current.",
      word: "Servo",
      meaning: "A motor unit that can move to a requested position.",
      question: "Why use a motor driver?",
      options: [
        "The motor can need more current than a pin supplies",
        "To make code shorter",
        "To read a keypad",
      ],
      answer: 0,
      why: "The driver handles the motor's power.",
      note: "Check the motor or actuator's supply, current, driver, and grounding requirements before building the circuit.",
    },
  ],
  m8: [
    {
      id: "uart-serial",
      title: "UART and Serial",
      idea: "UART sends bits between devices using transmit (TX) and receive (RX) lines. Connect TX to the other device's RX and share ground when required. Uno pins 0 and 1 are also used by the USB serial connection.",
      example:
        "For two UART devices, connect device A's TX to device B's RX, A's RX to B's TX, and their grounds together when their interface requires a common reference. Matching baud settings is also necessary.",
      word: "UART",
      meaning: "A serial communication method that uses transmit and receive signals.",
      question: "How are TX and RX usually connected between two devices?",
      options: ["TX to RX", "TX to TX only", "No connection"],
      answer: 0,
      why: "One device's transmit line feeds the other's receive line.",
    },
    {
      id: "i2c-spi",
      title: "I2C and SPI",
      idea: "I2C shares clock and data lines among addressed devices. SPI commonly uses clock, data-in, data-out and a select signal. Both share pins with other functions on some boards. The simulator does not model attached modules.",
      example:
        "An I2C temperature module and display can share SDA and SCL if their addresses do not conflict. SPI devices share clock and data lines but typically need an individual chip-select signal.",
      word: "SPI",
      meaning: "A synchronous data link commonly using clock, input, output and select signals.",
      question: "What does I2C use to identify a device on the shared bus?",
      options: ["An address", "A resistor colour", "An LED"],
      answer: 0,
      why: "I2C devices use addresses.",
    },
    {
      id: "wireless-radio",
      title: "Bluetooth, WiFi and radio modules",
      idea: "Wireless modules exchange information without a signal wire. The Uno has no built-in WiFi or Bluetooth radio. Extra modules need their own power and code support. Wireless modules are not simulated by this Uno simulator.",
      example:
        "A WiFi-enabled project might send a sensor reading to a local network, but the standard Uno needs a compatible radio module and software support. The Uno simulator cannot connect to a real network.",
      word: "Wireless",
      meaning: "Sending data without a direct signal wire between devices.",
      question: "Does a standard Uno R3 have built-in WiFi?",
      options: ["No", "Yes, always", "Only on analog pins"],
      answer: 0,
      why: "The standard Uno R3 has no built-in WiFi or Bluetooth.",
      note: "Radio modules have different voltage, antenna, and regional requirements. Follow the documentation for the exact module and local regulations.",
    },
    {
      id: "ir-rfid-rtc-sd-gsm",
      title: "IR, RFID, clocks, SD cards and GSM",
      idea: "IR sends information with infrared light. RFID reads tags by radio. A real-time clock keeps time with a battery. SD cards store files. GSM modules use a mobile network. These require real hardware and are not simulated in this app.",
      example:
        "A data logger might read a sensor, timestamp it with an RTC, and save it to an SD card. Each module has a separate interface and power requirement; the Uno simulator does not reproduce this setup.",
      word: "RTC",
      meaning: "A real-time clock module that keeps time, often with a small backup battery.",
      question: "Which module keeps time while the Uno is off?",
      options: ["RTC", "LED", "Resistor"],
      answer: 0,
      why: "An RTC can keep time using backup power.",
      note: "Module wiring, network requirements, and library support vary. Check the instructions for the exact hardware and service.",
    },
  ],
  m9: [
    {
      id: "esp32-voltage",
      title: "ESP32 voltage and pin safety",
      idea: "ESP32 GPIO uses 3.3 V logic. Do not send 5 V into an ESP32 GPIO unless the exact board documentation says it is safe. ESP32 is a different board family from the Uno. This lesson is theory only; the simulator is not an ESP32 emulator.",
      example:
        "An Uno output can be near 5 V when HIGH, which may exceed an ESP32 GPIO's allowed input. Use a suitable level shifter or another documented interface rather than joining the pins directly.",
      word: "GPIO",
      meaning: "A general-purpose input/output connection on a microcontroller.",
      question: "What logic voltage is used by ESP32 GPIO?",
      options: ["3.3 V", "12 V", "5 V always safe"],
      answer: 0,
      why: "ESP32 GPIO uses 3.3 V logic.",
      note: "ESP32 boards are not all identical. Check the exact board's documentation for GPIO voltage limits before connecting signals.",
    },
    {
      id: "esp32-wireless",
      title: "ESP32 WiFi and Bluetooth",
      idea: "Many ESP32 boards include WiFi and Bluetooth features. The exact features depend on the ESP32 chip and board. The Uno simulator does not simulate ESP32 code or radios. Use real hardware for wireless practice.",
      example:
        "A sensor node could join WiFi and publish a reading, but you would need to choose a supported ESP32 variant, configure credentials securely, and handle a missing network. None of those radio interactions run in this Uno simulator.",
      word: "WiFi",
      meaning: "A wireless network method for exchanging data.",
      question: "Does the Uno simulator claim to simulate ESP32 WiFi?",
      options: ["No", "Yes, fully", "Only with an LED"],
      answer: 0,
      why: "The current simulator is not an ESP32 radio model.",
      note: "ESP32 chip variants and boards support different radio features. Confirm support for the exact model.",
    },
    {
      id: "esp32-sleep-iot",
      title: "Sleep mode and IoT",
      idea: "Sleep modes reduce power when a device can wait. An IoT device sends measurements or control messages over a network. Plan safe power, data privacy and what happens when the connection fails. These features need real ESP32 hardware.",
      example:
        "A battery-powered sensor can wake on a timer, take one reading, send it, and sleep again. A robust design also decides what to do if the battery is low or the network cannot be reached.",
      word: "IoT",
      meaning: "Internet of Things: physical devices that collect or exchange data over a network.",
      question: "What is one reason to use sleep mode?",
      options: ["To reduce power use", "To increase screen size", "To change a pin into ground"],
      answer: 0,
      why: "Sleep can reduce power while a device waits.",
    },
  ],
  m10: [
    {
      id: "project-traffic-light",
      title: "Project: traffic light",
      idea: "A traffic light uses outputs in a planned sequence. Use the interactive teaching model to step through red, green, and yellow, then write down the output state at each step before wiring. It is not a real traffic controller or a simulator challenge.",
      example:
        "Represent each stage as a row in a state table with the red, amber, and green outputs listed as on or off. Check that conflicting directions are never given a green signal at the same time; this classroom plan is not suitable for real traffic control.",
      word: "Sequence",
      meaning: "A set of steps that happen in a chosen order.",
      question: "What should you plan before wiring a traffic light?",
      options: ["The order of light states", "The board's colour", "A WiFi password"],
      answer: 0,
      why: "Plan the light sequence first.",
    },
    {
      id: "project-night-light",
      title: "Project: automatic night light",
      idea: "A light sensor can help decide when to switch a lamp on. First identify the sensor output and test values in bright and dark conditions. Use a safe driver for a lamp that needs more power than an LED.",
      example:
        "Record the sensor reading in bright and dark conditions, then choose a threshold between them. Test around the threshold and add hysteresis if the lamp flickers as light changes slowly.",
      word: "Threshold",
      meaning: "A chosen value where a program changes its decision.",
      question: "What is a threshold used for?",
      options: [
        "Choosing when a reading changes an action",
        "Storing a circuit picture",
        "Making an Uno pin stronger",
      ],
      answer: 0,
      why: "The program compares readings with a threshold.",
      note: "Practice with a low-voltage LED. Mains-powered lamps require appropriately rated equipment and qualified installation; never connect mains voltage to a classroom board.",
    },
    {
      id: "project-temperature-fan",
      title: "Project: temperature fan",
      idea: "A temperature sensor can control a fan through a suitable driver. Do not connect a fan motor directly to an Uno pin. Choose a safe supply and test how the system behaves if the sensor is disconnected.",
      example:
        "Turn a low-voltage fan on above an upper temperature threshold and off below a lower threshold. Using two thresholds prevents rapid switching near one boundary; a disconnected sensor should lead to a defined safe response.",
      word: "Actuator",
      meaning: "A part that makes a physical action, such as movement or sound.",
      question: "How should a fan be controlled?",
      options: ["With a suitable motor driver", "Directly from an Uno pin", "By removing ground"],
      answer: 0,
      why: "A fan motor needs a suitable driver and power.",
      note: "Use a correctly rated driver and separate suitable supply when required. Never power a fan directly from a microcontroller pin.",
    },
    {
      id: "project-obstacle-alarm",
      title: "Project: obstacle alarm",
      idea: "An obstacle alarm combines a distance sensor with an output such as a buzzer or light. Set a clear distance threshold and test at different distances. The Uno simulator does not provide a real distance reading or audible buzzer output.",
      example:
        "Choose an alert threshold, then record how the sensor behaves for near, far, angled, and soft targets. This helps reveal measurement limits; a classroom alarm is not a certified vehicle or machine safety device.",
      word: "Distance sensor",
      meaning: "A sensor that estimates how far away an object is.",
      question: "What does an obstacle alarm use to decide when to warn?",
      options: [
        "A distance reading and a chosen threshold",
        "The board's colour",
        "A resistor band alone",
      ],
      answer: 0,
      why: "The program compares distance with a threshold.",
      note: "Use the exact sensor's wiring instructions and voltage limits. The simulator does not model this hardware.",
    },
    {
      id: "project-emergency-smart-gate-iot",
      title: "Projects: emergency stop, smart gate and IoT monitor",
      idea: "A safe design gives an emergency stop priority, checks that a gate is not blocked, and treats network loss as a possible fault. Draw the input, decision and output. Do not use a classroom simulator as a safety system.",
      example:
        "A planning flow can make a local stop input override ordinary commands, then move outputs to a defined safe state if a sensor or network fails. Real gates and emergency stops require standards-compliant hardware and professional safety engineering.",
      word: "Fail-safe",
      meaning: "A design that moves to a safer state when something goes wrong.",
      question: "What should happen if a safety sensor fails?",
      options: [
        "The system should enter a safe state",
        "Ignore the failure",
        "Make the motor run faster",
      ],
      answer: 0,
      why: "Safety designs must handle faults safely.",
      note: "This is a planning exercise, not a safety-certified design. Do not use classroom projects to control real gates or emergency systems.",
    },
  ],
  m11: [
    {
      id: "exam-mcq",
      title: "Exam practice: multiple choice",
      idea: "Read every option. Remove answers that do not fit the question. These are original practice questions, not official GCE questions.",
      example:
        "For a question asking what limits current through an LED, eliminate options that describe energy storage or light sensing, then select the component whose purpose is to limit current: a resistor.",
      word: "Multiple choice",
      meaning: "A question where you choose an answer from a list.",
      question: "Are these official GCE questions?",
      options: ["No, they are original practice", "Yes, guaranteed", "They are from a live exam"],
      answer: 0,
      why: "They are original study practice only.",
    },
    {
      id: "exam-structured",
      title: "Exam practice: structured answers",
      idea: "A structured question has several small parts. Answer each part clearly. Use correct units and explain why a component is used. These are not official exam questions.",
      example:
        "If asked to calculate current, show the equation, substitute values with units, and state the answer in amperes or milliamperes. If asked why a resistor is present, connect its role to limiting LED current.",
      word: "Structured question",
      meaning: "A question split into smaller parts that guide an answer.",
      question: "What helps make a technical answer clear?",
      options: [
        "Units and short explanations",
        "Guessing without reading",
        "Leaving out the question parts",
      ],
      answer: 0,
      why: "Units and reasons make an answer clearer.",
    },
    {
      id: "exam-design",
      title: "Exam practice: design and marking guide",
      idea: "For a design question, show inputs, processing and outputs. A marking guide explains which ideas earn marks. The practice and guide are original learning material, not official GCE content.",
      example:
        "For an automatic lamp, name the light sensor input, explain the threshold decision, and state that the lamp output turns on below the chosen light level. Include a safe driver if the lamp needs more current than a GPIO pin can provide.",
      word: "Marking guide",
      meaning: "A list showing how an answer may receive marks.",
      question: "What should a design answer show?",
      options: ["Inputs, processing and outputs", "Only a title", "A copied official paper"],
      answer: 0,
      why: "A design explains how information leads to an action.",
    },
  ],
};

const titles: Record<string, string> = {
  m2: "Basic electronics",
  m3: "Meet the Arduino Uno and its parts",
  m4: "Programming from zero",
  m5: "Digital and analog signals",
  m6: "Sensors",
  m7: "Outputs and actuators",
  m8: "Communication",
  m9: "ESP32 and connected devices",
  m10: "Build useful projects",
  m11: "Exam practice",
};

export const EXTENDED_MODULES: ModuleInfo[] = Object.entries(topics).map(
  ([moduleId, items], index) => ({
    id: moduleId,
    num: index + 2,
    title: titles[moduleId] ?? `Module ${index + 2}`,
    summary: `Build your understanding of ${titles[moduleId]?.toLowerCase() ?? "this topic"} with short explanations, examples, and quick checks.`,
    available: true,
    status: "needs_review",
    lessons: [
      ...items.map((item) => ({
        id: `${moduleId}-${item.id}`,
        title: item.title,
        kind: "read" as const,
        minutes: 5,
        status: "needs_review" as const,
      })),
      ...(moduleId === "m11"
        ? temperatureExamLessons.map((lesson) => ({
            id: lesson.id,
            title: lesson.title,
            kind: "read" as const,
            minutes: 12,
            status: "needs_review" as const,
          }))
        : []),
    ],
    planned: [],
  }),
);

function makeLesson(moduleId: string, item: Topic): Lesson {
  const blocks: Lesson["blocks"] = [
    { t: "p", text: item.idea },
    { t: "h", text: "Worked example" },
    { t: "p", text: item.example },
    { t: "word", word: item.word, meaning: item.meaning },
  ];
  if (item.code) {
    blocks.push({ t: "h", text: "Arduino sketch" }, { t: "code", code: item.code });
  }
  if (item.steps) {
    blocks.push({ t: "h", text: "Write, verify and upload" }, { t: "list", items: item.steps });
  }
  if (item.note) blocks.push({ t: "note", text: item.note });
  return {
    id: `${moduleId}-${item.id}`,
    title: item.title,
    status: "needs_review",
    blocks,
    glossary: [{ term: item.word, meaning: item.meaning, language: "en" }],
    quiz: [{ q: item.question, options: [...item.options], answer: item.answer, why: item.why }],
    challenge: null,
  };
}

export const extendedLessons: Record<string, Lesson> = {
  ...Object.fromEntries(
    Object.entries(topics).flatMap(([moduleId, items]) =>
      items.map((item) => {
        const value = makeLesson(moduleId, item);
        return [value.id, value];
      }),
    ),
  ),
  ...Object.fromEntries(temperatureExamLessons.map((lesson) => [lesson.id, lesson])),
};
