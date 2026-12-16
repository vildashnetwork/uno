import type { Lesson } from "../types";

const L = (
  id: string,
  title: string,
  blocks: Lesson["blocks"] = [],
  quiz: Lesson["quiz"] = [],
  challenge: Lesson["challenge"] = null,
): Lesson => ({
  id,
  title,
  status: "needs_review",
  blocks,
  quiz,
  challenge,
  glossary: blocks
    .filter(
      (block): block is Extract<Lesson["blocks"][number], { t: "word" }> => block.t === "word",
    )
    .map((block) => ({ term: block.word, meaning: block.meaning, language: "en" as const })),
});

export const lessons: Record<string, Lesson> = {
  "m1-what-is": L(
    "m1-what-is",
    "What is a microcontroller?",
    [
      {
        t: "p",
        text: "A microcontroller is a small computer built into one chip. It runs a program, reads signals from connected parts, makes simple decisions, and controls what happens next. You can find microcontrollers inside everyday products such as a thermostat, a washing machine, or a remote control.",
      },
      {
        t: "word",
        word: "Microcontroller",
        meaning:
          "A computer-on-a-chip designed to control a device by reading inputs, following a program, and changing outputs.",
      },
      {
        t: "like",
        text: "Think of a room thermostat. It reads a temperature sensor, compares the reading with a chosen temperature, and switches heating on or off. The microcontroller is the part carrying out those steps.",
      },
      { t: "h", text: "Input, process, output" },
      {
        t: "p",
        text: "This three-part pattern helps you explain almost any simple control system. An input is information coming in. The process is the program's decision. An output is the action or signal sent out.",
      },
      {
        t: "list",
        items: [
          "Input: a button is pressed or a sensor measures temperature.",
          "Process: the program checks the input against a rule.",
          "Output: a lamp turns on, a buzzer sounds, or a motor receives a control signal.",
        ],
      },
      {
        t: "note",
        text: "A microcontroller pin is a low-power signal connection. Motors and other high-current loads need a suitable driver and power supply.",
      },
    ],
    [
      {
        q: "What is a microcontroller?",
        options: [
          "A small computer on one chip that controls a device",
          "A type of battery",
          "A large screen",
        ],
        answer: 0,
        why: "It combines computing, memory, and input/output connections to control a device.",
      },
      {
        q: "A fan starts when a room is hot. What is the output?",
        options: ["The temperature reading", "The fan turning", "The program"],
        answer: 1,
        why: "The fan turning is the action produced by the system.",
      },
    ],
  ),
  "m1-inside": L(
    "m1-inside",
    "Inside the chip: CPU and memories",
    [
      {
        t: "p",
        text: "A microcontroller needs a processor to follow instructions and memory to hold both the program and the information it is using. Different kinds of memory have different jobs, so switching the power off affects them differently.",
      },
      { t: "h", text: "The CPU follows the instructions" },
      {
        t: "word",
        word: "CPU",
        meaning:
          "Central Processing Unit: the part that fetches program instructions, carries them out, and works with data.",
      },
      {
        t: "p",
        text: "The CPU works through the program step by step. It can read a sensor value, compare it with another value, and choose an action. It does not decide what the project should do by itself; the program supplies those instructions.",
      },
      { t: "h", text: "Three kinds of memory" },
      {
        t: "list",
        items: [
          "Flash memory stores the program so it is still there after power is removed.",
          "SRAM is temporary working space for values used while the program runs. Its contents are lost when power is removed.",
          "EEPROM can keep small settings or values after power is removed. It is not the same as the program memory.",
        ],
      },
      {
        t: "like",
        text: "Flash is like a saved recipe, SRAM is the clear work surface where you measure ingredients, and EEPROM is a small notebook for settings you want to keep.",
      },
      {
        t: "note",
        text: "Memory sizes and behaviour depend on the exact chip. Look up the datasheet for the controller you are using before relying on a particular capacity.",
      },
    ],
    [
      {
        q: "Which memory normally keeps the program when power is off?",
        options: ["SRAM", "Flash", "A GPIO pin"],
        answer: 1,
        why: "Flash is non-volatile program memory; its contents remain without power.",
      },
    ],
  ),
  "m1-io": L(
    "m1-io",
    "Pins, ADC and timers",
    [
      {
        t: "p",
        text: "Pins are the connection points between a microcontroller and the rest of a circuit. A pin configured as an input can read a signal; a pin configured as an output can send a signal. Always check the board labels and voltage limits before wiring.",
      },
      {
        t: "word",
        word: "I/O",
        meaning:
          "Input/Output: the connections and circuits used to receive information from parts or send control signals to them.",
      },
      { t: "h", text: "Digital and analog readings" },
      {
        t: "p",
        text: "A digital input reports one of two logic states, usually called LOW and HIGH. An analog input measures a changing voltage. An Analog-to-Digital Converter (ADC) turns that voltage into a number so a program can compare it or use it in a calculation.",
      },
      {
        t: "word",
        word: "ADC",
        meaning:
          "Analog-to-Digital Converter: circuitry that measures an analog voltage and represents it as a digital number.",
      },
      {
        t: "h",
        text: "Timers measure time without counting every moment in your program",
      },
      {
        t: "p",
        text: "A timer is a counter inside the chip. Programs use timer-based functions to measure intervals or schedule repeated work. For example, a program can check whether enough time has passed to blink an LED, instead of waiting in a way that stops all other work.",
      },
      {
        t: "note",
        text: "Not every pin supports every feature. ADC ranges, PWM pins, and interrupt-capable pins depend on the board model.",
      },
    ],
    [
      {
        q: "What does an ADC do?",
        options: [
          "Turns a measured voltage into a number",
          "Changes a wire's colour",
          "Supplies power to a motor",
        ],
        answer: 0,
        why: "The program can use a numeric ADC result to represent an analog voltage.",
      },
    ],
  ),
  "m1-interrupts": L(
    "m1-interrupts",
    "Interrupts, buses and the clock",
    [
      {
        t: "p",
        text: "A microcontroller coordinates many tiny operations. Its clock sets the pace for instruction timing. Buses move information between parts of the chip or between devices. Interrupts let supported events get the processor's attention without waiting for the program's usual loop to check them.",
      },
      {
        t: "word",
        word: "Interrupt",
        meaning:
          "A supported event that temporarily redirects the processor to a short handler, after which normal work can continue.",
      },
      {
        t: "like",
        text: "Imagine reading a book while waiting for a doorbell. Without an interrupt, you might check the door every few seconds. With one, the bell signals you immediately. The program still needs to handle that signal carefully and return to its main work.",
      },
      {
        t: "word",
        word: "Bus",
        meaning:
          "A shared route that carries data, addresses, or control signals between electronic components.",
      },
      {
        t: "word",
        word: "Clock",
        meaning: "A repeating timing signal that helps coordinate when digital operations happen.",
      },
      {
        t: "note",
        text: "Interrupt features vary by board and pin. Keep interrupt handlers short, and check the board documentation before choosing a pin.",
      },
    ],
    [
      {
        q: "Why might a microcontroller use an interrupt?",
        options: [
          "To respond to a supported event without constantly checking for it",
          "To make a wire longer",
          "To erase program memory",
        ],
        answer: 0,
        why: "An interrupt can notify the processor when an event occurs, so the main program does not need to poll constantly.",
      },
    ],
  ),
  "m1-compare": L(
    "m1-compare",
    "Microcontroller, microprocessor or PLC?",
    [
      {
        t: "p",
        text: "These devices all process instructions, but they are designed for different jobs. A microcontroller combines a processor, memory, and input/output features on one chip. It is often used to control one product or machine.",
      },
      {
        t: "word",
        word: "Microprocessor",
        meaning:
          "A processor chip commonly used in a general-purpose computer, where memory and other interfaces are provided by additional components.",
      },
      {
        t: "p",
        text: "A microprocessor-based computer can run a full operating system and many applications. A microcontroller is usually simpler and more self-contained. The boundary is not absolute: modern chips and boards come in many designs.",
      },
      {
        t: "word",
        word: "PLC",
        meaning:
          "Programmable Logic Controller: an industrial controller designed for dependable machine control and use in demanding environments.",
      },
      {
        t: "like",
        text: "A microcontroller is like a dedicated appliance controller, a microprocessor is like the main processor in a laptop, and a PLC is like a rugged control cabinet built for factory equipment.",
      },
      {
        t: "note",
        text: "Choose equipment for the real job. Industrial safety and reliability require properly rated hardware and a professionally reviewed design.",
      },
    ],
    [
      {
        q: "Which device is purpose-built for industrial machine control?",
        options: ["PLC", "A bare microprocessor", "A breadboard"],
        answer: 0,
        why: "A PLC is designed for dependable control of industrial machinery.",
      },
    ],
  ),
  "m1-embedded": L(
    "m1-embedded",
    "Embedded systems and families",
    [
      {
        t: "p",
        text: "An embedded system is a computer hidden inside a larger product. It has a particular job and interacts with the product's sensors, buttons, display, or motors. The user may never see a computer screen or keyboard, but a program is still reading inputs and controlling outputs.",
      },
      {
        t: "word",
        word: "Embedded system",
        meaning:
          "A computer system built into a larger device to perform a defined set of functions.",
      },
      {
        t: "like",
        text: "A digital thermometer is an embedded system: it reads a temperature sensor, converts the reading, and shows a result. A washing machine controller reads buttons and sensors, then coordinates valves and a motor.",
      },
      {
        t: "word",
        word: "Family",
        meaning:
          "A group of related processors or microcontrollers that share design features, tools, or programming approaches.",
      },
      {
        t: "p",
        text: "A chip family may include models with different memory sizes, pin counts, or built-in features. Similar names do not guarantee identical voltage limits or pin functions, so check the exact chip and board model.",
      },
    ],
    [
      {
        q: "Which is an example of an embedded system?",
        options: ["A digital thermometer", "A sheet of paper", "A pencil"],
        answer: 0,
        why: "A digital thermometer uses a computer system to read temperature and display a result.",
      },
    ],
  ),
  "m1-project": L(
    "m1-project",
    "Module 1 project: explain a controller",
    [
      { t: "h", text: "Choose a product and explain how it works" },
      {
        t: "p",
        text: "Choose a traffic light, rice cooker, or motorbike alarm. Explain the system to a classmate who has never programmed. Show what information enters the controller, what decision its program makes, and what action happens next.",
      },
      {
        t: "list",
        items: [
          "Name at least one input, such as a button or temperature sensor.",
          "Describe the rule or decision the program follows.",
          "Name the output, such as a light, sound, or control signal.",
          "Explain the CPU's job and how Flash, SRAM, and EEPROM have different purposes.",
          "Draw a simple labelled block diagram or flowchart. Use arrows to show the order.",
        ],
      },
      {
        t: "note",
        text: "This is an original practice activity, not an official examination question. Do not connect a real traffic signal, alarm, or mains-powered appliance to a classroom circuit.",
      },
    ],
    [
      {
        q: "Which order best describes a simple controller?",
        options: ["Input, process, output", "Output, battery, colour", "Program, paper, motor"],
        answer: 0,
        why: "The controller reads an input, follows a rule, and produces an output.",
      },
    ],
  ),
  "m1-test": L(
    "m1-test",
    "Module 1 test",
    [
      {
        t: "p",
        text: "Use this short checkpoint to review the main ideas from Module 1. Read each question carefully; the checkpoint needs 70% to pass. These are original practice questions, not an official GCE examination.",
      },
    ],
    [
      {
        q: "Which memory is like working table space?",
        options: ["SRAM", "Flash", "EEPROM"],
        answer: 0,
        why: "SRAM holds temporary values the program is using while it runs.",
      },
      {
        q: "Which part carries out program instructions?",
        options: ["CPU", "LED", "USB plug"],
        answer: 0,
        why: "The CPU fetches and carries out the program's instructions.",
      },
      {
        q: "A supported event needs attention without constant checking. What feature can help?",
        options: ["Interrupt", "EEPROM", "Flash"],
        answer: 0,
        why: "An interrupt can notify the processor when a supported event occurs.",
      },
    ],
  ),
};
