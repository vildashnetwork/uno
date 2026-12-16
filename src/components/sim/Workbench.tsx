import {
  CircleAlert,
  Pause,
  Play,
  Redo2,
  RotateCcw,
  RotateCw,
  SkipForward,
  Square,
  Trash2,
  TriangleAlert,
  Undo2,
} from "lucide-react";
import { lazy, Suspense, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { BOARD_IDS, BOARDS, type BoardId, type BoardProfile } from "@/sim/boards";
import {
  clampPart,
  COLS,
  mkPart,
  newId,
  nodeLabel,
  PART_DEFS,
  PART_TYPES,
  ROW_NAMES,
  terminals,
  type Circuit,
  type PartType,
} from "@/sim/circuit";
import type { Bench } from "./useBench";
import { SimCanvas, WIRE_COLORS } from "./SimCanvas";

const CodeEditor = lazy(() => import("./CodeEditor"));

const RESISTORS = [100, 220, 330, 470, 1000, 4700, 10000, 100000];
const LED_COLORS = ["red", "green", "yellow", "blue", "white"];
const SPEEDS = [0.25, 0.5, 1, 2, 5];
const STATUS: Record<string, string> = {
  idle: "Stopped",
  running: "Running",
  paused: "Paused",
  finished: "Finished",
  error: "Stopped by an error",
};
type Tab = "learn" | "code" | "circuit" | "serial";

/** Turns what a keyboard user types (13, A0, GND, a10, top+) into a point on the drawing. */
export function parseNode(text: string, board: BoardProfile): string | null {
  const t = text.trim();
  if (!t) return null;
  const rail = /^(top|bottom)\s*([+-])$/i.exec(t);
  if (rail) return `${rail[1]!.toLowerCase() === "top" ? "t" : "b"}${rail[2]}1`;
  const hole = /^([a-j])\s*(\d{1,2})$/i.exec(t);
  if (hole) {
    const col = Number(hole[2]);
    const row = ROW_NAMES.indexOf(hole[1]!.toLowerCase());
    return col >= 1 && col <= COLS && row >= 0 ? `h${col}.${row}` : null;
  }
  const pin = board.pins.find(
    (p) => p.label.toLowerCase() === t.toLowerCase() || p.id.toLowerCase() === t.toLowerCase(),
  );
  return pin ? `P${pin.id}` : null;
}

const btn =
  "inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg border bg-card px-3 text-sm font-semibold hover:bg-secondary disabled:opacity-40";

function RunBar({ bench }: { bench: Bench }) {
  const s = bench.state;
  const running = s.status === "running";
  return (
    <div className="rounded-xl border bg-card p-2">
      <div className="flex flex-wrap items-center gap-2">
        {running ? (
          <button type="button" className={btn} onClick={bench.pause}>
            <Pause className="size-4" aria-hidden="true" /> Pause
          </button>
        ) : (
          <button
            type="button"
            className={`${btn} border-primary bg-primary text-primary-foreground hover:bg-primary/90`}
            onClick={bench.run}
            disabled={!bench.ready}
          >
            <Play className="size-4" aria-hidden="true" /> Run
          </button>
        )}
        <button type="button" className={btn} onClick={bench.stop} disabled={s.status === "idle"}>
          <Square className="size-4" aria-hidden="true" /> Stop
        </button>
        <button
          type="button"
          className={btn}
          onClick={bench.reset}
          disabled={!bench.ready}
          title="Restart the current program from setup() without changing code or wiring"
        >
          <RotateCcw className="size-4" aria-hidden="true" /> Restart program
        </button>
        <button
          type="button"
          className={btn}
          onClick={bench.step}
          disabled={!bench.ready || running}
          title="Run one line, then pause"
        >
          <SkipForward className="size-4" aria-hidden="true" /> Step
        </button>
        <label className="flex items-center gap-1.5 text-sm font-semibold">
          Speed
          <select
            className="h-11 rounded-lg border bg-card px-2"
            value={bench.speed}
            onChange={(e) => bench.setSpeed(Number(e.target.value))}
          >
            {SPEEDS.map((x) => (
              <option key={x} value={x}>
                {x}x
              </option>
            ))}
          </select>
        </label>
        <p role="status" className="ml-auto text-sm font-semibold text-muted-foreground">
          {STATUS[s.status] ?? s.status} · {(s.timeMs / 1000).toFixed(1)} s
        </p>
      </div>
      {s.error && (
        <p role="alert" className="mt-2 flex gap-2 rounded-lg bg-destructive/15 px-3 py-2 text-sm">
          <CircleAlert className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
          <span>
            <strong>Line {s.error.line}:</strong> {s.error.message}
          </span>
        </p>
      )}
      <details className="mt-2 rounded-lg border px-3 py-2 text-sm">
        <summary className="min-h-10 cursor-pointer font-semibold">
          What do these controls do?
        </summary>
        <dl className="mt-2 grid gap-2 sm:grid-cols-2">
          <div>
            <dt className="font-bold">Run / Pause</dt>
            <dd>
              Run starts at setup() and repeats loop(); Pause freezes the simulation where it is.
            </dd>
          </div>
          <div>
            <dt className="font-bold">Stop</dt>
            <dd>Stops the current run. Your code and circuit stay in place.</dd>
          </div>
          <div>
            <dt className="font-bold">Restart program</dt>
            <dd>
              Starts the current code from setup() again and resets simulated variables and time. It
              does not reset your wiring.
            </dd>
          </div>
          <div>
            <dt className="font-bold">Step</dt>
            <dd>
              Advances to the next line of program execution, then pauses. A line containing delay()
              may advance simulated time.
            </dd>
          </div>
          <div>
            <dt className="font-bold">Speed</dt>
            <dd>
              Changes how quickly simulated time runs relative to your screen; it does not change
              delay() values in your code.
            </dd>
          </div>
          <div>
            <dt className="font-bold">Status and time</dt>
            <dd>
              Show whether the program is running and how much simulated time has elapsed. Errors
              include the source line when available.
            </dd>
          </div>
        </dl>
      </details>
    </div>
  );
}

function SerialPanel({ bench }: { bench: Bench }) {
  const [text, setText] = useState("");
  const box = useRef<HTMLPreElement>(null);
  useEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [bench.state.serial]);
  return (
    <section aria-label="Serial Monitor" className="rounded-xl border bg-card p-3">
      <h3 className="font-bold">Serial Monitor</h3>
      <pre
        ref={box}
        tabIndex={0}
        aria-live="off"
        className="mt-2 h-40 overflow-auto whitespace-pre-wrap break-words rounded-lg border bg-muted p-2 font-mono text-sm"
      >
        {bench.state.serial || "Nothing printed yet. Text from Serial.print() appears here."}
      </pre>
      <form
        className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          bench.sendSerial(`${text}\n`);
          setText("");
        }}
      >
        <input
          aria-label="Text to send to the board"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type text to send"
          className="h-11 min-w-0 rounded-lg border bg-background px-3"
        />
        <button type="submit" className={btn}>
          Send
        </button>
      </form>
    </section>
  );
}

