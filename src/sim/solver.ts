// DC circuit solver. Works on the real wiring: nets are built from breadboard strips, wires and
// pressed buttons, then node voltages are found with nodal analysis. Nothing is assumed from code.
import type { BoardProfile } from "./boards";
import { netOf, terminals, type Circuit } from "./circuit";
import type { PartState, PinDrive, Warning } from "./types";

export interface SolveResult {
  parts: Record<string, PartState>;
  /** Voltage on an I/O pin, or null when nothing drives it (floating). */
  pinVolts: Record<string, number | null>;
  pinMilliAmps: Record<string, number>;
  warnings: Warning[];
}

const LED_VF: Record<string, number> = { red: 1.8, yellow: 2.0, green: 2.1, blue: 3.0, white: 3.0 };
const LED_RS = 15;
const PIN_R = 25;
const PULLUP_R = 30000;

interface Res { a: string; b: string; g: number; part: string }
interface Dio { a: string; b: string; vf: number; key: string }
interface Src { n: string; v: number; g: number; pin: string }
interface Run { volt: (n: string) => number | undefined; dioI: Map<string, number>; lm: Map<string, number | null>; floating: Set<string> }

function gauss(a: number[][], b: number[]): number[] {
  const n = b.length;
  for (let c = 0; c < n; c++) {
    let piv = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(a[r]![c]!) > Math.abs(a[piv]![c]!)) piv = r;
    const tmp = a[c]!; a[c] = a[piv]!; a[piv] = tmp;
    const tb = b[c]!; b[c] = b[piv]!; b[piv] = tb;
    const d = a[c]![c]!;
    if (Math.abs(d) < 1e-18) continue;
    for (let r = c + 1; r < n; r++) {
      const f = a[r]![c]! / d;
      if (f === 0) continue;
      for (let k = c; k < n; k++) a[r]![k] = a[r]![k]! - f * a[c]![k]!;
      b[r] = b[r]! - f * b[c]!;
    }
  }
  const x = new Array<number>(n).fill(0);
  for (let r = n - 1; r >= 0; r--) {
    let s = b[r]!;
    for (let k = r + 1; k < n; k++) s -= a[r]![k]! * x[k]!;
    const d = a[r]![r]!;
    x[r] = Math.abs(d) < 1e-18 ? 0 : s / d;
  }
  return x;
}

