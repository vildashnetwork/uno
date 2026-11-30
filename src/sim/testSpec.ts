// Automatic tests for a challenge. Every test checks behaviour (pins, timing, serial text,
// wiring that really conducts), never the exact text of the student's code.
export interface ScenarioStep {
  atMs: number;
  press?: string;
  release?: string;
  pot?: { pin: string; pos: number };
  /** Sets every light sensor (0 dark to 1 bright) or every LM35 (degrees Celsius). */
  sensor?: { type: "ldr" | "lm35"; value: number };
  expectTone?: { pin: string; min: number; max: number };
  expectPin?: { pin: string; level: number };
  expectPwm?: { pin: string; min: number; max: number };
  expectSerial?: string;
  expectLastNumber?: { min: number; max: number };
}

export type TestSpec =
  | { kind: "led-lit"; label: string; count: number }
  | { kind: "wiring-led"; label: string; pin: string }
  | { kind: "wiring-button"; label: string; pin: string }
  | { kind: "wiring-pot"; label: string; pin: string }
  | { kind: "no-problems"; label: string }
  | { kind: "pin-mode"; label: string; pin: string; mode: "output" | "input" | "pullup" }
  | { kind: "blink"; label: string; pin: string; highMs: number; lowMs: number; tolerancePct: number; cycles: number }
  | { kind: "sequence"; label: string; steps: { pins: Record<string, number>; ms: number }[] }
  | { kind: "scenario"; label: string; steps: ScenarioStep[] }
  | { kind: "serial-includes"; label: string; texts: string[]; withinMs: number }
  | { kind: "no-delay"; label: string; runMs: number };

export interface TestResult {
  label: string;
  pass: boolean;
  message: string;
}
