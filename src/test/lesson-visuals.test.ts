import { describe, expect, it } from "vitest";
import { ultrasonicEchoMicroseconds } from "@/components/lesson/LessonVisuals";

describe("interactive lesson visuals", () => {
  it("estimates a round-trip HC-SR04 teaching echo time and clamps unsafe values", () => {
    expect(ultrasonicEchoMicroseconds(100)).toBe(5800);
    expect(ultrasonicEchoMicroseconds(2)).toBe(116);
    expect(ultrasonicEchoMicroseconds(500)).toBe(23200);
  });
});
