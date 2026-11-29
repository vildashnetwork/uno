import { pinById, type BoardProfile } from "./boards";

export const COLS = 30;
export const ROWS = 10;
export const ROW_NAMES = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"];
export const RAILS = ["t+", "t-", "b+", "b-"] as const;

export type PartType = "led" | "rgb" | "resistor" | "button" | "pot" | "buzzer" | "ldr" | "lm35" | "motor";

export interface Part {
  id: string;
  type: PartType;
  col: number;
  row: number;
  rot: number;
  value: number;
  color: string;
}
export interface Wire {
  id: string;
  a: string;
  b: string;
  color: string;
}
export interface Circuit {
  parts: Part[];
  wires: Wire[];
}

export interface PartDef {
  label: string;
  terms: { name: string; d: number }[];
  value: number;
  color: string;
  help: string;
}

export const PART_DEFS: Record<PartType, PartDef> = {
  led: {
    label: "LED",
    terms: [
      { name: "anode (+, long leg)", d: 0 },
      { name: "cathode (-, short leg)", d: 1 },
    ],
    value: 0,
    color: "red",
    help: "A small light. Current must enter the long leg (+). It always needs a resistor.",
  },
  rgb: {
    label: "RGB LED",
    terms: [
      { name: "red", d: 0 },
      { name: "ground (-)", d: 1 },
      { name: "green", d: 2 },
      { name: "blue", d: 3 },
    ],
    value: 0,
    color: "",
    help: "Three LEDs (red, green, blue) in one case with a shared ground leg. Each colour needs a resistor.",
  },
  resistor: {
    label: "Resistor",
    terms: [
      { name: "leg 1", d: 0 },
      { name: "leg 2", d: 4 },
    ],
    value: 220,
    color: "",
    help: "Slows down the current, like a narrow pipe slows water.",
  },
  button: {
    label: "Push button",
    terms: [
      { name: "leg 1", d: 0 },
      { name: "leg 2", d: 2 },
    ],
    value: 0,
    color: "",
    help: "Joins its two legs only while you press it.",
  },
  pot: {
    label: "Potentiometer",
    terms: [
      { name: "end 1", d: 0 },
      { name: "middle (wiper)", d: 1 },
      { name: "end 2", d: 2 },
    ],
    value: 10000,
    color: "",
    help: "A knob. The middle leg gives a voltage between the two end legs.",
  },
  buzzer: {
    label: "Buzzer",
    terms: [
      { name: "+", d: 0 },
      { name: "-", d: 2 },
    ],
    value: 0,
    color: "",
    help: "Makes sound when current flows. Use tone() to choose the note.",
  },
  ldr: {
    label: "Light sensor (LDR)",
    terms: [
      { name: "leg 1", d: 0 },
      { name: "leg 2", d: 1 },
    ],
    value: 0,
    color: "",
    help: "A resistor that changes with light. More light gives less resistance.",
  },
  lm35: {
    label: "LM35 temperature sensor",
    terms: [
      { name: "+Vs (power)", d: 0 },
      { name: "Vout (signal)", d: 1 },
      { name: "GND", d: 2 },
    ],
    value: 0,
    color: "",
    help: "Gives 10 mV for each degree Celsius. It needs at least 4 V power.",
  },
  motor: {
    label: "DC motor",
    terms: [
      { name: "terminal 1", d: 0 },
      { name: "terminal 2", d: 3 },
    ],
    value: 0,
    color: "",
    help: "Needs much more current than a pin can give. Never drive it straight from a pin.",
  },
};

export const PART_TYPES = Object.keys(PART_DEFS) as PartType[];

export interface Terminal {
  name: string;
  node: string;
  col: number;
  row: number;
}

export function holeId(col: number, row: number): string {
  return `h${col}.${row}`;
}

export function terminals(p: Part): Terminal[] {
  const def = PART_DEFS[p.type];
  const r = ((p.rot % 4) + 4) % 4;
  return def.terms.map((t) => {
    const col = r === 0 ? p.col + t.d : r === 2 ? p.col - t.d : p.col;
    const row = r === 1 ? p.row + t.d : r === 3 ? p.row - t.d : p.row;
    return { name: t.name, node: holeId(col, row), col, row };
  });
}

/** Moves a part so every leg sits in a real hole. */
export function clampPart(p: Part): Part {
  let { col, row } = p;
  for (let i = 0; i < 2; i++) {
    const ts = terminals({ ...p, col, row });
    const minC = Math.min(...ts.map((t) => t.col));
    const maxC = Math.max(...ts.map((t) => t.col));
    const minR = Math.min(...ts.map((t) => t.row));
    const maxR = Math.max(...ts.map((t) => t.row));
    if (minC < 1) col += 1 - minC;
    if (maxC > COLS) col -= maxC - COLS;
    if (minR < 0) row -= minR;
    if (maxR > ROWS - 1) row -= maxR - (ROWS - 1);
  }
  return { ...p, col, row };
}

/** Name of the electrical net a hole or pin belongs to before wires are added. */
export function netOf(node: string, board: BoardProfile): string {
  if (node.startsWith("h")) {
    const [c, r] = node.slice(1).split(".");
    return `S${c}${Number(r) < 5 ? "T" : "B"}`;
  }
  if (node.startsWith("P")) {
    const pin = pinById(board, node.slice(1));
    if (!pin) return `X${node}`;
    if (pin.kind === "gnd") return "GND";
    if (pin.kind === "power") return pin.volts === 5 ? "V5" : pin.volts === 3.3 ? "V33" : `P${pin.id}`;
    return `P${pin.id}`;
  }
  return `R${node.slice(0, 2)}`;
}

export function nodeLabel(node: string, board: BoardProfile): string {
  if (node.startsWith("h")) {
    const [c, r] = node.slice(1).split(".");
    return `hole ${ROW_NAMES[Number(r)] ?? "?"}${c}`;
  }
  if (node.startsWith("P")) {
    const pin = pinById(board, node.slice(1));
    return pin ? (pin.kind === "io" ? `pin ${pin.label}` : pin.label) : node;
  }
  return `${node.startsWith("t") ? "top" : "bottom"} ${node.charAt(1) === "+" ? "+" : "-"} rail`;
}

let seq = 0;
export function newId(prefix: string): string {
  seq += 1;
  return `${prefix}${Date.now().toString(36)}${seq}`;
}

export const EMPTY_CIRCUIT: Circuit = { parts: [], wires: [] };

// Small helpers used by lesson content to describe circuits.
export function mkPart(id: string, type: PartType, col: number, row: number, rot = 0, value?: number, color?: string): Part {
  const def = PART_DEFS[type];
  return { id, type, col, row, rot, value: value ?? def.value, color: color ?? def.color };
}
export function mkWire(id: string, a: string, b: string, color = "green"): Wire {
  return { id, a, b, color };
}
