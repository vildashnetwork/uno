import { pinById, type BoardProfile } from "./boards";

export const COLS = 30;
export const ROWS = 10;
export const ROW_NAMES = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"];
export const RAILS = ["t+", "t-", "b+", "b-"] as const;

export type PartType =
  "led" | "rgb" | "resistor" | "button" | "pot" | "buzzer" | "ldr" | "lm35" | "motor";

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
    help: "A diode that emits light when forward-biased. Connect current to the anode (+), commonly the longer leg, and back from the cathode (-). Put a current-limiting resistor in series; this model estimates brightness and overcurrent but not heat or light output.",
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
    help: "Three light channels share one ground leg in this model. Each colour channel needs its own series resistor. This represents a common-cathode RGB LED; common-anode parts need different wiring and are not represented.",
  },
  resistor: {
    label: "Resistor",
    terms: [
      { name: "leg 1", d: 0 },
      { name: "leg 2", d: 4 },
    ],
    value: 220,
    color: "",
    help: "Opposes current, measured in ohms (Ω). It is not polarized, so either direction works. The simulator treats it as an ideal fixed resistance and does not model heating or power rating.",
  },
  button: {
    label: "Push button",
    terms: [
      { name: "leg 1", d: 0 },
      { name: "leg 2", d: 2 },
    ],
    value: 0,
    color: "",
    help: "Connects its two terminals only while pressed. Use the on-screen press control or select the part and tick Keep it pressed. Real buttons can have multiple internally paired legs; this model has one simple switch.",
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
    help: "A three-terminal adjustable resistor. Connect the two ends to different voltages; the middle wiper supplies a changing voltage. Use its slider to move the wiper in this model.",
  },
  buzzer: {
    label: "Buzzer",
    terms: [
      { name: "+", d: 0 },
      { name: "-", d: 2 },
    ],
    value: 0,
    color: "",
    help: "A simplified electrical load. tone(pin, frequency) can show the requested frequency in the model, but the simulator does not produce sound or model acoustic volume.",
  },
  ldr: {
    label: "Light sensor (LDR)",
    terms: [
      { name: "leg 1", d: 0 },
      { name: "leg 2", d: 1 },
    ],
    value: 0,
    color: "",
    help: "A light-dependent resistor (LDR) changes resistance with light. Use the Light slider to set the modeled brightness; it is not reading a camera or room light sensor.",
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
    help: "The LM35 model outputs about 10 mV per °C when powered correctly; this simplified model requires at least 4 V. Set its modeled temperature with the slider. It does not simulate real sensor noise or temperature response.",
  },
  motor: {
    label: "DC motor",
    terms: [
      { name: "terminal 1", d: 0 },
      { name: "terminal 2", d: 3 },
    ],
    value: 0,
    color: "",
    help: "A motor needs a suitable driver and power supply; never drive one directly from a microcontroller pin. This model is only a simple electrical load and does not simulate rotation, startup current, back-EMF, or mechanical load.",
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
    if (pin.kind === "power")
      return pin.volts === 5 ? "V5" : pin.volts === 3.3 ? "V33" : `P${pin.id}`;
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
export function mkPart(
  id: string,
  type: PartType,
  col: number,
  row: number,
  rot = 0,
  value?: number,
  color?: string,
): Part {
  const def = PART_DEFS[type];
  return { id, type, col, row, rot, value: value ?? def.value, color: color ?? def.color };
}
export function mkWire(id: string, a: string, b: string, color = "green"): Wire {
  return { id, a, b, color };
}
