// Guest-mode progress, kept on the device. Signed-in sync is added on top of this store.
import { useSyncExternalStore } from "react";
import type { Circuit } from "@/sim/circuit";

export interface SavedProject {
  id: string;
  name: string;
  board: string;
  code: string;
  circuit: Circuit;
  at: number;
}
export interface ProgressData {
  done: Record<string, number>;
  tries: Record<string, number>;
  code: Record<string, string>;
  circuits: Record<string, Circuit>;
  mistakes: Record<string, number>;
  days: string[];
  last: string;
  projects: SavedProject[];
  examBest: number;
}

const KEY = "circuit-class-progress-v1";
const EMPTY: ProgressData = { done: {}, tries: {}, code: {}, circuits: {}, mistakes: {}, days: [], last: "", projects: [], examBest: 0 };
let cache: ProgressData | null = null;
const listeners = new Set<() => void>();

function read(): ProgressData {
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(KEY);
    cache = raw ? { ...EMPTY, ...(JSON.parse(raw) as Partial<ProgressData>) } : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

export function updateProgress(fn: (p: ProgressData) => ProgressData): void {
  cache = fn(read());
  try {
    window.localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    // Storage full or blocked: progress stays in memory for this visit.
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void): () => void {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useProgress(): ProgressData {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function today(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function completeLesson(id: string): void {
  updateProgress((p) => ({
    ...p,
    done: p.done[id] ? p.done : { ...p.done, [id]: Date.now() },
    days: p.days.includes(today()) ? p.days : [...p.days, today()],
  }));
}
export function setLast(id: string): void {
  updateProgress((p) => (p.last === id ? p : { ...p, last: id }));
}
export function addTry(id: string, failed: string[]): void {
  updateProgress((p) => {
    const mistakes = { ...p.mistakes };
    for (const f of failed) mistakes[f] = (mistakes[f] ?? 0) + 1;
    return { ...p, tries: { ...p.tries, [id]: (p.tries[id] ?? 0) + 1 }, mistakes };
  });
}
export function saveWork(id: string, code: string, circuit: Circuit): void {
  updateProgress((p) => ({ ...p, code: { ...p.code, [id]: code }, circuits: { ...p.circuits, [id]: circuit } }));
}

/** Days in a row with at least one finished lesson, counting today or yesterday as the last day. */
export function streak(days: string[], now = new Date()): number {
  const set = new Set(days);
  const d = new Date(now);
  if (!set.has(today(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(today(d))) {
    n += 1;
    d.setDate(d.getDate() - 1);
  }
  return n;
}
