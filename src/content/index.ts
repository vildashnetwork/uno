import type { Lesson, LessonRef, ModuleInfo } from "./types";
import { EXTENDED_MODULES } from "./lessons/extended";

export const COURSE_TITLE = "Circuit Class: Arduino and ESP32 from zero";

export const MODULES: ModuleInfo[] = [
  {
    id: "m1", num: 1, title: "Introduction to microcontrollers",
    summary: "Meet the small computers inside many everyday machines.", available: true, status: "needs_review",
    lessons: [
      { id: "m1-what-is", title: "What is a microcontroller?", kind: "read", minutes: 6, status: "needs_review" },
      { id: "m1-inside", title: "Inside the chip: CPU and memories", kind: "read", minutes: 7, status: "needs_review" },
      { id: "m1-io", title: "Pins, ADC and timers", kind: "read", minutes: 7, status: "needs_review" },
      { id: "m1-interrupts", title: "Interrupts, buses and the clock", kind: "read", minutes: 7, status: "needs_review" },
      { id: "m1-compare", title: "Microcontroller, microprocessor or PLC?", kind: "read", minutes: 6, status: "needs_review" },
      { id: "m1-embedded", title: "Embedded systems and families", kind: "read", minutes: 6, status: "needs_review" },
      { id: "m1-project", title: "Module 1 project: explain a controller", kind: "project", minutes: 15, status: "needs_review" },
      { id: "m1-test", title: "Module 1 test", kind: "test", minutes: 10, status: "needs_review" },
    ], planned: [],
  },
  ...EXTENDED_MODULES,
];

export function allLessons(): { ref: LessonRef; module: ModuleInfo }[] {
  return MODULES.filter((module) => module.available).flatMap((module) => module.lessons.map((ref) => ({ ref, module })));
}

export function findLesson(id: string): { ref: LessonRef; module: ModuleInfo; next: LessonRef | null } | null {
  const all = allLessons();
  const i = all.findIndex((entry) => entry.ref.id === id);
  const hit = all[i];
  if (!hit) return null;
  return { ref: hit.ref, module: hit.module, next: all[i + 1]?.ref ?? null };
}

/** Lesson bodies are split into small files and loaded only when opened. */
export async function loadLesson(id: string): Promise<Lesson | null> {
  const moduleId = id.split("-")[0] ?? "";
  if (moduleId === "m1") {
    const bank = (await import("./lessons/m1")).lessons;
    return bank[id] ?? null;
  }
  if (/^m(?:2|3|4|5|6|7|8|9|10|11)$/.test(moduleId)) {
    const bank = (await import("./lessons/extended")).extendedLessons;
    return bank[id] ?? null;
  }
  return null;
}
