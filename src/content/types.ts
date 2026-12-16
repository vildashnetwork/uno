import type { BoardId } from "@/sim/boards";
import type { Circuit } from "@/sim/circuit";
import type { TestSpec } from "@/sim/testSpec";

export type ContentStatus = "draft" | "needs_review" | "published";

export type Block =
  | { t: "p"; text: string }
  | { t: "h"; text: string }
  | { t: "word"; word: string; meaning: string }
  | { t: "like"; text: string }
  | { t: "list"; items: string[] }
  | { t: "code"; code: string }
  | { t: "table"; head: string[]; rows: string[][] }
  | { t: "note"; text: string }
  | { t: "diagram"; kind: string; caption?: string };

export interface GlossaryTerm {
  term: string;
  meaning: string;
  comparison?: string;
  language: "en";
}

export interface QuizQ {
  q: string;
  options: string[];
  answer: number;
  why: string;
}

export interface Challenge {
  board: BoardId;
  explanation: string;
  example: string;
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
  status: ContentStatus;
  title: string;
  blocks: Block[];
  quiz: QuizQ[];
  glossary: GlossaryTerm[];
  challenge: Challenge | null;
}

export interface LessonRef {
  id: string;
  title: string;
  kind: LessonKind;
  minutes: number;
  status?: ContentStatus;
}

export interface ModuleInfo {
  id: string;
  num: number;
  title: string;
  summary: string;
  lessons: LessonRef[];
  planned: string[];
  available?: boolean;
  status?: ContentStatus;
}

export type { BoardId };
