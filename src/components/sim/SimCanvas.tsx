import { Maximize, Minus, Plus } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent, type RefObject } from "react";
import type { BoardProfile } from "@/sim/boards";
import { clampPart, COLS, RAILS, ROW_NAMES, ROWS, type Circuit } from "@/sim/circuit";
import { colX, geometry, nearestHole, nearestNode, nodeXY, railY, rowY } from "@/sim/layout";
import type { SimState } from "@/sim/types";
import { PartView } from "./PartView";

export const WIRE_COLORS: Record<string, string> = { red: "#e5352b", black: "#26292e", green: "#27b34a", blue: "#2f7df0", yellow: "#e8b90e", orange: "#f28c1b" };

interface Props {
  board: BoardProfile;
  circuit: Circuit;
  state: SimState;
  selected: string | null;
  pending: string | null;
  svgRef: RefObject<SVGSVGElement | null>;
  onSelect: (id: string | null) => void;
  onNode: (node: string) => void;
  onChange: (c: Circuit, commit: boolean) => void;
  onInput: (partId: string, v: number) => void;
}

interface View {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function SimCanvas({ board, circuit, state, selected, pending, svgRef, onSelect, onNode, onChange, onInput }: Props) {
  const geo = useMemo(() => geometry(board), [board]);
  const [view, setView] = useState<View>({ x: 0, y: 0, w: geo.width, h: geo.height });
  useEffect(() => setView({ x: 0, y: 0, w: geo.width, h: geo.height }), [geo]);

  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<
    | { kind: "pan"; sx: number; sy: number; view: View; moved: boolean }
    | { kind: "part"; id: string; sx: number; sy: number; ox: number; oy: number; moved: boolean }
    | { kind: "cap"; id: string }
    | { kind: "pinch"; dist: number; view: View }
    | null
  >(null);
  const circuitRef = useRef(circuit);
  circuitRef.current = circuit;

  const toSvg = (e: { clientX: number; clientY: number }) => {
    const svg = svgRef.current;
    const ctm = svg?.getScreenCTM();
    if (!svg || !ctm) return { x: 0, y: 0, k: 1 };
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    return { x: p.x, y: p.y, k: ctm.a || 1 };
  };

  const zoom = (f: number) =>
    setView((v) => {
      const w = Math.min(geo.width * 1.3, Math.max(geo.width / 8, v.w / f));
      const h = (w * geo.height) / geo.width;
      return { x: v.x + (v.w - w) / 2, y: v.y + (v.h - h) / 2, w, h };
    });

  const down = (e: RPointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    svg.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      const [p1, p2] = [...pointers.current.values()];
      gesture.current = { kind: "pinch", dist: Math.hypot(p1!.x - p2!.x, p1!.y - p2!.y), view };
      return;
    }
    const target = e.target as Element;
    const cap = target.closest("[data-cap]")?.getAttribute("data-cap");
    if (cap) {
      gesture.current = { kind: "cap", id: cap };
      onInput(cap, 1);
      return;
    }
    const partId = target.closest("[data-part]")?.getAttribute("data-part");
    const part = partId ? circuit.parts.find((p) => p.id === partId) : undefined;
    if (part) {
      const xy = nodeXY(`h${part.col}.${part.row}`, geo) ?? { x: 0, y: 0 };
      gesture.current = { kind: "part", id: part.id, sx: e.clientX, sy: e.clientY, ox: xy.x, oy: xy.y, moved: false };
      return;
    }
    gesture.current = { kind: "pan", sx: e.clientX, sy: e.clientY, view, moved: false };
  };

