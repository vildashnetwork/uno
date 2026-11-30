import { describe, expect, it } from "vitest";
import { MODULES, allLessons, findLesson, loadLesson } from "@/content";
import { lessons as moduleOne } from "@/content/lessons/m1";
import { extendedLessons } from "@/content/lessons/extended";

const allContent = { ...moduleOne, ...extendedLessons };

describe("full course lesson catalogue", () => {
  it("shows all 11 curriculum modules with real, review-labelled lessons", () => {
    expect(MODULES).toHaveLength(11);
    expect(MODULES.every((module) => module.available && module.lessons.length > 0)).toBe(true);
    expect(MODULES.flatMap((module) => module.lessons).every((lesson) => lesson.status === "needs_review")).toBe(true);
    expect(allLessons()).toHaveLength(MODULES.reduce((count, module) => count + module.lessons.length, 0));
  });

  it("provides a lazy-loadable body and a quick check for every lesson reference", async () => {
    for (const { ref } of allLessons()) {
      const lesson = await loadLesson(ref.id);
      expect(lesson?.status, ref.id).toBe("needs_review");
      expect(lesson?.blocks.length, ref.id).toBeGreaterThan(0);
      expect(lesson?.quiz.length, ref.id).toBeGreaterThan(0);
      expect(lesson?.quiz.every((question) => question.answer >= 0 && question.answer < question.options.length), ref.id).toBe(true);
    }
  });

  it("covers the requested Uno board parts and honestly labels unsupported models", () => {
    const ids = MODULES.find((module) => module.id === "m3")?.lessons.map((lesson) => lesson.id) ?? [];
    expect(ids).toContain("m3-uno-board");
    expect(ids).toContain("m3-uno-actuators");
    expect(ids).toContain("m3-uno-sensors-ultrasonic-water");
    expect(ids).toContain("m3-uno-more-sensors");
    const lesson = allContent["m3-uno-sensors-ultrasonic-water"];
    expect(lesson?.blocks.some((block) => block.t === "review" && block.text.includes("not simulated"))).toBe(true);
  });

  it("marks board facts and all new curriculum lessons for teacher review", () => {
    expect(extendedLessons["m3-uno-board"]?.status).toBe("needs_review");
    expect(extendedLessons["m3-uno-pins-power"]?.blocks.some((block) => block.t === "review" && block.text.includes("TEACHER REVIEW"))).toBe(true);
  });

  it("keeps lesson routes in the module order", () => {
    expect(findLesson("m3-uno-board")?.module.id).toBe("m3");
    expect(findLesson("m11-exam-design")?.module.num).toBe(11);
    expect(findLesson("not-a-lesson")).toBeNull();
  });
});
