import type { BoardId } from "./boards";
import type { Circuit } from "./circuit";
import type { FromWorker, SimEngine, ToWorker } from "./engine";
import type { TestResult, TestSpec } from "./testSpec";
import type { SimState } from "./types";

/** Version 1 engine: the in-browser interpreter, running in a Web Worker. Browser only. */
export function createInterpreterEngine(): SimEngine {
  const worker = new Worker(new URL("./sim.worker.ts", import.meta.url), { type: "module" });
  const subs = new Set<(s: SimState) => void>();
  const waiting = new Map<number, (r: TestResult[]) => void>();
  let nextId = 1;
  const send = (m: ToWorker) => worker.postMessage(m);
  worker.onmessage = (e: MessageEvent<FromWorker>) => {
    const m = e.data;
    if (m.type === "state") subs.forEach((cb) => cb(m.state));
    else {
      waiting.get(m.id)?.(m.results);
      waiting.delete(m.id);
    }
  };
  return {
    name: "Circuit Class interpreter (version 1)",
    boards: ["uno", "nano", "mega", "esp32"],
    configure: (boardId: BoardId, circuit: Circuit) => send({ type: "configure", boardId, circuit }),
    run: (code) => send({ type: "run", code }),
    pause: () => send({ type: "pause" }),
    stop: () => send({ type: "stop" }),
    reset: (code) => send({ type: "reset", code }),
    step: (code) => send({ type: "step", code }),
    setSpeed: (value) => send({ type: "speed", value }),
    setInput: (partId, value) => send({ type: "input", partId, value }),
    serialIn: (text) => send({ type: "serialIn", text }),
    runTests: (code: string, tests: TestSpec[]) =>
      new Promise<TestResult[]>((resolve) => {
        const id = nextId++;
        waiting.set(id, resolve);
        send({ type: "test", id, code, tests });
      }),
    subscribe: (cb) => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    dispose: () => worker.terminate(),
  };
}
