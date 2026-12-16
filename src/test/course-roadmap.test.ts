import { describe, expect, it } from "vitest";
import { MODULES, allLessons, findLesson } from "@/content";

describe("course roadmap", () => {
  it("lists all eleven curriculum modules in order", () => {
    expect(MODULES).toHaveLength(11);
    expect(MODULES.map((module) => module.num)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  });

  it("makes all written curriculum modules available as a learning path", () => {
    expect(MODULES.every((module) => module.available && module.lessons.length > 0)).toBe(true);
    expect(allLessons().every(({ module }) => module.available)).toBe(true);
  });

  it("keeps written lessons in module order and unknown lessons out of lookup", () => {
    expect(findLesson("m2-resistance-ohms-law")?.module.id).toBe("m2");
    expect(findLesson("m1-what-is")?.module.id).toBe("m1");
    expect(findLesson("not-a-lesson")).toBeNull();
  });
});
