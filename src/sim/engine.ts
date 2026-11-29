// The engine boundary. The user interface only talks to this interface, so another engine can be
// added later without touching the screens: for example real AVR emulation with avr8js (MIT),
// fed by a compile server, for Uno, Nano and Mega. avr8js does NOT emulate the ESP32; that board
// needs a different engine.
import type { BoardId } from "./boards";
import type { Circuit } from "./circuit";
import type { TestResult, TestSpec } from "./testSpec";
import type { SimState } from "./types";

export interface SimEngine {
  readonly name: string;
  readonly boards: BoardId[];
  configure(boardId: BoardId, circuit: Circuit): void;
  run(code: string): void;
  pause(): void;
  stop(): void;
  reset(code: string): void;
  step(code: string): void;
  setSpeed(x: number): void;
  setInput(partId: string, value: number): void;
  serialIn(text: string): void;
  runTests(code: string, tests: TestSpec[]): Promise<TestResult[]>;
  subscribe(cb: (s: SimState) => void): () => void;
  dispose(): void;
}

export type ToWorker =
  | { type: "configure"; boardId: BoardId; circuit: Circuit }
  | { type: "run"; code: string }
  | { type: "pause" }
  | { type: "stop" }
  | { type: "reset"; code: string }
  | { type: "step"; code: string }
  | { type: "speed"; value: number }
  | { type: "input"; partId: string; value: number }
  | { type: "serialIn"; text: string }
  | { type: "test"; id: number; code: string; tests: TestSpec[] };

export type FromWorker = { type: "state"; state: SimState } | { type: "tests"; id: number; results: TestResult[] };
