import { describe, expect, it } from "vitest";
import { MODULES, allLessons, findLesson, loadLesson } from "@/content";
import { lessons as moduleOne } from "@/content/lessons/m1";
import { extendedLessons } from "@/content/lessons/extended";

const allContent = { ...moduleOne, ...extendedLessons };

describe("full course lesson catalogue", () => {
  it("shows all 11 curriculum modules with learner-facing lessons", () => {
    expect(MODULES).toHaveLength(11);
    expect(MODULES.every((module) => module.available && module.lessons.length > 0)).toBe(true);
    expect(
      MODULES.flatMap((module) => module.lessons).every(
        (lesson) => lesson.status === "needs_review",
      ),
    ).toBe(true);
    expect(allLessons()).toHaveLength(
      MODULES.reduce((count, module) => count + module.lessons.length, 0),
    );
  });

  it("provides a lazy-loadable body and a quick check for every lesson reference", async () => {
    for (const { ref } of allLessons()) {
      const lesson = await loadLesson(ref.id);
      expect(lesson?.status, ref.id).toBe("needs_review");
      expect(lesson?.blocks.length, ref.id).toBeGreaterThan(0);
      expect(lesson?.quiz.length, ref.id).toBeGreaterThan(0);
      expect(
        lesson?.quiz.every(
          (question) => question.answer >= 0 && question.answer < question.options.length,
        ),
        ref.id,
      ).toBe(true);
    }
  });

  it("gives every generated lesson a topic-specific worked example", () => {
    for (const [id, lesson] of Object.entries(extendedLessons)) {
      expect(
        lesson.blocks.some((block) => block.t === "h" && block.text === "Worked example"),
        id,
      ).toBe(true);
      expect(
        lesson.blocks.some((block) => block.t === "p" && block.text.length > 80),
        id,
      ).toBe(true);
      for (const block of lesson.blocks) {
        if (block.t === "like") {
          expect(
            lesson.blocks.some((other) => other.t === "p" && other.text === block.text),
            id,
          ).toBe(false);
        }
      }
    }
  });

  it("covers the requested Uno board parts and honestly labels unsupported models", () => {
    const ids =
      MODULES.find((module) => module.id === "m3")?.lessons.map((lesson) => lesson.id) ?? [];
    expect(ids).toContain("m3-uno-board");
    expect(ids).toContain("m3-uno-programming");
    expect(ids).toContain("m3-uno-actuators");
    expect(ids).toContain("m3-uno-sensors-ultrasonic-water");
    expect(ids).toContain("m3-uno-more-sensors");
    const lesson = allContent["m3-uno-sensors-ultrasonic-water"];
    expect(
      lesson?.blocks.some(
        (block) => block.t === "p" && block.text.includes("not a live sensor"),
      ),
    ).toBe(true);
  });

  it("includes a compilable Uno Blink sketch and safe upload instructions", () => {
    const lesson = extendedLessons["m3-uno-programming"];
    const sketch = lesson?.blocks.find((block) => block.t === "code");
    expect(sketch?.t).toBe("code");
    if (!sketch || sketch.t !== "code") throw new Error("Uno programming lesson needs its sketch");
    expect(sketch.code).toContain("pinMode(LED_PIN, OUTPUT);");
    expect(sketch.code).toContain("digitalWrite(LED_PIN, HIGH);");
    expect(sketch.code).toContain("digitalWrite(LED_PIN, LOW);");
    expect(lesson?.blocks.some((block) => block.t === "list" && block.items.length >= 4)).toBe(true);
    expect(lesson?.blocks.some((block) => block.t === "note" && block.text.includes("does not upload"))).toBe(true);
  });

  it("keeps internal publication status and gives board-specific guidance", () => {
    expect(extendedLessons["m3-uno-board"]?.status).toBe("needs_review");
    expect(
      extendedLessons["m3-uno-pins-power"]?.blocks.some(
        (block) => block.t === "note" && block.text.includes("logic voltage"),
      ),
    ).toBe(true);
  });

  it("does not render teacher-review prompts in any lesson", async () => {
    for (const { ref } of allLessons()) {
      const lesson = await loadLesson(ref.id);
      const text = lesson?.blocks.map((block) => ("text" in block ? block.text : "")).join(" ");

      expect(text, ref.id).not.toMatch(/teacher review|waiting for teacher/i);
    }
  });

  it("keeps lesson routes in the module order", () => {
    expect(findLesson("m3-uno-board")?.module.id).toBe("m3");
    expect(findLesson("m11-exam-design")?.module.num).toBe(11);
    expect(findLesson("not-a-lesson")).toBeNull();
  });

  it("prepares learners for the temperature-control practical and its exact boundaries", async () => {
    const examModule = MODULES.find((module) => module.id === "m11");
    const lessonIds = examModule?.lessons.map((lesson) => lesson.id) ?? [];
    expect(lessonIds).toContain("m11-temperature-plan");
    expect(lessonIds).toContain("m11-lm35-reading");
    expect(lessonIds).toContain("m11-temperature-code");
    expect(lessonIds).toContain("m11-temperature-workshop");

    const plan = await loadLesson("m11-temperature-plan");
    expect(plan?.blocks.some((block) => block.t === "table" && block.rows[0]?.[0] === "T < 20°C")).toBe(
      true,
    );
    expect(plan?.blocks.some((block) => block.t === "note" && block.text.includes("exactly 20°C"))).toBe(
      true,
    );

    const sketch = await loadLesson("m11-temperature-code");
    expect(
      sketch?.blocks.some(
        (block) =>
          block.t === "code" &&
          block.code.includes("temperatureC > 30.0") &&
          block.code.includes("temperatureC < 20.0"),
      ),
    ).toBe(true);
    expect(
      sketch?.blocks.some((block) => block.t === "note" && block.text.includes("220 V AC")),
    ).toBe(true);
  });
});
