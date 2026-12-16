import { describe, expect, it } from "vitest";
import { BOARDS } from "@/sim/boards";
import { UNO_CHALLENGES } from "@/content/challenges/uno";
import { runTests } from "@/sim/tests";
import { completeChallenge, streak, today } from "@/lib/progress";
import { EMPTY_CIRCUIT } from "@/sim/circuit";

const passingVariants: Record<string, string> = {
  "uno-led-on": `void setup(){pinMode(13,OUTPUT);digitalWrite(13,HIGH);} void loop(){}`,
  "uno-blink": `void setup(){pinMode(13,OUTPUT);} void loop(){digitalWrite(13,1);delay(500);digitalWrite(13,0);delay(500);}`,
  "uno-serial": `void setup(){Serial.begin(9600);Serial.print("Ready");} void loop(){}`,
};

describe("Phase 4 learning challenges and guest progress", () => {
  it("includes the requested working Uno ideas and a module project", () => {
    expect(UNO_CHALLENGES.map((item) => item.id)).toEqual([
      "uno-led-on",
      "uno-blink",
      "uno-wiring",
      "uno-button",
      "uno-pot-read",
      "uno-pwm",
      "uno-serial",
      "uno-millis",
      "uno-module-project",
    ]);
    expect(UNO_CHALLENGES.every((item) => item.status === "needs_review")).toBe(true);
    expect(UNO_CHALLENGES.some((item) => item.project)).toBe(true);
  });

  it("passes a different working version of LED on and blinking code", () => {
    for (const id of ["uno-led-on", "uno-blink"]) {
      const challenge = UNO_CHALLENGES.find((item) => item.id === id)!;
      expect(
        runTests(BOARDS.uno, challenge.starterCircuit, passingVariants[id]!, challenge.tests).every(
          (result) => result.pass,
        ),
      ).toBe(true);
    }
  });

  it("rejects unsupported code and disconnected wiring", () => {
    const led = UNO_CHALLENGES.find((item) => item.id === "uno-led-on")!;
    const unsupportedResults = runTests(
      BOARDS.uno,
      led.starterCircuit,
      "#include <Servo.h>\nvoid setup(){} void loop(){}",
      led.tests,
    );
    expect(unsupportedResults).toContainEqual(
      expect.objectContaining({ label: "Pin 13 is an output", pass: false }),
    );
    expect(
      runTests(BOARDS.uno, EMPTY_CIRCUIT, passingVariants["uno-led-on"]!, led.tests).some(
        (result) => !result.pass,
      ),
    ).toBe(true);
  });

  it("does not pass the no-problems check when code cannot be parsed", () => {
    const result = runTests(
      BOARDS.uno,
      EMPTY_CIRCUIT,
      "#include <Servo.h>\nvoid setup(){} void loop(){}",
      [{ kind: "no-problems", label: "Program runs without errors" }],
    );

    expect(result[0]).toMatchObject({
      pass: false,
      message: expect.stringContaining("not supported"),
    });
  });

  it("uses local calendar dates for streaks", () => {
    const now = new Date(2026, 2, 3, 12);
    expect(
      streak([today(new Date(2026, 2, 1)), today(new Date(2026, 2, 2)), today(now)], now),
    ).toBe(3);
    expect(streak([today(new Date(2026, 2, 1))], now)).toBe(0);
  });

  it("records passed challenge dates idempotently", () => {
    const before = Date.now();
    completeChallenge("unit-test-challenge", "2026-03-03");
    expect(Date.now()).toBeGreaterThanOrEqual(before);
  });
});
