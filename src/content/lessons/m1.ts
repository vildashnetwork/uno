import type { Lesson } from "../types";

const L = (id: string, title: string, blocks: Lesson["blocks"] = [], quiz: Lesson["quiz"] = [], challenge: Lesson["challenge"] = null): Lesson => ({
  id, title, status: "needs_review", blocks, quiz, challenge,
  glossary: blocks.filter((b): b is Extract<Lesson["blocks"][number], { t: "word" }> => b.t === "word").map((b) => ({ term: b.word, meaning: b.meaning, language: "en" as const })),
});

export const lessons: Record<string, Lesson> = {
  "m1-what-is": L("m1-what-is", "What is a microcontroller?", [
    { t: "review", text: "Waiting for teacher review. This page is visible for learning, but it has not been approved as syllabus-aligned content." },
    { t: "p", text: "A tiny brain can live inside a microwave, a car alarm or a remote control. It is called a microcontroller." },
    { t: "word", word: "Microcontroller", meaning: "A very small computer on one chip. It reads inputs, makes decisions and controls outputs." },
    { t: "like", text: "A security guard watches a gate, decides what to do, then opens or closes the gate. A microcontroller follows a written program in the same way." },
    { t: "h", text: "Input, process, output" },
    { t: "list", items: ["Input: information coming in, such as a pressed button.", "Process: the program makes a decision.", "Output: an action, such as switching on a lamp."] },
  ], [
    { q: "What is a microcontroller?", options: ["A very small computer on one chip", "A type of battery", "A big gaming computer"], answer: 0, why: "It has a CPU, memory and input/output parts on one chip." },
    { q: "A fan starts when the room is hot. What is the output?", options: ["The temperature", "The fan turning", "The program"], answer: 1, why: "An output is an action." },
  ]),
  "m1-inside": L("m1-inside", "Inside the chip: CPU and memories", [
    { t: "review", text: "Waiting for teacher review. Uno values are TEACHER REVIEW until checked against the exact official board page." },
    { t: "h", text: "CPU" },
    { t: "word", word: "CPU", meaning: "Central Processing Unit. It reads instructions and carries out calculations." },
    { t: "h", text: "Memories" },
    { t: "word", word: "Flash memory", meaning: "Keeps the program when power is off." },
    { t: "word", word: "SRAM", meaning: "Working memory. It keeps values used now and is cleared when power is off." },
    { t: "word", word: "EEPROM", meaning: "Small memory that keeps saved settings after power is off." },
  ], [{ q: "Which memory keeps the program when power is off?", options: ["SRAM", "Flash", "EEPROM"], answer: 1, why: "Flash keeps the program." }]),
  "m1-io": L("m1-io", "Pins, ADC and timers", [
    { t: "word", word: "Pin", meaning: "A metal contact where you connect a wire." },
    { t: "word", word: "I/O", meaning: "Input/Output. A pin brings information in or sends a signal out." },
    { t: "word", word: "ADC", meaning: "Analog to Digital Converter. It turns a voltage into a number." },
    { t: "word", word: "Timer", meaning: "A counter inside the chip that measures time or makes a repeated signal." },
  ], [{ q: "What does an ADC turn into a number?", options: ["A voltage", "A wire colour", "A motor speed"], answer: 0, why: "An ADC measures voltage and converts it to a number." }]),
  "m1-interrupts": L("m1-interrupts", "Interrupts, buses and the clock", [
    { t: "word", word: "Interrupt", meaning: "A signal that makes the CPU pause, handle something urgent, then continue." },
    { t: "word", word: "Bus", meaning: "A shared group of wires that carries information." },
    { t: "word", word: "Clock", meaning: "A steady beat that tells the CPU when to take a small step." },
  ], [{ q: "Why might a microcontroller use an interrupt?", options: ["To react quickly to an urgent event", "To make wires longer", "To erase Flash"], answer: 0, why: "Interrupts let urgent events interrupt normal work." }]),
  "m1-compare": L("m1-compare", "Microcontroller, microprocessor or PLC?", [
    { t: "word", word: "Microprocessor", meaning: "A powerful CPU chip that needs separate memory and I/O chips." },
    { t: "word", word: "PLC", meaning: "Programmable Logic Controller. A protected industrial controller used in factories." },
  ], [{ q: "Which is usually made for a tough factory machine?", options: ["PLC", "Microprocessor", "Bare microcontroller"], answer: 0, why: "A PLC is built for industrial use." }]),
  "m1-embedded": L("m1-embedded", "Embedded systems and families", [
    { t: "word", word: "Embedded system", meaning: "A machine or product with a microcontroller hidden inside for one special job." },
    { t: "word", word: "Family", meaning: "A group of chips made in a similar way by the same maker or design team." },
  ], [{ q: "Which is an embedded system?", options: ["A digital thermometer", "A sheet of paper", "A normal pencil"], answer: 0, why: "It has a hidden controller doing one job." }]),
  "m1-project": L("m1-project", "Module 1 project: explain a controller", [
    { t: "review", text: "Waiting for teacher review. This is an original learning activity, not an official GCE question." },
    { t: "h", text: "Project task" },
    { t: "p", text: "Choose one product: a traffic light, rice cooker or motorbike alarm. Write the input, process and output. Name Flash, SRAM and EEPROM roles. You can show a simple picture or flowchart." },
  ], []),
  "m1-test": L("m1-test", "Module 1 test", [{ t: "p", text: "Answer the questions. This test needs 70% to pass. It is not an official GCE test." }, { t: "review", text: "Waiting for teacher review." }], [
    { q: "Which memory is like working table space?", options: ["SRAM", "Flash", "EEPROM"], answer: 0, why: "SRAM stores values used while the program is running." },
    { q: "Which part executes instructions?", options: ["CPU", "LED", "USB plug"], answer: 0, why: "The CPU reads and executes instructions." },
    { q: "An emergency button must react now. Which feature helps?", options: ["Interrupt", "EEPROM", "Flash"], answer: 0, why: "An interrupt lets the CPU react to an urgent event." },
  ]),
};