export function solveCircuit(
  board: BoardProfile,
  circuit: Circuit,
  pins: Record<string, PinDrive>,
  inputs: Record<string, number>,
): SolveResult {
  const uf = new Map<string, string>();
  const find = (x: string): string => {
    let r = x;
    for (;;) {
      const p = uf.get(r);
      if (p === undefined || p === r) return r;
      r = p;
    }
  };
  const union = (a: string, b: string) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) uf.set(ra, rb);
  };
  for (const w of circuit.wires) union(netOf(w.a, board), netOf(w.b, board));
  for (const p of circuit.parts) {
    if (p.type === "button" && (inputs[p.id] ?? 0) > 0) {
      const t = terminals(p);
      union(netOf(t[0]!.node, board), netOf(t[1]!.node, board));
    }
  }
  const net = (node: string) => find(netOf(node, board));

  const warnings: Warning[] = [];
  const fixed = new Map<string, number>();
  let short = false;
  for (const [name, v] of [["GND", 0], ["V5", 5], ["V33", 3.3]] as const) {
    const r = find(name);
    const old = fixed.get(r);
    if (old !== undefined && old !== v) {
      short = true;
      fixed.set(r, 0);
    } else fixed.set(r, v);
  }
  if (short) {
    warnings.push({
      code: "short",
      level: "error",
      message: "Short circuit: a power pin is joined straight to GND (or 5 V to 3.3 V). On a real board this can damage it. Remove that wire.",
      partId: "",
    });
  }

  const res: Res[] = [];
  const dio: Dio[] = [];
  const lms: { id: string; vs: string; out: string; gnd: string; temp: number }[] = [];
  const nodeSet = new Set<string>();
  const T = (p: Circuit["parts"][number]) => terminals(p).map((t) => net(t.node));
  for (const p of circuit.parts) {
    const t = T(p);
    for (const n of t) nodeSet.add(n);
    const inp = inputs[p.id];
    if (p.type === "resistor") res.push({ a: t[0]!, b: t[1]!, g: 1 / Math.max(1, p.value), part: p.id });
    else if (p.type === "pot") {
      const pos = Math.min(1, Math.max(0, inp ?? 0.5));
      res.push({ a: t[0]!, b: t[1]!, g: 1 / Math.max(1, pos * p.value), part: p.id });
      res.push({ a: t[1]!, b: t[2]!, g: 1 / Math.max(1, (1 - pos) * p.value), part: p.id });
    } else if (p.type === "ldr") {
      const light = Math.min(1, Math.max(0, inp ?? 0.5));
      res.push({ a: t[0]!, b: t[1]!, g: 1 / Math.pow(10, 5 - 2.3 * light), part: p.id });
    } else if (p.type === "buzzer") res.push({ a: t[0]!, b: t[1]!, g: 1 / 1000, part: p.id });
    else if (p.type === "motor") res.push({ a: t[0]!, b: t[1]!, g: 1 / 25, part: p.id });
    else if (p.type === "led") dio.push({ a: t[0]!, b: t[1]!, vf: LED_VF[p.color] ?? 2, key: p.id });
    else if (p.type === "rgb") {
      dio.push({ a: t[0]!, b: t[1]!, vf: 1.8, key: `${p.id}:r` });
      dio.push({ a: t[2]!, b: t[1]!, vf: 2.1, key: `${p.id}:g` });
      dio.push({ a: t[3]!, b: t[1]!, vf: 3.0, key: `${p.id}:b` });
    } else if (p.type === "lm35") lms.push({ id: p.id, vs: t[0]!, out: t[1]!, gnd: t[2]!, temp: inp ?? 25 });
  }

  const vcc = board.logicVolts;
  const pinNode = new Map<string, string>();
  for (const bp of board.pins) {
    if (bp.kind !== "io") continue;
    const n = net(`P${bp.id}`);
    pinNode.set(bp.id, n);
    const d = pins[bp.id];
    if (d && d.mode !== "unset" && d.mode !== "input") nodeSet.add(n);
  }
  const pwmPins: { id: string; duty: number }[] = [];
  for (const [id, d] of Object.entries(pins)) {
    if (d.mode !== "output") continue;
    if (d.tone > 0) pwmPins.push({ id, duty: 0.5 });
    else if (d.pwm > 0 && d.pwm < 255) pwmPins.push({ id, duty: d.pwm / 255 });
  }

  const nodes = [...nodeSet].filter((n) => !fixed.has(n));
  const idx = new Map<string, number>();
  nodes.forEach((n, i) => idx.set(n, i));

  const run = (high: string | null): Run => {
    const srcs: Src[] = [];
    for (const [id, d] of Object.entries(pins)) {
      const n = pinNode.get(id);
      if (!n) continue;
      if (d.mode === "output") {
        const isPwm = pwmPins.some((p) => p.id === id);
        const lvl = isPwm ? (high === id ? 1 : 0) : d.pwm >= 255 || d.level > 0 ? 1 : 0;
        srcs.push({ n, v: lvl * vcc, g: 1 / PIN_R, pin: id });
      } else if (d.mode === "pullup") srcs.push({ n, v: vcc, g: 1 / PULLUP_R, pin: id });
    }
    const on = new Map<string, boolean>();
    const lm = new Map<string, number | null>();
    let x: number[] = [];
    const volt = (n: string): number | undefined => {
      const f = fixed.get(n);
      if (f !== undefined) return f;
      const i = idx.get(n);
      return i === undefined ? undefined : x[i];
    };
    for (let iter = 0; iter < 40; iter++) {
      const n = nodes.length;
      const G: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0));
      const I = new Array<number>(n).fill(0);
      for (let i = 0; i < n; i++) G[i]![i] = 1e-10;
      const stamp = (a: string, b: string, g: number) => {
        const ia = idx.get(a);
        const ib = idx.get(b);
        if (ia !== undefined) {
          G[ia]![ia]! += g;
          if (ib !== undefined) G[ia]![ib]! -= g;
          else I[ia]! += g * (fixed.get(b) ?? 0);
        }
        if (ib !== undefined) {
          G[ib]![ib]! += g;
          if (ia !== undefined) G[ib]![ia]! -= g;
          else I[ib]! += g * (fixed.get(a) ?? 0);
        }
      };
      const toV = (nd: string, v: number, g: number) => {
        const i = idx.get(nd);
        if (i === undefined) return;
        G[i]![i]! += g;
        I[i]! += g * v;
      };
      for (const r of res) if (r.a !== r.b) stamp(r.a, r.b, r.g);
      for (const d of dio) {
        if (!on.get(d.key) || d.a === d.b) continue;
        const g = 1 / LED_RS;
        stamp(d.a, d.b, g);
        const ia = idx.get(d.a);
        const ib = idx.get(d.b);
        if (ia !== undefined) I[ia]! += g * d.vf;
        if (ib !== undefined) I[ib]! -= g * d.vf;
      }
      for (const s of srcs) toV(s.n, s.v, s.g);
      for (const l of lms) {
        const v = lm.get(l.id);
        if (v !== null && v !== undefined) toV(l.out, v, 1 / 10);
      }
      x = gauss(G, I);
      let changed = false;
      for (const d of dio) {
        if (d.a === d.b) continue;
        const dv = (volt(d.a) ?? 0) - (volt(d.b) ?? 0);
        const was = on.get(d.key) ?? false;
        const now = was ? dv - d.vf >= 0 : dv > d.vf + 1e-6;
        if (now !== was) {
          on.set(d.key, now);
          changed = true;
        }
      }
      for (const l of lms) {
        const vs = volt(l.vs);
        const vg = volt(l.gnd);
        const want = vs !== undefined && vg !== undefined && vs - vg >= 4 ? vg + l.temp * 0.01 : null;
        const have = lm.get(l.id) ?? null;
        if ((want === null) !== (have === null) || (want !== null && have !== null && Math.abs(want - have) > 0.001)) {
          lm.set(l.id, want);
          changed = true;
        }
      }
      if (!changed) break;
    }
    const dioI = new Map<string, number>();
    for (const d of dio) {
      const dv = (volt(d.a) ?? 0) - (volt(d.b) ?? 0);
      dioI.set(d.key, on.get(d.key) && d.a !== d.b ? Math.max(0, (dv - d.vf) / LED_RS) : 0);
    }
    // A net is floating when no path of parts joins it to a pin output, pull-up or power.
    const anchored = new Set<string>([...fixed.keys()]);
    for (const s of srcs) anchored.add(s.n);
    for (const l of lms) if (lm.get(l.id) != null) anchored.add(l.out);
    let grew = true;
    while (grew) {
      grew = false;
      const link = (a: string, b: string) => {
        if (anchored.has(a) !== anchored.has(b)) {
          anchored.add(a);
          anchored.add(b);
          grew = true;
        }
      };
      for (const r of res) link(r.a, r.b);
      for (const d of dio) if (on.get(d.key)) link(d.a, d.b);
    }
    const floating = new Set<string>();
    for (const nd of nodeSet) if (!anchored.has(nd)) floating.add(nd);
    for (const nd of pinNode.values()) if (!anchored.has(nd)) floating.add(nd);
    return { volt, dioI, lm, floating };
  };

  const base = run(null);
  const highs = pwmPins.map((p) => ({ duty: p.duty, r: run(p.id) }));
  const avgV = (n: string): number | undefined => {
    const v0 = base.volt(n);
    if (v0 === undefined) return undefined;
    let v = v0;
    for (const h of highs) v += h.duty * ((h.r.volt(n) ?? v0) - v0);
    return v;
  };
  const avgI = (key: string): number => {
    const i0 = base.dioI.get(key) ?? 0;
    let i = i0;
    for (const h of highs) i += h.duty * ((h.r.dioI.get(key) ?? i0) - i0);
    return i;
  };
  const peakI = (key: string): number => Math.max(base.dioI.get(key) ?? 0, ...highs.map((h) => h.r.dioI.get(key) ?? 0));

  const parts: Record<string, PartState> = {};
  const blank = (): PartState => ({ on: false, level: 0, mA: 0, burnt: false, freq: 0, rgb: [0, 0, 0], volts: 0 });
  for (const p of circuit.parts) {
    const s = blank();
    const t = T(p);
    const across = (a: number, b: number) => (avgV(t[a]!) ?? 0) - (avgV(t[b]!) ?? 0);
    if (p.type === "led") {
      s.mA = avgI(p.id) * 1000;
      s.on = s.mA > 0.2;
      s.level = Math.min(1, s.mA / 12);
      s.burnt = peakI(p.id) * 1000 > 30;
      if (s.burnt) {
        warnings.push({
          code: "led-overcurrent",
          level: "error",
          message: `Too much current through the LED (${Math.round(peakI(p.id) * 1000)} mA). A real LED would burn. Add a resistor (for example 220 ohm) in line with it.`,
          partId: p.id,
        });
      }
    } else if (p.type === "rgb") {
      const c = ["r", "g", "b"].map((k) => avgI(`${p.id}:${k}`) * 1000);
      s.rgb = [Math.min(1, c[0]! / 12), Math.min(1, c[1]! / 12), Math.min(1, c[2]! / 12)];
      s.mA = c[0]! + c[1]! + c[2]!;
      s.on = s.mA > 0.2;
      s.level = Math.min(1, s.mA / 12);
      s.burnt = ["r", "g", "b"].some((k) => peakI(`${p.id}:${k}`) * 1000 > 30);
      if (s.burnt) {
        warnings.push({ code: "led-overcurrent", level: "error", message: "Too much current through the RGB LED. Add a resistor on each colour leg.", partId: p.id });
      }
    } else if (p.type === "buzzer") {
      const v = across(0, 1);
      s.volts = v;
      s.mA = v;
      s.on = v > 1;
      s.level = s.on ? 1 : 0;
      for (const [id, d] of Object.entries(pins)) {
        if (d.tone <= 0) continue;
        const h = highs[pwmPins.findIndex((q) => q.id === id)];
        if (!h) continue;
        const dv = (h.r.volt(t[0]!) ?? 0) - (h.r.volt(t[1]!) ?? 0);
        if (dv > 1) s.freq = d.tone;
      }
    } else if (p.type === "motor") {
      const v = across(0, 1);
      s.volts = v;
      s.mA = (v / 25) * 1000;
      s.on = Math.abs(s.mA) > 50;
      s.level = Math.min(1, Math.abs(s.mA) / 200);
    } else if (p.type === "pot") {
      s.volts = avgV(t[1]!) ?? 0;
      s.level = inputs[p.id] ?? 0.5;
    } else if (p.type === "button") {
      s.on = (inputs[p.id] ?? 0) > 0;
    } else if (p.type === "ldr") {
      s.level = inputs[p.id] ?? 0.5;
    } else if (p.type === "lm35") {
      const out = base.lm.get(p.id);
      s.on = out != null;
      s.level = inputs[p.id] ?? 25;
      s.volts = avgV(t[1]!) ?? 0;
      const vs = avgV(t[0]!);
      const vg = avgV(t[2]!);
      if (!s.on && vs !== undefined && vg !== undefined && vs - vg > 1) {
        warnings.push({ code: "lm35-power", level: "warn", message: "The LM35 needs at least 4 V on its power leg. With 3.3 V it does not give a correct reading.", partId: p.id });
      }
    }
    parts[p.id] = s;
  }

  const pinVolts: Record<string, number | null> = {};
  const pinMilliAmps: Record<string, number> = {};
  for (const bp of board.pins) {
    if (bp.kind !== "io") continue;
    const n = pinNode.get(bp.id)!;
    const v = avgV(n);
    const d = pins[bp.id];
    const driven = d !== undefined && (d.mode === "output" || d.mode === "pullup");
    pinVolts[bp.id] = v === undefined || (base.floating.has(n) && !driven) ? null : v;
    if (d && d.mode === "output") {
      let worst = 0;
      const all = [{ r: base, hi: false }, ...highs.map((h, i) => ({ r: h.r, hi: pwmPins[i]!.id === bp.id }))];
      for (const a of all) {
        const isPwm = pwmPins.some((q) => q.id === bp.id);
        const lvl = isPwm ? (a.hi ? 1 : 0) : d.pwm >= 255 || d.level > 0 ? 1 : 0;
        const i = ((lvl * vcc - (a.r.volt(n) ?? lvl * vcc)) / PIN_R) * 1000;
        if (Math.abs(i) > Math.abs(worst)) worst = i;
      }
      pinMilliAmps[bp.id] = worst;
      if (Math.abs(worst) > 40) {
        warnings.push({
          code: `pin-overcurrent-${bp.id}`,
          level: "error",
          message: `Pin ${bp.label} is asked to give ${Math.round(Math.abs(worst))} mA. A pin can safely give about 20 mA (40 mA is the limit). This can damage the board.`,
          partId: "",
        });
      }
    }
    if (board.logicVolts < 5 && v !== undefined && v > 3.6 && !base.floating.has(n)) {
      warnings.push({
        code: `overvolt-${bp.id}`,
        level: "error",
        message: `GPIO ${bp.label} has ${v.toFixed(1)} V on it. ESP32 pins are 3.3 V only. 5 V can destroy the pin.`,
        partId: "",
      });
    }
  }
  return { parts, pinVolts, pinMilliAmps, warnings };
}
