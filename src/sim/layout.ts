// Where every pin and hole sits on the drawing. Shared by the canvas and the pinout pages.
import type { BoardProfile } from "./boards";
import { COLS, ROWS } from "./circuit";

export const PITCH = 20;
export interface XY {
  x: number;
  y: number;
}
export interface Geometry {
  width: number;
  height: number;
  board: { x: number; y: number; w: number; h: number; rows: number; perRow: number };
  bb: { x: number; y: number; w: number; h: number };
  pins: Map<string, XY>;
}

const RAIL_Y: Record<string, number> = { "t+": 16, "t-": 36, "b+": 304, "b-": 324 };

export function geometry(board: BoardProfile): Geometry {
  const n = board.pins.length;
  const rows = n > 34 ? 2 : 1;
  const perRow = Math.ceil(n / rows);
  const bw = perRow * PITCH + 40;
  const bh = 64 + rows * 52;
  const bbw = COLS * PITCH + 40;
  const width = Math.max(bw, bbw) + 40;
  const bx = (width - bw) / 2;
  const by = 12;
  const pins = new Map<string, XY>();
  board.pins.forEach((p, i) => {
    const r = Math.floor(i / perRow);
    const c = i % perRow;
    pins.set(p.id, { x: bx + 30 + c * PITCH, y: by + bh - 14 - (rows - 1 - r) * 52 });
  });
  const bbY = by + bh + 34;
  return {
    width,
    height: bbY + 340 + 12,
    board: { x: bx, y: by, w: bw, h: bh, rows, perRow },
    bb: { x: (width - bbw) / 2, y: bbY, w: bbw, h: 340 },
    pins,
  };
}

export function colX(g: Geometry, col: number): number {
  return g.bb.x + 30 + (col - 1) * PITCH;
}
export function rowY(g: Geometry, row: number): number {
  return g.bb.y + (row < 5 ? 70 + row * PITCH : 190 + (row - 5) * PITCH);
}
export function railY(g: Geometry, rail: string): number {
  return g.bb.y + (RAIL_Y[rail] ?? 0);
}

export function nodeXY(node: string, g: Geometry): XY | null {
  if (node.startsWith("h")) {
    const [c, r] = node.slice(1).split(".");
    return { x: colX(g, Number(c)), y: rowY(g, Number(r)) };
  }
  if (node.startsWith("P")) return g.pins.get(node.slice(1)) ?? null;
  const rail = node.slice(0, 2);
  if (!(rail in RAIL_Y)) return null;
  return { x: colX(g, Number(node.slice(2))), y: railY(g, rail) };
}

/** The main-area hole closest to a point. */
export function nearestHole(g: Geometry, x: number, y: number): { col: number; row: number } {
  const col = Math.min(COLS, Math.max(1, Math.round((x - g.bb.x - 30) / PITCH) + 1));
  let row = 0;
  let best = Infinity;
  for (let r = 0; r < ROWS; r++) {
    const d = Math.abs(rowY(g, r) - y);
    if (d < best) {
      best = d;
      row = r;
    }
  }
  return { col, row };
}

/** The pin or hole under a tap, or null when the tap is too far from any. */
export function nearestNode(g: Geometry, board: BoardProfile, x: number, y: number): string | null {
  let best: string | null = null;
  let bestD = 15;
  const tryNode = (id: string, p: XY) => {
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < bestD) {
      bestD = d;
      best = id;
    }
  };
  for (const p of board.pins) {
    const xy = g.pins.get(p.id);
    if (xy) tryNode(`P${p.id}`, xy);
  }
  const col = Math.min(COLS, Math.max(1, Math.round((x - g.bb.x - 30) / PITCH) + 1));
  const cx = colX(g, col);
  for (let r = 0; r < ROWS; r++) tryNode(`h${col}.${r}`, { x: cx, y: rowY(g, r) });
  for (const rail of Object.keys(RAIL_Y)) tryNode(`${rail}${col}`, { x: cx, y: railY(g, rail) });
  return best;
}
