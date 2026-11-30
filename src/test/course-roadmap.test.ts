import { describe, expect, it } from "vitest";
import { MODULES, allLessons, findLesson } from "@/content";

describe("course roadmap", () => {
  it("lists all eleven curriculum modules in order", () => {
    expect(MODULES).toHaveLength(11);
    expect(MODULES.map((module) => module.num)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  });

  it("only makes reviewed, written module content available to learners", () => {
    expect(MODULES.filter((module) => module.available).map((module) => module.id)).toEqual(["m1"]);
    expect(MODULES.filter((module) => !module.available).every((module) => module.lessons.length === 0)).toBe(true);
    expect(allLessons().every(({ module }) => module.available)).toBe(true);
  });

  it("keeps roadmap-only lessons out of lesson lookup", () => {
    expect(findLesson("m2-ohms-law")).toBeNull();
    expect(findLesson("m1-what-is")?.module.id).toBe("m1");
  });

  it("gives every unavailable module clear planned topics", () => {
    expect(MODULES.filter((module) => !module.available).every((module) => module.planned.length > 0)).toBe(true);
  });
});