function StatePanel({ bench }: { bench: Bench }) {
  const { pins, vars } = bench.state;
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
      <section aria-label="Pin states" className="rounded-xl border bg-card p-3">
        <h3 className="font-bold">Pin states</h3>
        {pins.length === 0 ? (
          <p className="mt-1 text-sm text-muted-foreground">No pin is in use yet.</p>
        ) : (
          <table className="mt-1 w-full text-left text-sm">
            <thead>
              <tr className="text-muted-foreground">
                <th scope="col" className="py-1 pr-2">
                  Pin
                </th>
                <th scope="col" className="py-1 pr-2">
                  Mode
                </th>
                <th scope="col" className="py-1 pr-2">
                  Value
                </th>
                <th scope="col" className="py-1">
                  Volts
                </th>
              </tr>
            </thead>
            <tbody>
              {pins.map((p) => (
                <tr key={p.id} className="border-t">
                  <td className="py-1 pr-2 font-semibold">{p.id}</td>
                  <td className="py-1 pr-2">{p.mode}</td>
                  <td className="py-1 pr-2">{p.value}</td>
                  <td className="py-1">{p.volts}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
      <section aria-label="Variables" className="rounded-xl border bg-card p-3">
        <h3 className="font-bold">Variables</h3>
        {vars.length === 0 ? (
          <p className="mt-1 text-sm text-muted-foreground">
            Run or step the program to see its variables.
          </p>
        ) : (
          <table className="mt-1 w-full text-left text-sm">
            <tbody>
              {vars.map((v, i) => (
                <tr key={`${v.name}${i}`} className="border-t first:border-t-0">
                  <td className="py-1 pr-2 font-mono font-semibold">{v.name}</td>
                  <td className="py-1 pr-2 text-muted-foreground">{v.type}</td>
                  <td className="break-all py-1 font-mono">{v.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}

function CircuitPanel({
  bench,
  allowBoardChange,
  svgRef,
}: {
  bench: Bench;
  allowBoardChange: boolean;
  svgRef: RefObject<SVGSVGElement | null>;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const [color, setColor] = useState("green");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [typed, setTyped] = useState("");
  const { circuit, board } = bench;
  const part = circuit.parts.find((p) => p.id === selected);
  const wire = circuit.wires.find((w) => w.id === selected);
  const ps = part ? bench.state.parts[part.id] : undefined;

  const change = (c: Circuit) => bench.setCircuit(c, true);
  const addWire = (a: string, b: string) => {
    if (a === b) return;
    change({ ...circuit, wires: [...circuit.wires, { id: newId("w"), a, b, color }] });
  };
  const onNode = (node: string) => {
    setSelected(null);
    if (!pending) return setPending(node);
    if (pending !== node) addWire(pending, node);
    setPending(null);
  };
  const addPart = (type: PartType) => {
    const n = circuit.parts.length;
    const p = clampPart(mkPart(newId("p"), type, 3 + ((n * 5) % 25), n % 2 === 0 ? 2 : 7));
    change({ ...circuit, parts: [...circuit.parts, p] });
    setSelected(p.id);
  };
  const editPart = (patch: Partial<NonNullable<typeof part>>) => {
    if (!part) return;
    change({
      ...circuit,
      parts: circuit.parts.map((p) => (p.id === part.id ? clampPart({ ...p, ...patch }) : p)),
    });
  };
  const remove = () => {
    if (!selected) return;
    change({
      parts: circuit.parts.filter((p) => p.id !== selected),
      wires: circuit.wires.filter((w) => w.id !== selected),
    });
    setSelected(null);
  };
  const warnings = bench.state.warnings;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {allowBoardChange && (
          <label className="flex items-center gap-1.5 text-sm font-semibold">
            Board
            <select
              className="h-11 rounded-lg border bg-card px-2"
              value={bench.boardId}
              onChange={(e) => bench.setBoardId(e.target.value as BoardId)}
            >
              {BOARD_IDS.map((id) => (
                <option key={id} value={id}>
                  {BOARDS[id].name}
                </option>
              ))}
            </select>
          </label>
        )}
        <select
          aria-label="Add a part"
          className="h-11 rounded-lg border bg-card px-2 text-sm font-semibold"
          value=""
          onChange={(e) => {
            if (e.target.value) addPart(e.target.value as PartType);
          }}
        >
          <option value="">+ Add a part</option>
          {PART_TYPES.map((t) => (
            <option key={t} value={t}>
              {PART_DEFS[t].label}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-1.5 text-sm font-semibold">
          Wire
          <select
            className="h-11 rounded-lg border bg-card px-2"
            value={color}
            onChange={(e) => setColor(e.target.value)}
          >
            {Object.keys(WIRE_COLORS).map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className={btn}
          onClick={bench.undo}
          disabled={!bench.canUndo}
          aria-label="Undo"
        >
          <Undo2 className="size-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          className={btn}
          onClick={bench.redo}
          disabled={!bench.canRedo}
          aria-label="Redo"
        >
          <Redo2 className="size-4" aria-hidden="true" />
        </button>
      </div>

      <p role="status" className="text-sm text-muted-foreground">
        {pending ? (
          <>
            The wire starts at{" "}
            <strong className="text-foreground">{nodeLabel(pending, board)}</strong>. Tap the second
            point.{" "}
            <button
              type="button"
              className="font-semibold text-primary underline"
              onClick={() => setPending(null)}
            >
              Cancel
            </button>
          </>
        ) : (
          "To wire: tap a pin or breadboard hole, then tap the second point. Drag a part to move it; select a part or wire to edit or delete it. Wire colour is visual only."
        )}
      </p>
      <details className="rounded-lg border bg-card px-3 py-2 text-sm">
        <summary className="min-h-10 cursor-pointer font-semibold">
          How this breadboard model connects
        </summary>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
          <li>
            In each numbered column, holes a-e are connected together. Holes f-j form a separate
            connected group.
          </li>
          <li>The centre trench separates the two groups; it does not connect across the gap.</li>
          <li>
            The four rails (top +, top -, bottom +, bottom -) are separate from one another. In this
            simulator each rail is continuous end-to-end; real breadboards may have breaks.
          </li>
          <li>
            Parts and wires connect only where their simulated terminals meet. A visual crossing is
            not an electrical connection.
          </li>
        </ul>
      </details>

      <SimCanvas
        board={board}
        circuit={circuit}
        state={bench.state}
        selected={selected}
        pending={pending}
        svgRef={svgRef}
        onSelect={(id) => {
          setSelected(id);
          setPending(null);
        }}
        onNode={onNode}
        onChange={bench.setCircuit}
        onInput={bench.setInput}
      />

      {part && (
        <section aria-label="Selected part" className="rounded-xl border bg-card p-3">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="mr-auto font-bold">{PART_DEFS[part.type].label}</h3>
            <button
              type="button"
              className={btn}
              onClick={() => editPart({ rot: (part.rot + 1) % 4 })}
            >
              <RotateCw className="size-4" aria-hidden="true" /> Rotate
            </button>
            <button type="button" className={btn} onClick={remove}>
              <Trash2 className="size-4" aria-hidden="true" /> Delete
            </button>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">{PART_DEFS[part.type].help}</p>
          <p className="mt-2 text-sm">
            <strong>Terminals:</strong>{" "}
            {terminals(part)
              .map((terminal) => `${terminal.name} at ${nodeLabel(terminal.node, board)}`)
              .join(" · ")}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
            {part.type === "resistor" && (
              <label className="flex items-center gap-1.5 font-semibold">
                Value
                <select
                  className="h-11 rounded-lg border bg-card px-2"
                  value={part.value}
                  onChange={(e) => editPart({ value: Number(e.target.value) })}
                >
                  {RESISTORS.map((r) => (
                    <option key={r} value={r}>
                      {r >= 1000 ? `${r / 1000} kΩ` : `${r} Ω`}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {part.type === "led" && (
              <label className="flex items-center gap-1.5 font-semibold">
                Colour
                <select
                  className="h-11 rounded-lg border bg-card px-2"
                  value={part.color}
                  onChange={(e) => editPart({ color: e.target.value })}
                >
                  {LED_COLORS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {(part.type === "pot" || part.type === "ldr") && (
              <label className="flex min-w-0 flex-1 items-center gap-2 font-semibold">
                {part.type === "pot" ? "Turn the knob" : "Light (dark to bright)"}
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={bench.inputs[part.id] ?? 0.5}
                  onChange={(e) => bench.setInput(part.id, Number(e.target.value))}
                  className="h-11 min-w-0 flex-1"
                />
              </label>
            )}
            {part.type === "lm35" && (
              <label className="flex min-w-0 flex-1 items-center gap-2 font-semibold">
                Temperature: {bench.inputs[part.id] ?? 25} °C
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={bench.inputs[part.id] ?? 25}
                  onChange={(e) => bench.setInput(part.id, Number(e.target.value))}
                  className="h-11 min-w-0 flex-1"
                />
              </label>
            )}
            {part.type === "button" && (
              <label className="flex items-center gap-2 font-semibold">
                <input
                  type="checkbox"
                  className="size-5"
                  checked={(bench.inputs[part.id] ?? 0) > 0}
                  onChange={(e) => bench.setInput(part.id, e.target.checked ? 1 : 0)}
                />
                Keep it pressed
              </label>
            )}
            {ps && (part.type === "led" || part.type === "resistor" || part.type === "motor") && (
              <span className="text-muted-foreground">Current: {ps.mA.toFixed(1)} mA</span>
            )}
            {ps?.burnt && (
              <strong className="text-destructive">Too much current: this part would burn.</strong>
            )}
          </div>
        </section>
      )}
      {wire && (
        <section
          aria-label="Selected wire"
          className="flex flex-wrap items-center gap-2 rounded-xl border bg-card p-3"
        >
          <p className="mr-auto text-sm">
            <strong>Wire</strong> from {nodeLabel(wire.a, board)} to {nodeLabel(wire.b, board)}
          </p>
          <button type="button" className={btn} onClick={remove}>
            <Trash2 className="size-4" aria-hidden="true" /> Delete
          </button>
        </section>
      )}

      {warnings.length > 0 && (
        <ul aria-label="Circuit checks" className="space-y-2">
          {warnings.map((w, i) => (
            <li
              key={`${w.code}${i}`}
              className={`flex gap-2 rounded-lg border px-3 py-2 text-sm ${w.level === "error" ? "border-destructive bg-destructive/10" : "border-warning bg-warning/15"}`}
            >
              <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>{w.message}</span>
            </li>
          ))}
        </ul>
      )}

      <details className="rounded-xl border bg-card p-3 text-sm">
        <summary className="cursor-pointer font-semibold">
          Add a wire by typing (for keyboard users)
        </summary>
        <form
          className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
          onSubmit={(e) => {
            e.preventDefault();
            const a = parseNode(from, board);
            const b = parseNode(to, board);
            if (!a || !b)
              return setTyped(
                "Type a pin name (13, A0, GND, 5V), a hole (a10) or a rail (top+, bottom-).",
              );
            addWire(a, b);
            setTyped(`Wire added from ${nodeLabel(a, board)} to ${nodeLabel(b, board)}.`);
            setFrom("");
            setTo("");
          }}
        >
          <input
            aria-label="Wire from"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            placeholder="From, for example 13"
            className="h-11 min-w-0 rounded-lg border bg-background px-3"
          />
          <input
            aria-label="Wire to"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            placeholder="To, for example a10"
            className="h-11 min-w-0 rounded-lg border bg-background px-3"
          />
          <button type="submit" className={`${btn} col-span-2 sm:col-span-1`}>
            Add wire
          </button>
        </form>
        {typed && (
          <p role="status" className="mt-2">
            {typed}
          </p>
        )}
      </details>
    </div>
  );
}

interface Props {
  bench: Bench;
  learn: ReactNode;
  learnLabel?: string;
  allowBoardChange?: boolean;
  svgRef?: RefObject<SVGSVGElement | null>;
}

/** The three-panel workbench. On phones the panels become tabs: Learn | Code | Circuit | Serial. */
export function Workbench({
  bench,
  learn,
  learnLabel = "Learn",
  allowBoardChange = false,
  svgRef,
}: Props) {
  const [tab, setTab] = useState<Tab>("learn");
  const ownRef = useRef<SVGSVGElement | null>(null);
  const ref = svgRef ?? ownRef;
  const s = bench.state;
  const show = (t: Tab) => (tab === t ? "block" : "hidden lg:block");
  const tabs: { id: Tab; label: string }[] = [
    { id: "learn", label: learnLabel },
    { id: "code", label: "Code" },
    { id: "circuit", label: "Circuit" },
    { id: "serial", label: "Serial" },
  ];

  return (
    <div className="space-y-3">
      <div
        role="tablist"
        aria-label="Workbench panels"
        className="sticky top-14 z-30 grid grid-cols-4 gap-1 rounded-xl border bg-background p-1 lg:hidden"
      >
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            onClick={() => setTab(t.id)}
            className={`h-11 min-w-0 truncate rounded-lg text-sm font-bold ${tab === t.id ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <RunBar bench={bench} />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)_minmax(0,1.25fr)]">
        <div
          id="panel-learn"
          role="tabpanel"
          aria-labelledby="tab-learn"
          className={`${show("learn")} min-w-0`}
        >
          {learn}
        </div>
        <div className="min-w-0 space-y-3">
          <div
            id="panel-code"
            role="tabpanel"
            aria-labelledby="tab-code"
            className={`${show("code")} h-[58vh] lg:h-[calc(100vh-24rem)] lg:min-h-80`}
          >
            {bench.ready ? (
              <Suspense fallback={<p role="status">Loading the code editor…</p>}>
                <CodeEditor
                  value={bench.code}
                  onChange={bench.setCode}
                  activeLine={s.status === "idle" ? 0 : s.line}
                  errorLine={s.error?.line ?? 0}
                />
              </Suspense>
            ) : (
              <p role="status">Loading the code editor…</p>
            )}
          </div>
          <div
            id="panel-serial"
            role="tabpanel"
            aria-labelledby="tab-serial"
            className={`${show("serial")} space-y-3`}
          >
            <SerialPanel bench={bench} />
            <div className="lg:hidden">
              <StatePanel bench={bench} />
            </div>
          </div>
        </div>
        <div
          id="panel-circuit"
          role="tabpanel"
          aria-labelledby="tab-circuit"
          className={`${show("circuit")} min-w-0 space-y-3`}
        >
          <CircuitPanel bench={bench} allowBoardChange={allowBoardChange} svgRef={ref} />
          <div className="hidden lg:block">
            <StatePanel bench={bench} />
          </div>
        </div>
      </div>
    </div>
  );
}
