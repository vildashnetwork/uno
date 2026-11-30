import type { Lesson, LessonRef, ModuleInfo } from "./types";

export const COURSE_TITLE = "Circuit Class: Arduino and ESP32 from zero";

/**
 * The map names the complete course. Only modules with `available: true` and
 * finished lesson records can be opened by learners. Roadmap topics are not
 * presented as finished lessons.
 */
export const MODULES: ModuleInfo[] = [
  {
    id: "m1",
    num: 1,
    title: "Introduction to microcontrollers",
    summary: "Meet the small computers inside many everyday machines.",
    available: true,
    lessons: [
      { id: "m1-what-is", title: "What is a microcontroller?", kind: "read", minutes: 6 },
      { id: "m1-inside", title: "Inside the chip: CPU and memories", kind: "read", minutes: 7 },
      { id: "m1-io", title: "Pins, ADC and timers", kind: "read", minutes: 7 },
      { id: "m1-interrupts", title: "Interrupts, buses and the clock", kind: "read", minutes: 7 },
      { id: "m1-compare", title: "Microcontroller, microprocessor or PLC?", kind: "read", minutes: 6 },
      { id: "m1-embedded", title: "Embedded systems and families", kind: "read", minutes: 6 },
      { id: "m1-test", title: "Module 1 test", kind: "test", minutes: 10 },
    ],
    planned: ["Module project and final review need teacher review."],
  },
  {
    id: "m2", num: 2, title: "Basic electronics",
    summary: "Learn how electricity moves and how to connect parts safely.", available: false, lessons: [],
    planned: ["Voltage, current, resistance and Ohm's law", "Resistor colour bands", "Breadboards, LEDs and diodes", "Capacitors, transistors and safety"],
  },
  {
    id: "m3", num: 3, title: "Meet the boards",
    summary: "Compare the Uno, Nano, Mega 2560 and ESP32 boards.", available: false, lessons: [],
    planned: ["Interactive pinouts", "Board comparison", "Power and pin limits"],
  },
  {
    id: "m4", num: 4, title: "Programming from zero",
    summary: "Give a board clear step-by-step instructions.", available: false, lessons: [],
    planned: ["Algorithms and flowcharts", "setup and loop", "Variables, choices and loops", "Arrays, functions, Serial and millis"],
  },
  {
    id: "m5", num: 5, title: "Digital and analog signals",
    summary: "Read inputs and control outputs with a board.", available: false, lessons: [],
    planned: ["Digital input and output", "Analog input and ADC", "PWM and debouncing"],
  },
  {
    id: "m6", num: 6, title: "Sensors",
    summary: "Help a board notice light, heat, movement and distance.", available: false, lessons: [],
    planned: ["Button, potentiometer and LDR", "Temperature and humidity", "Distance, motion, soil and gas", "Joystick and keypad"],
  },
  {
    id: "m7", num: 7, title: "Outputs and actuators",
    summary: "Make a circuit show, sound or move something.", available: false, lessons: [],
    planned: ["LEDs, RGB LEDs and buzzers", "Displays and shift registers", "Relays, servos and motors"],
  },
  {
    id: "m8", num: 8, title: "Communication",
    summary: "Let boards and other devices exchange information.", available: false, lessons: [],
    planned: ["UART, I2C and SPI", "Bluetooth and WiFi", "Radio, IR, RFID, RTC, SD and GSM"],
  },
  {
    id: "m9", num: 9, title: "ESP32 and connected devices",
    summary: "Use the ESP32's wireless features safely.", available: false, lessons: [],
    planned: ["3.3 V logic and safe pins", "WiFi and a small web server", "Bluetooth, sleep and an IoT project"],
  },
  {
    id: "m10", num: 10, title: "Build useful projects",
    summary: "Combine lessons to solve familiar problems.", available: false, lessons: [],
    planned: ["Traffic light and night light", "Temperature fan and obstacle alarm", "Emergency stop and smart gate", "IoT monitor"],
  },
  {
    id: "m11", num: 11, title: "Exam practice",
    summary: "Practise explaining, designing and checking your ideas.", available: false, lessons: [],
    planned: ["Original multiple-choice practice", "Structured questions and marking guides", "Design questions and timed mode"],
  },
];

export function allLessons(): { ref: LessonRef; module: ModuleInfo }[] {
  return MODULES.filter((module) => module.available).flatMap((module) =>
    module.lessons.map((ref) => ({ ref, module })),
  );
}

export function findLesson(id: string): { ref: LessonRef; module: ModuleInfo; next: LessonRef | null } | null {
  const all = allLessons();
  const i = all.findIndex((x) => x.ref.id === id);
  const hit = all[i];
  if (!hit) return null;
  return { ref: hit.ref, module: hit.module, next: all[i + 1]?.ref ?? null };
}

/** Lesson bodies load only when a lesson is opened, to save data on slow connections. */
export async function loadLesson(id: string): Promise<Lesson | null> {
  const mod = id.split("-")[0] ?? "";
  let bank: Record<string, Lesson> = {};
  if (mod === "m1") bank = (await import("./lessons/m1")).lessons;
  return bank[id] ?? null;
}