  const move = (e: RPointerEvent<SVGSVGElement>) => {
    const g = gesture.current;
    if (!g) return;
    if (pointers.current.has(e.pointerId)) pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const k = toSvg(e).k;
    if (g.kind === "pinch") {
      const [p1, p2] = [...pointers.current.values()];
      if (!p1 || !p2) return;
      const f = Math.hypot(p1.x - p2.x, p1.y - p2.y) / Math.max(1, g.dist);
      const w = Math.min(geo.width * 1.3, Math.max(geo.width / 8, g.view.w / f));
      const h = (w * geo.height) / geo.width;
      setView({ x: g.view.x + (g.view.w - w) / 2, y: g.view.y + (g.view.h - h) / 2, w, h });
      return;
    }
    if (g.kind === "pan") {
      const dx = e.clientX - g.sx;
      const dy = e.clientY - g.sy;
      if (!g.moved && Math.hypot(dx, dy) < 6) return;
      g.moved = true;
      setView({ ...g.view, x: g.view.x - dx / k, y: g.view.y - dy / k });
      return;
    }
    if (g.kind === "part") {
      const dx = (e.clientX - g.sx) / k;
      const dy = (e.clientY - g.sy) / k;
      if (!g.moved && Math.hypot(dx, dy) < 6) return;
      g.moved = true;
      const hole = nearestHole(geo, g.ox + dx, g.oy + dy);
      const cur = circuitRef.current;
      const part = cur.parts.find((p) => p.id === g.id);
      if (!part) return;
      const next = clampPart({ ...part, col: hole.col, row: hole.row });
      if (next.col === part.col && next.row === part.row) return;
      onChange({ ...cur, parts: cur.parts.map((p) => (p.id === g.id ? next : p)) }, false);
    }
  };

  const up = (e: RPointerEvent<SVGSVGElement>) => {
    pointers.current.delete(e.pointerId);
    const g = gesture.current;
    gesture.current = null;
    if (!g) return;
    if (g.kind === "cap") onInput(g.id, 0);
    else if (g.kind === "part") {
      if (g.moved) onChange(circuitRef.current, true);
      onSelect(g.id);
    } else if (g.kind === "pan" && !g.moved) {
      const target = e.target as Element;
      const wire = target.closest("[data-wire]")?.getAttribute("data-wire");
      if (wire) {
        onSelect(wire);
        return;
      }
      const p = toSvg(e);
      const node = nearestNode(geo, board, p.x, p.y);
      if (node) onNode(node);
      else onSelect(null);
    }
  };

  const flagged = new Set(state.warnings.filter((w) => w.level === "error" && w.partId).map((w) => w.partId));
  const pend = pending ? nodeXY(pending, geo) : null;
  const B = geo.board;

