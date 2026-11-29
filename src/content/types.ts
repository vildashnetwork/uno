import type { BoardId } from "@/sim/boards";
import type { Circuit } from "@/sim/circuit";
import type { TestSpec } from "@/sim/testSpec";

export type Block =
  | { t: "p"; text: string }
  | { t: "h"; text: string }
  | { t: "word"; word: string; meaning: string }
  | { t: "like"; text: string }
  | { t: "list"; items: string[] }
  | { t: "code"; code: string }
  | { t: "table"; head: string[]; rows: string[][] }
  | { t: "note"; text: string }
  | { t: "review"; text: string };

export interface QuizQ {
  q: string;
  options: string[];
  answer: number;
  why: string;
}

export interface Challenge {
  board: BoardId;
  task: string[];
  starterCode: string;
  starterCircuit: Circuit;
  tests: TestSpec[];
  hints: [string, string, string];
  solutionCode: string;
  solutionCircuit: Circuit;
}

export type LessonKind = "read" | "challenge" | "project" | "test";

export interface Lesson {
  id: string;
  blocks: Block[];
  quiz: QuizQ[];
  challenge: Challenge | null;
}

export interface LessonRef {
  id: string;
  title: string;
  kind: LessonKind;
  minutes: number;
}

export interface ModuleInfo {
  id: string;
  num: number;
  title: string;
  summary: string;
  lessons: LessonRef[];
  /** Topics that are planned but not written yet. Shown as "not written yet", never as lessons. */
  planned: string[];
}
