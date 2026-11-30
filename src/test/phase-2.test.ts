import { describe, expect, it } from "vitest";
import { MODULES, allLessons, findLesson } from "@/content";
import { lessons } from "@/content/lessons/m1";

describe("Phase 2 Module 1 content", () => {
  it("covers the required Module 1 lesson topics", () => { expect(MODULES[0]?.lessons.map((l) => l.id)).toContain("m1-what-is"); expect(MODULES[0]?.lessons.map((l) => l.id)).toContain("m1-inside"); expect(MODULES[0]?.lessons.map((l) => l.id)).toContain("m1-io"); expect(MODULES[0]?.lessons.map((l) => l.id)).toContain("m1-interrupts"); expect(MODULES[0]?.lessons.map((l) => l.id)).toContain("m1-compare"); expect(MODULES[0]?.lessons.map((l) => l.id)).toContain("m1-embedded"); });
  it("marks all Module 1 content needs_review", () => { expect(Object.values(lessons).every((lesson) => lesson.status === "needs_review")).toBe(true); });
  it("keeps missing lesson links unavailable", () => { expect(findLesson("m2-ohms-law")).toBeNull(); });
  it("counts only available lessons", () => { expect(allLessons().every(({ module }) => module.available)).toBe(true); });
});