  return (
    <div className="relative overflow-hidden rounded-lg border bg-bench">
      <svg
        ref={svgRef}
        viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
        role="img"
        aria-label={`Breadboard with a ${board.name}, ${circuit.parts.length} parts and ${circuit.wires.length} wires`}
        className="block h-[58vh] min-h-72 w-full touch-none select-none lg:h-[calc(100vh-17rem)]"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        {/* Board */}
        <rect x={B.x} y={B.y} width={B.w} height={B.h} rx={10} className="fill-pcb" />
        <text x={B.x + 14} y={B.y + 22} fontSize={14} fontWeight={700} fill="#ffffff">
          {board.name}
        </text>
        <rect x={B.x + B.w - 150} y={B.y + 10} width={64} height={22} rx={3} fill="#1c1c1e" />
        <text x={B.x + B.w - 118} y={B.y + 25} fontSize={8} textAnchor="middle" fill="#ffffff">
          {board.mcu.split(" ")[0]}
        </text>
        <circle cx={B.x + B.w - 60} cy={B.y + 21} r={6} fill="#f2c21b" opacity={0.25 + 0.75 * state.boardLed} stroke="#333333" />
        <text x={B.x + B.w - 48} y={B.y + 25} fontSize={9} fill="#ffffff">
          LED {board.ledBuiltin}
        </text>
        {board.pins.map((p) => {
          const xy = geo.pins.get(p.id);
          if (!xy) return null;
          const fill = p.kind === "gnd" ? "#26292e" : p.kind === "power" ? "#e5352b" : p.reserved ? "#6b6b6b" : "#1c1c1e";
          return (
            <g key={p.id}>
              <rect x={xy.x - 7} y={xy.y - 7} width={14} height={14} rx={2} fill={fill} className="stroke-copper" strokeWidth={1.5} />
              <text transform={`translate(${xy.x + 3},${xy.y - 11}) rotate(-90)`} fontSize={9} fontWeight={600} fill="#ffffff">
                {p.pwm && board.logicVolts === 5 ? "~" : ""}
                {p.label}
              </text>
            </g>
          );
        })}

        {/* Breadboard */}
        <rect x={geo.bb.x} y={geo.bb.y} width={geo.bb.w} height={geo.bb.h} rx={8} className="fill-card stroke-border" strokeWidth={1.5} />
        {RAILS.map((r) => (
          <g key={r}>
            <line x1={colX(geo, 1) - 8} x2={colX(geo, COLS) + 8} y1={railY(geo, r) - 9} y2={railY(geo, r) - 9} stroke={r.endsWith("+") ? "#e5352b" : "#2f7df0"} strokeWidth={1.5} />
            <text x={geo.bb.x + 8} y={railY(geo, r) + 4} fontSize={11} fontWeight={700} fill={r.endsWith("+") ? "#e5352b" : "#2f7df0"}>
              {r.endsWith("+") ? "+" : "−"}
            </text>
            {Array.from({ length: COLS }, (_, i) => (
              <circle key={i} cx={colX(geo, i + 1)} cy={railY(geo, r)} r={2.6} className="fill-foreground" opacity={0.55} />
            ))}
          </g>
        ))}
        {Array.from({ length: ROWS }, (_, r) => (
          <g key={r}>
            <text x={geo.bb.x + 8} y={rowY(geo, r) + 4} fontSize={10} className="fill-muted-foreground">
              {ROW_NAMES[r]}
            </text>
            {Array.from({ length: COLS }, (_, i) => (
              <circle key={i} cx={colX(geo, i + 1)} cy={rowY(geo, r)} r={2.6} className="fill-foreground" opacity={0.55} />
            ))}
          </g>
        ))}
        {Array.from({ length: COLS / 5 }, (_, i) => (
          <text key={i} x={colX(geo, (i + 1) * 5)} y={rowY(geo, 0) - 12} fontSize={9} textAnchor="middle" className="fill-muted-foreground">
            {(i + 1) * 5}
          </text>
        ))}
        <rect x={geo.bb.x + 14} y={rowY(geo, 4) + 12} width={geo.bb.w - 28} height={16} rx={3} className="fill-muted" />

        {/* Parts */}
        {circuit.parts.map((p) => (
          <PartView key={p.id} part={p} geo={geo} state={state.parts[p.id]} selected={selected === p.id} flagged={flagged.has(p.id)} />
        ))}

        {/* Wires */}
        {circuit.wires.map((w) => {
          const a = nodeXY(w.a, geo);
          const b = nodeXY(w.b, geo);
          if (!a || !b) return null;
          const c = WIRE_COLORS[w.color] ?? "#27b34a";
          return (
            <g key={w.id} data-wire={w.id} style={{ cursor: "pointer" }}>
              <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="transparent" strokeWidth={16} />
              {selected === w.id && <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} className="stroke-primary" strokeWidth={9} strokeLinecap="round" strokeDasharray="6 5" />}
              <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={c} strokeWidth={4.5} strokeLinecap="round" />
              <circle cx={a.x} cy={a.y} r={4.5} fill={c} stroke="#ffffff" strokeWidth={1} />
              <circle cx={b.x} cy={b.y} r={4.5} fill={c} stroke="#ffffff" strokeWidth={1} />
            </g>
          );
        })}
        {pend && <circle cx={pend.x} cy={pend.y} r={9} fill="none" strokeWidth={3} className="animate-pulse stroke-copper" />}
      </svg>
      <div className="absolute right-2 top-2 flex flex-col gap-1">
        {[
          { label: "Zoom in", icon: Plus, fn: () => zoom(1.4) },
          { label: "Zoom out", icon: Minus, fn: () => zoom(1 / 1.4) },
          { label: "Show everything", icon: Maximize, fn: () => setView({ x: 0, y: 0, w: geo.width, h: geo.height }) },
        ].map((b) => (
          <button key={b.label} type="button" aria-label={b.label} onClick={b.fn} className="flex size-11 items-center justify-center rounded-lg border bg-card text-foreground shadow-sm hover:bg-secondary">
            <b.icon className="size-5" aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  );
}
