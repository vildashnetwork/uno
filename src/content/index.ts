import type { Lesson, LessonRef, ModuleInfo } from "./types";

export const COURSE_TITLE = "Circuit Class: Arduino and ESP32 from zero";

export const MODULES: ModuleInfo[] = [
  {
    id: "m1",
    num: 1,
    title: "Introduction to microcontrollers",
    summary: "What a microcontroller is, what is inside it, and where it is used.",
    lessons: [
      { id: "m1-what-is", title: "What is a microcontroller?", kind: "read", minutes: 6 },
      { id: "m1-inside", title: "Inside the chip: CPU and memories", kind: "read", minutes: 7 },
      { id: "m1-io", title: "Pins, ADC and timers", kind: "read", minutes: 7 },
      { id: "m1-interrupts", title: "Interrupts, buses and the clock", kind: "read", minutes: 7 },
      { id: "m1-compare", title: "Microcontroller, microprocessor or PLC?", kind: "read", minutes: 6 },
      { id: "m1-embedded", title: "Embedded systems and families", kind: "read", minutes: 6 },
      { id: "m1-test", title: "Module 1 test", kind: "test", minutes: 10 },
    ],
    planned: [],
  },
];

export function allLessons(): { ref: LessonRef; module: ModuleInfo }[] {
  return MODULES.flatMap((m) => m.lessons.map((ref) => ({ ref, module: m })));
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
