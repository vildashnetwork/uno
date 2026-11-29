// Runs the interpreter away from the page, so a student's endless loop can never freeze the screen.
import { BOARDS, type BoardId } from "./boards";
import { EMPTY_CIRCUIT, type Circuit } from "./circuit";
import type { FromWorker, ToWorker } from "./engine";
import { Simulation } from "./interp/runtime";
import { runTests } from "./tests";

const ctx = self as unknown as { postMessage(m: FromWorker): void; onmessage: ((e: MessageEvent<ToWorker>) => void) | null };

let boardId: BoardId = "uno";
let circuit: Circuit = EMPTY_CIRCUIT;
let sim = new Simulation(BOARDS[boardId], circuit);
let mode: "idle" | "running" | "paused" = "idle";
let speed = 1;
let wall0 = 0;
let virt0 = 0;
let timer: ReturnType<typeof setTimeout> | undefined;

function post(): void {
  const s = sim.snapshot();
  const status = s.error ? "error" : s.status === "finished" ? "finished" : mode;
  ctx.postMessage({ type: "state", state: { ...s, status, line: mode === "idle" ? 0 : s.line } });
}
function rebase(): void {
  wall0 = performance.now();
  virt0 = sim.timeMs;
}
function tick(): void {
  timer = undefined;
  if (mode !== "running") return;
  const target = virt0 + (performance.now() - wall0) * speed;
  const reached = sim.runUntil(target, 60000);
  if (!reached) rebase();
  if (sim.status === "error" || sim.status === "finished") mode = "paused";
  post();
  if (mode === "running") timer = setTimeout(tick, 30);
}
function load(code: string): boolean {
  const err = sim.load(code);
  if (err) {
    mode = "idle";
    post();
    return false;
  }
  return true;
}

ctx.onmessage = (e) => {
  const m = e.data;
  switch (m.type) {
    case "configure": {
      if (m.boardId !== boardId) {
        const inputs = sim.inputs;
        boardId = m.boardId;
        sim = new Simulation(BOARDS[boardId], m.circuit);
        sim.inputs = inputs;
        mode = "idle";
      } else sim.setCircuit(m.circuit);
      circuit = m.circuit;
      post();
      break;
    }
    case "run":
      if (mode === "idle" || sim.error) {
        if (!load(m.code)) break;
      }
      mode = "running";
      rebase();
      if (timer === undefined) tick();
      break;
    case "pause":
      if (mode === "running") mode = "paused";
      post();
      break;
    case "stop":
      mode = "idle";
      sim.start();
      sim.error = null;
      if (!sim.hasProgram) sim.status = "idle";
      post();
      break;
    case "reset": {
      const was = mode;
      if (!load(m.code)) break;
      mode = was === "running" ? "running" : "paused";
      rebase();
      post();
      if (mode === "running" && timer === undefined) tick();
      break;
    }
    case "step":
      if (mode === "idle" || sim.error) {
        if (!load(m.code)) break;
      }
      mode = "paused";
      sim.stepLine();
      post();
      break;
    case "speed":
      speed = m.value;
      rebase();
      break;
    case "input":
      sim.setInput(m.partId, m.value);
      if (mode !== "running") post();
      break;
    case "serialIn":
      sim.serialInput(m.text);
      break;
    case "test":
      ctx.postMessage({ type: "tests", id: m.id, results: runTests(BOARDS[boardId], circuit, m.code, m.tests) });
      break;
  }
};
