import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BOARDS, type BoardId, type BoardProfile } from "@/sim/boards";
import type { Circuit } from "@/sim/circuit";
import type { SimEngine } from "@/sim/engine";
import { createInterpreterEngine } from "@/sim/interpreterEngine";
import type { TestResult, TestSpec } from "@/sim/testSpec";
import { EMPTY_STATE, type SimState } from "@/sim/types";

export interface Bench {
  boardId: BoardId;
  board: BoardProfile;
  circuit: Circuit;
  code: string;
  state: SimState;
  inputs: Record<string, number>;
  speed: number;
  ready: boolean;
  canUndo: boolean;
  canRedo: boolean;
  setBoardId: (id: BoardId) => void;
  setCode: (code: string) => void;
  /** commit=false while a part is being dragged, so one drag is one undo step. */
  setCircuit: (c: Circuit, commit: boolean) => void;
  load: (boardId: BoardId, circuit: Circuit, code: string) => void;
  undo: () => void;
  redo: () => void;
  run: () => void;
  pause: () => void;
  stop: () => void;
  reset: () => void;
  step: () => void;
  setSpeed: (x: number) => void;
  setInput: (partId: string, v: number) => void;
  sendSerial: (text: string) => void;
  runTests: (tests: TestSpec[]) => Promise<TestResult[]>;
}

/** Owns one simulator engine and the circuit, code and undo history that feed it. */
export function useBench(init: { boardId: BoardId; circuit: Circuit; code: string }): Bench {
  const [boardId, setBoard] = useState<BoardId>(init.boardId);
  const [circuit, setCirc] = useState<Circuit>(init.circuit);
  const [code, setCodeState] = useState(init.code);
  const [state, setState] = useState<SimState>(EMPTY_STATE);
  const [inputs, setInputs] = useState<Record<string, number>>({});
  const [speed, setSpeedState] = useState(1);
  const [ready, setReady] = useState(false);
  const [hist, setHist] = useState<{ past: Circuit[]; future: Circuit[] }>({ past: [], future: [] });
  const engine = useRef<SimEngine | null>(null);
  const codeRef = useRef(code);
  codeRef.current = code;
  const circuitRef = useRef(circuit);
  circuitRef.current = circuit;
  const dragStart = useRef<Circuit | null>(null);

  useEffect(() => {
    const e = createInterpreterEngine();
    engine.current = e;
    const off = e.subscribe(setState);
    setReady(true);
    return () => {
      off();
      e.dispose();
      engine.current = null;
    };
  }, []);

  useEffect(() => {
    if (ready) engine.current?.configure(boardId, circuit);
  }, [ready, boardId, circuit]);

  const setCircuit = useCallback((c: Circuit, commit: boolean) => {
    const before = dragStart.current ?? circuitRef.current;
    if (!commit) {
      dragStart.current = before;
      setCirc(c);
      return;
    }
    dragStart.current = null;
    setCirc(c);
    if (before !== c) setHist((h) => ({ past: [...h.past.slice(-49), before], future: [] }));
  }, []);

  const undo = useCallback(() => {
    setHist((h) => {
      const prev = h.past[h.past.length - 1];
      if (!prev) return h;
      const now = circuitRef.current;
      setCirc(prev);
      return { past: h.past.slice(0, -1), future: [now, ...h.future] };
    });
  }, []);
  const redo = useCallback(() => {
    setHist((h) => {
      const next = h.future[0];
      if (!next) return h;
      const now = circuitRef.current;
      setCirc(next);
      return { past: [...h.past, now], future: h.future.slice(1) };
    });
  }, []);

  const api = useMemo(
    () => ({
      setBoardId: (id: BoardId) => {
        engine.current?.stop();
        setBoard(id);
      },
      setCode: (c: string) => setCodeState(c),
      load: (id: BoardId, c: Circuit, src: string) => {
        engine.current?.stop();
        setBoard(id);
        setCirc(c);
        setCodeState(src);
        setHist({ past: [], future: [] });
        setInputs({});
      },
      run: () => engine.current?.run(codeRef.current),
      pause: () => engine.current?.pause(),
      stop: () => engine.current?.stop(),
      reset: () => engine.current?.reset(codeRef.current),
      step: () => engine.current?.step(codeRef.current),
      setSpeed: (x: number) => {
        setSpeedState(x);
        engine.current?.setSpeed(x);
      },
      setInput: (partId: string, v: number) => {
        setInputs((i) => ({ ...i, [partId]: v }));
        engine.current?.setInput(partId, v);
      },
      sendSerial: (text: string) => engine.current?.serialIn(text),
      runTests: (tests: TestSpec[]) => engine.current?.runTests(codeRef.current, tests) ?? Promise.resolve([]),
    }),
    [],
  );

  return {
    boardId,
    board: BOARDS[boardId],
    circuit,
    code,
    state,
    inputs,
    speed,
    ready,
    canUndo: hist.past.length > 0,
    canRedo: hist.future.length > 0,
    setCircuit,
    undo,
    redo,
    ...api,
  };
}
