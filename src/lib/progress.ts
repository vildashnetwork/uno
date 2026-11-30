// Guest-mode progress, kept on this device. No account or personal data is needed.
import { useSyncExternalStore } from "react";
import type { Circuit } from "@/sim/circuit";

export interface SavedProject { id: string; name: string; board: string; code: string; circuit: Circuit; at: number }
export interface ProgressData {
  done: Record<string, number>;
  passedChallenges: Record<string, number>;
  tries: Record<string, number>;
  code: Record<string, string>;
  circuits: Record<string, Circuit>;
  mistakes: Record<string, number>;
  days: string[];
  last: string;
  projects: SavedProject[];
  badges: string[];
  examBest: number;
}

const KEY = "circuit-class-progress-v1";
const EMPTY: ProgressData = { done: {}, passedChallenges: {}, tries: {}, code: {}, circuits: {}, mistakes: {}, days: [], last: "", projects: [], badges: [], examBest: 0 };
let cache: ProgressData | null = null;
const listeners = new Set<() => void>();
function read(): ProgressData {
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(KEY);
    const saved = raw ? JSON.parse(raw) as Partial<ProgressData> : {};
    cache = { ...EMPTY, ...saved, passedChallenges: saved.passedChallenges ?? {}, badges: saved.badges ?? [] };
  } catch { cache = EMPTY; }
  return cache;
}
export function updateProgress(fn: (p: ProgressData) => ProgressData): void {
  cache = fn(read());
  try { window.localStorage.setItem(KEY, JSON.stringify(cache)); } catch { /* Keep this visit in memory if storage is blocked or full. */ }
  listeners.forEach((listener) => listener());
}
function subscribe(listener: () => void): () => void { listeners.add(listener); return () => listeners.delete(listener); }
export function useProgress(): ProgressData { return useSyncExternalStore(subscribe, read, () => EMPTY); }
export function today(d = new Date()): string { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }
export function completeLesson(id: string, date = today()): void {
  updateProgress((p) => ({ ...p, done: p.done[id] ? p.done : { ...p.done, [id]: Date.now() }, days: p.days.includes(date) ? p.days : [...p.days, date] }));
}
export function completeChallenge(id: string, date = today()): void {
  updateProgress((p) => {
    const passedChallenges = p.passedChallenges[id] ? p.passedChallenges : { ...p.passedChallenges, [id]: Date.now() };
    const days = p.days.includes(date) ? p.days : [...p.days, date];
    const count = Object.keys(passedChallenges).length;
    const badges = [...new Set([...p.badges, ...(count >= 1 ? ["first-challenge"] : []), ...(count >= 5 ? ["five-challenges"] : []), ...(count >= 8 ? ["eight-challenges"] : [])])];
    return { ...p, passedChallenges, days, badges };
  });
}
export function setLast(id: string): void { updateProgress((p) => p.last === id ? p : { ...p, last: id }); }
export function addTry(id: string, failed: string[]): void {
  updateProgress((p) => { const mistakes = { ...p.mistakes }; for (const f of failed) mistakes[f] = (mistakes[f] ?? 0) + 1; return { ...p, tries: { ...p.tries, [id]: (p.tries[id] ?? 0) + 1 }, mistakes }; });
}
export function saveWork(id: string, code: string, circuit: Circuit): void { updateProgress((p) => ({ ...p, code: { ...p.code, [id]: code }, circuits: { ...p.circuits, [id]: circuit } })); }
export function resetChallengeWork(id: string): void { updateProgress((p) => ({ ...p, code: Object.fromEntries(Object.entries(p.code).filter(([key]) => key !== id)), circuits: Object.fromEntries(Object.entries(p.circuits).filter(([key]) => key !== id)) })); }
export function streak(days: string[], now = new Date()): number {
  const set = new Set(days); const d = new Date(now); if (!set.has(today(d))) d.setDate(d.getDate() - 1);
  let count = 0; while (set.has(today(d))) { count += 1; d.setDate(d.getDate() - 1); } return count;
}
