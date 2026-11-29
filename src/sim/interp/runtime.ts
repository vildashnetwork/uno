// Version 1 engine: a tree-walking interpreter for a documented subset of Arduino C++.
// It never uses eval. Anything outside the subset stops with a plain message; it is never faked.
import { pinByNum, type BoardPin, type BoardProfile } from "../boards";
import { checkCircuit } from "../checker";
import type { Circuit } from "../circuit";
import { solveCircuit, type SolveResult } from "../solver";
import type { PinDrive, PinView, SimState, SimStatus, VarView, Warning } from "../types";
import { SimError } from "./lexer";
import { parse, type Expr, type Func, type Program, type Stmt } from "./parser";

type Val = number | string;
interface Arr {
  arr: Val[];
}
interface Var {
  type: string;
  v: Val | Arr;
  c: boolean;
}
type Sig = null | "brk" | "cont" | { ret: Val };
type G<T> = Generator<number, T, void>;
interface Ref {
  type: string;
  get: () => Val;
  set: (v: Val) => void;
}
export interface TraceEvent {
  t: number;
  pin: number;
  level: number;
  pwm: number;
}

const STMT_US = 10;
const isArr = (v: Val | Arr): v is Arr => typeof v === "object";

function wrapInt(v: number, bits: number, signed: boolean): number {
  if (!Number.isFinite(v)) return 0;
  const m = 2 ** bits;
  let x = Math.trunc(v) % m;
  if (x < 0) x += m;
  return signed && x >= m / 2 ? x - m : x;
}

function fmtNum(v: number, isFloat: boolean, digits = 2): string {
  return isFloat ? v.toFixed(digits) : String(Math.trunc(v));
}

const KNOWN = [
  "pinMode", "digitalWrite", "digitalRead", "analogRead", "analogWrite", "delay", "delayMicroseconds", "millis", "micros",
  "Serial.begin", "Serial.print", "Serial.println", "Serial.available", "Serial.read", "Serial.parseInt", "Serial.write",
  "map", "constrain", "min", "max", "abs", "pow", "sqrt", "sq", "random", "randomSeed", "tone", "noTone",
  "attachInterrupt", "detachInterrupt", "digitalPinToInterrupt", "round", "floor", "ceil", "sin", "cos",
];

function near(name: string, list: string[]): string {
  const low = name.toLowerCase();
  const same = list.find((k) => k.toLowerCase() === low);
  if (same) return same;
  let best = "";
  let bestD = 3;
  for (const k of list) {
    if (Math.abs(k.length - name.length) > 2) continue;
    const d = lev(low, k.toLowerCase());
    if (d < bestD) {
      bestD = d;
      best = k;
    }
  }
  return best;
}
function lev(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0]!;
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j]!;
      row[j] = Math.min(row[j]! + 1, row[j - 1]! + 1, prev + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
      prev = tmp;
    }
  }
  return row[b.length]!;
}

export class Simulation {
  board: BoardProfile;
  circuit: Circuit;
  inputs: Record<string, number> = {};
  status: SimStatus = "idle";
  error: { message: string; line: number } | null = null;
  timeUs = 0;
  line = 0;
  serial = "";
  trace: TraceEvent[] = [];
  counts: Record<string, number> = {};

  private prog: Program | null = null;
  private gen: G<void> | null = null;
  private pins = new Map<number, PinDrive>();
  private toneEnd = new Map<number, number>();
  private globals = new Map<string, Var>();
  private frames: Map<string, Var>[][] = [];
  private statics = new Map<string, Var>();
  private consts = new Map<string, number>();
  private fnStack: string[] = [];
  private fl = false;
  private serialOn = false;
  private rx = "";
  private dirty = true;
  private solved: SolveResult | null = null;
  private staticWarnings: Warning[] = [];
  private runWarnings = new Map<string, Warning>();
  private lastRead = new Map<number, number>();
  private isrs: { pin: number; fn: string; mode: number; last: number }[] = [];
  private seed = 12345;
  private inIsr = false;

  constructor(board: BoardProfile, circuit: Circuit) {
    this.board = board;
    this.circuit = circuit;
    this.staticWarnings = checkCircuit(board, circuit);
    this.buildConsts();
  }

  private buildConsts(): void {
    const c = this.consts;
    c.clear();
    const base: Record<string, number> = {
      HIGH: 1, LOW: 0, INPUT: 0, OUTPUT: 1, INPUT_PULLUP: 2, true: 1, false: 0, CHANGE: 1, FALLING: 2, RISING: 3,
      DEC: 10, HEX: 16, OCT: 8, BIN: 2, LED_BUILTIN: this.board.ledBuiltin,
    };
    for (const [k, v] of Object.entries(base)) c.set(k, v);
    for (const p of this.board.pins) if (p.kind === "io" && p.label.startsWith("A")) c.set(p.label, p.num);
  }

  setCircuit(circuit: Circuit): void {
    this.circuit = circuit;
    this.staticWarnings = checkCircuit(this.board, circuit);
    this.dirty = true;
  }
  setInput(partId: string, v: number): void {
    if (this.inputs[partId] === v) return;
    this.inputs = { ...this.inputs, [partId]: v };
    this.dirty = true;
  }
  serialInput(text: string): void {
    this.rx += text;
  }

  /** Reads the program. Returns the problem if the code cannot be understood. */
  load(code: string): { message: string; line: number } | null {
    this.prog = null;
    this.resetMachine();
    try {
      const prog = parse(code);
      for (const need of ["setup", "loop"]) {
        if (!prog.funcs.has(need)) {
          const alt = near(need, [...prog.funcs.keys()]);
          throw new SimError(
            `Every Arduino program needs a function called ${need}(). Add: void ${need}() { }` + (alt ? ` (You wrote "${alt}". Names must match exactly, with small letters.)` : ""),
            1,
          );
        }
      }
      this.prog = prog;
      this.start();
      return null;
    } catch (e) {
      const err = e instanceof SimError ? { message: e.message, line: e.line } : { message: "The simulator could not read this program.", line: 1 };
      this.error = err;
      this.status = "error";
      return err;
    }
  }

  private resetMachine(): void {
    this.pins.clear();
    this.toneEnd.clear();
    this.globals = new Map();
    this.frames = [];
    this.statics = new Map();
    this.fnStack = [];
    this.timeUs = 0;
    this.line = 0;
    this.serial = "";
    this.serialOn = false;
    this.rx = "";
    this.trace = [];
    this.counts = {};
    this.error = null;
    this.status = "idle";
    this.gen = null;
    this.dirty = true;
    this.runWarnings.clear();
    this.lastRead.clear();
    this.isrs = [];
    this.seed = 12345;
    this.inIsr = false;
  }

  /** Starts the loaded program again from the beginning. */
  start(): void {
    this.resetMachine();
    if (!this.prog) return;
    this.gen = this.main(this.prog);
    this.status = "paused";
  }

  get hasProgram(): boolean {
    return this.prog !== null;
  }
  get timeMs(): number {
    return this.timeUs / 1000;
  }

  private *main(prog: Program): G<void> {
    for (const g of prog.globals) yield* this.ex(g);
    yield* this.callUser(prog.funcs.get("setup")!, [], 0);
    const loop = prog.funcs.get("loop")!;
    for (;;) {
      yield* this.callUser(loop, [], 0);
      this.timeUs += STMT_US;
      yield 0;
    }
  }

  /** Runs to the next pause point. Returns the line reached (0 while waiting), or -1 when stopped. */
  step(): number {
    if (!this.gen || this.status === "error" || this.status === "finished") return -1;
    try {
      this.housekeeping();
      const r = this.gen.next();
      if (r.done) {
        this.status = "finished";
        return -1;
      }
      if (r.value > 0) this.line = r.value;
      return r.value;
    } catch (e) {
      this.fail(e);
      return -1;
    }
  }

  private fail(e: unknown): void {
    if (e instanceof SimError) this.error = { message: e.message, line: e.line || this.line };
    else if (e instanceof RangeError) this.error = { message: "A function calls itself again and again without stopping. Check that it has a way to end.", line: this.line };
    else this.error = { message: "The simulator hit a problem it does not understand on this line.", line: this.line };
    this.status = "error";
  }

  /** Runs until the next line of code is about to start. */
  stepLine(): void {
    for (let i = 0; i < 2_000_000; i++) {
      const r = this.step();
      if (r !== 0) return;
    }
  }

  /** Runs until simulated time reaches ms. Returns false if the step budget ran out first. */
  runUntil(ms: number, maxSteps = 5_000_000): boolean {
    const target = ms * 1000;
    let n = 0;
    while (this.timeUs < target) {
      if (this.step() < 0) return true;
      if (++n >= maxSteps) return false;
    }
    return true;
  }

  private housekeeping(): void {
    if (this.toneEnd.size > 0) {
      for (const [pin, end] of this.toneEnd) {
        if (this.timeUs >= end) {
          this.toneEnd.delete(pin);
          const d = this.pins.get(pin);
          if (d) this.setPin(pin, { ...d, tone: 0 });
        }
      }
    }
    if (this.isrs.length > 0 && !this.inIsr) {
      for (const isr of this.isrs) {
        const now = this.readDigital(isr.pin, 0, false);
        if (now === isr.last) continue;
        const was = isr.last;
        isr.last = now;
        const fire = isr.mode === 1 || (isr.mode === 3 && was === 0 && now === 1) || (isr.mode === 2 && was === 1 && now === 0);
        const f = this.prog?.funcs.get(isr.fn);
        if (!fire || !f) continue;
        this.inIsr = true;
        try {
          const g = this.callUser(f, [], 0);
          let guard = 0;
          while (!g.next().done) if (++guard > 100000) throw new SimError("The interrupt function runs for too long. Keep it very short.", f.line);
        } finally {
          this.inIsr = false;
        }
      }
    }
  }

  // ---------- circuit link ----------
  private drives(): Record<string, PinDrive> {
    const out: Record<string, PinDrive> = {};
    for (const [num, d] of this.pins) {
      const p = pinByNum(this.board, num);
      if (p) out[p.id] = d;
    }
    return out;
  }
  solve(): SolveResult {
    if (this.dirty || !this.solved) {
      this.solved = solveCircuit(this.board, this.circuit, this.drives(), this.inputs);
      this.dirty = false;
    }
    return this.solved;
  }
  pinDrive(num: number): PinDrive {
    return this.pins.get(num) ?? { mode: "unset", level: 0, pwm: -1, tone: 0 };
  }
  private setPin(num: number, d: PinDrive): void {
    const old = this.pinDrive(num);
    this.pins.set(num, d);
    this.dirty = true;
    if (d.mode === "output" && (old.mode !== "output" || old.level !== d.level || old.pwm !== d.pwm)) {
      if (this.trace.length < 50000) this.trace.push({ t: this.timeUs, pin: num, level: d.level, pwm: d.pwm });
    }
  }
  private warn(code: string, message: string, level: Warning["level"] = "warn"): void {
    if (!this.runWarnings.has(code)) this.runWarnings.set(code, { code, level, message, partId: "" });
  }

  private pin(n: Val, line: number, what: string): BoardPin {
    if (typeof n !== "number") throw new SimError(`${what} needs a pin number, not text.`, line);
    const p = pinByNum(this.board, n);
    if (!p) throw new SimError(`Pin ${n} does not exist on the ${this.board.name}.`, line);
    if (p.reserved) throw new SimError(`GPIO ${p.label} is used by the flash memory inside the ESP32. You cannot use GPIO 6 to 11.`, line);
    return p;
  }

  private readDigital(num: number, line: number, warnFloat: boolean): number {
    const d = this.pinDrive(num);
    if (d.mode === "output") return d.pwm > 0 && d.pwm < 255 ? 1 : d.level;
    const p = pinByNum(this.board, num);
    if (!p) return 0;
    const v = this.solve().pinVolts[p.id];
    if (v === null || v === undefined) {
      if (warnFloat) {
        this.warn(`float-${p.id}`, `Line ${line}: pin ${p.label} is read, but nothing is connected to it. On a real board a pin like this "floats" and gives random values. The simulator shows LOW. Use INPUT_PULLUP or connect the pin.`);
      }
      return 0;
    }
    const vcc = this.board.logicVolts;
    const last = this.lastRead.get(num) ?? 0;
    const now = v > 0.6 * vcc ? 1 : v < 0.3 * vcc ? 0 : last;
    this.lastRead.set(num, now);
    return now;
  }

  // ---------- variables ----------
  private conv(type: string, v: Val, line: number): Val {
    if (type === "String") return typeof v === "string" ? v : String(v);
    if (typeof v === "string") throw new SimError("You are putting text into a number variable. Text needs the type String.", line);
    switch (type) {
      case "float": return v;
      case "bool": return v !== 0 ? 1 : 0;
      case "int": return wrapInt(v, this.board.intBits, true);
      case "uint": return wrapInt(v, this.board.intBits, false);
      case "i8": return wrapInt(v, 8, true);
      case "u8": return wrapInt(v, 8, false);
      case "i16": return wrapInt(v, 16, true);
      case "u16": return wrapInt(v, 16, false);
      case "i32": return wrapInt(v, 32, true);
      case "u32": return wrapInt(v, 32, false);
      default: return v;
    }
  }
  private scopes(): Map<string, Var>[] {
    return this.frames[this.frames.length - 1] ?? [];
  }
  private lookup(name: string, line: number): Var {
    const sc = this.scopes();
    for (let i = sc.length - 1; i >= 0; i--) {
      const v = sc[i]!.get(name);
      if (v) return v;
    }
    const g = this.globals.get(name);
    if (g) return g;
    const names = [...this.globals.keys(), ...sc.flatMap((m) => [...m.keys()]), ...this.consts.keys()];
    const alt = near(name, names);
    throw new SimError(
      `"${name}" is not known here. You must create a variable before you use it.` + (alt ? ` Did you mean "${alt}"? Capital and small letters are different.` : ""),
      line,
    );
  }
  private declare(name: string, v: Var, line: number): void {
    const sc = this.scopes();
    const top = sc.length > 0 ? sc[sc.length - 1]! : this.globals;
    if (top.has(name)) throw new SimError(`The variable "${name}" is created two times. Create it once, then just use its name.`, line);
    top.set(name, v);
  }
  private num(v: Val, line: number): number {
    if (typeof v === "string") throw new SimError("Text was used where a number is needed.", line);
    return v;
  }

  private *ref(e: Expr): G<Ref> {
    if (e.k === "id") {
      if (this.consts.has(e.name)) throw new SimError(`"${e.name}" is a fixed value. You cannot change it.`, e.line);
      const v = this.lookup(e.name, e.line);
      if (isArr(v.v)) throw new SimError(`"${e.name}" is an array. Choose one item with [ ], for example ${e.name}[0].`, e.line);
      const line = e.line;
      return {
        type: v.type,
        get: () => v.v as Val,
        set: (x) => {
          if (v.c) throw new SimError(`"${e.name}" was created with const, so its value cannot change.`, line);
          v.v = this.conv(v.type, x, line);
        },
      };
    }
    if (e.k === "idx") {
      const v = this.lookup(e.arr, e.line);
      if (!isArr(v.v)) throw new SimError(`"${e.arr}" is not an array, so [ ] cannot be used on it.`, e.line);
      const arr = v.v.arr;
      const i = Math.trunc(this.num(yield* this.ev(e.i), e.line));
      if (i < 0 || i >= arr.length) {
        throw new SimError(`Position ${i} is outside the array "${e.arr}". It has ${arr.length} items, numbered 0 to ${arr.length - 1}.`, e.line);
      }
      const line = e.line;
      return { type: v.type, get: () => arr[i]!, set: (x) => { arr[i] = this.conv(v.type, x, line); } };
    }
    throw new SimError("Only a variable can be changed here.", 0);
  }

  private binop(op: string, a: Val, b: Val, isF: boolean, line: number): Val {
    if (typeof a === "string" || typeof b === "string") {
      this.fl = false;
      if (op === "+") return String(a) + String(b);
      if (op === "==") return a === b ? 1 : 0;
      if (op === "!=") return a !== b ? 1 : 0;
      throw new SimError(`The operator ${op} cannot be used with text.`, line);
    }
    this.fl = false;
    switch (op) {
      case "+": this.fl = isF; return a + b;
      case "-": this.fl = isF; return a - b;
      case "*": this.fl = isF; return a * b;
      case "/":
        this.fl = isF;
        if (b === 0 && !isF) throw new SimError("Division by zero. A number cannot be divided by 0.", line);
        return isF ? a / b : Math.trunc(a / b);
      case "%":
        if (b === 0) throw new SimError("Division by zero in %. A number cannot be divided by 0.", line);
        return Math.trunc(a) % Math.trunc(b);
      case "==": return a === b ? 1 : 0;
      case "!=": return a !== b ? 1 : 0;
      case "<": return a < b ? 1 : 0;
      case ">": return a > b ? 1 : 0;
      case "<=": return a <= b ? 1 : 0;
      case ">=": return a >= b ? 1 : 0;
      case "&": return a & b;
      case "|": return a | b;
      case "^": return a ^ b;
      case "<<": return a << b;
      case ">>": return a >> b;
      default: throw new SimError(`The operator ${op} is not supported.`, line);
    }
  }

  private *ev(e: Expr): G<Val> {
    switch (e.k) {
      case "num":
        this.fl = e.f;
        return e.v;
      case "str":
        this.fl = false;
        return e.v;
      case "id": {
        const c = this.consts.get(e.name);
        if (c !== undefined) {
          this.fl = false;
          return c;
        }
        if (e.name === "PI") {
          this.fl = true;
          return Math.PI;
        }
        const v = this.lookup(e.name, e.line);
        if (isArr(v.v)) throw new SimError(`"${e.name}" is an array. Choose one item with [ ], for example ${e.name}[0].`, e.line);
        this.fl = v.type === "float";
        return v.v;
      }
      case "un": {
        const v = yield* this.ev(e.e);
        if (e.op === "!") {
          this.fl = false;
          return v === 0 || v === "" ? 1 : 0;
        }
        const n = this.num(v, 0);
        if (e.op === "-") return -n;
        if (e.op === "~") {
          this.fl = false;
          return ~n;
        }
        return n;
      }
      case "inc": {
        const r = yield* this.ref(e.e);
        const old = this.num(r.get(), e.line);
        r.set(old + (e.op === "++" ? 1 : -1));
        this.fl = r.type === "float";
        return e.pre ? r.get() : old;
      }
      case "bin": {
        if (e.op === "&&" || e.op === "||") {
          const l = yield* this.ev(e.l);
          const lt = l !== 0 && l !== "";
          if (e.op === "&&" ? !lt : lt) {
            this.fl = false;
            return lt ? 1 : 0;
          }
          const r = yield* this.ev(e.r);
          this.fl = false;
          return r !== 0 && r !== "" ? 1 : 0;
        }
        const l = yield* this.ev(e.l);
        const lf = this.fl;
        const r = yield* this.ev(e.r);
        return this.binop(e.op, l, r, lf || this.fl, e.line);
      }
      case "asg": {
        const r = yield* this.ref(e.target);
        let v = yield* this.ev(e.v);
        if (e.op !== "=") v = this.binop(e.op.slice(0, -1), r.get(), v, r.type === "float" || this.fl, e.line);
        r.set(v);
        this.fl = r.type === "float";
        return r.get();
      }
      case "cond": {
        const c = yield* this.ev(e.c);
        return yield* this.ev(c !== 0 && c !== "" ? e.a : e.b);
      }
      case "idx": {
        const r = yield* this.ref(e);
        this.fl = r.type === "float";
        return r.get();
      }
      case "cast": {
        const v = yield* this.ev(e.e);
        const wasF = this.fl;
        this.fl = e.type === "float";
        if (e.type === "String" && typeof v === "number") return fmtNum(v, wasF);
        if (typeof v === "string" && e.type !== "String") {
          const n = Number(v);
          return this.conv(e.type, Number.isFinite(n) ? n : 0, 0);
        }
        return this.conv(e.type, v, 0);
      }
      case "call":
        return yield* this.call(e);
    }
  }

  private *callUser(f: Func, args: Val[], line: number): G<Val> {
    if (args.length !== f.params.length) {
      throw new SimError(`The function ${f.name}() needs ${f.params.length} value(s) inside ( ), but ${args.length} were given.`, line);
    }
    if (this.frames.length > 150) throw new SimError(`The function ${f.name}() calls itself again and again without stopping.`, line);
    const scope = new Map<string, Var>();
    f.params.forEach((p, i) => scope.set(p.name, { type: p.type, v: this.conv(p.type, args[i]!, line), c: false }));
    this.frames.push([scope]);
    this.fnStack.push(f.name);
    let out: Val = 0;
    try {
      for (const s of f.body) {
        const sig = yield* this.ex(s);
        if (sig !== null && typeof sig === "object") {
          out = sig.ret;
          break;
        }
      }
    } finally {
      this.frames.pop();
      this.fnStack.pop();
    }
    this.fl = f.ret === "float";
    return f.ret === "void" ? 0 : this.conv(f.ret, out, line);
  }

  private *call(e: Extract<Expr, { k: "call" }>): G<Val> {
    const user = this.prog?.funcs.get(e.name);
    if (e.name === "attachInterrupt") {
      const fnArg = e.args[1];
      if (e.args.length !== 3 || !fnArg || fnArg.k !== "id") throw new SimError("attachInterrupt needs 3 things: digitalPinToInterrupt(pin), the name of a function, and RISING, FALLING or CHANGE.", e.line);
      if (!this.prog?.funcs.has(fnArg.name)) throw new SimError(`The function "${fnArg.name}" does not exist. Write it before you use it in attachInterrupt.`, e.line);
      const pin = this.num(yield* this.ev(e.args[0]!), e.line);
      const mode = this.num(yield* this.ev(e.args[2]!), e.line);
      if (!this.board.interruptPins.includes(pin)) {
        throw new SimError(`Pin ${pin} cannot be used for interrupts on the ${this.board.name}. Use one of: ${this.board.interruptPins.slice(0, 8).join(", ")}.`, e.line);
      }
      this.isrs = this.isrs.filter((i) => i.pin !== pin);
      this.isrs.push({ pin, fn: fnArg.name, mode, last: this.readDigital(pin, e.line, false) });
      return 0;
    }
    const args: Val[] = [];
    const fls: boolean[] = [];
    for (const a of e.args) {
      args.push(yield* this.ev(a));
      fls.push(this.fl);
    }
    if (user) return yield* this.callUser(user, args, e.line);
    this.counts[e.name] = (this.counts[e.name] ?? 0) + 1;
    this.fl = false;
    const line = e.line;
    const need = (n: number, usage: string) => {
      if (args.length < n) throw new SimError(`${e.name} is missing a value. Write it like this: ${usage}`, line);
    };
    const n = (i: number) => this.num(args[i] ?? 0, line);
    switch (e.name) {
      case "pinMode": {
        need(2, "pinMode(13, OUTPUT);");
        const p = this.pin(args[0]!, line, "pinMode");
        const m = n(1);
        if (p.analogOnly) throw new SimError(`${p.label} is an analog-only pin on the Nano. It can only be used with analogRead.`, line);
        if (m === 1 && p.inputOnly) throw new SimError(`GPIO ${p.label} is input only on the ESP32. It cannot be an OUTPUT. Choose another pin.`, line);
        if (m !== 0 && m !== 1 && m !== 2) throw new SimError("The second value of pinMode must be INPUT, OUTPUT or INPUT_PULLUP.", line);
        if (m === 2 && p.inputOnly) this.warn(`nopull-${p.id}`, `Line ${line}: GPIO ${p.label} has no pull-up resistor inside the ESP32. INPUT_PULLUP does nothing on GPIO 34 to 39.`);
        if (p.strapping) this.warn(`strapcode-${p.id}`, `Line ${line}: GPIO ${p.label} is a boot (strapping) pin on the ESP32. A wrong level at power-on can stop the board from starting.`);
        const old = this.pinDrive(p.num);
        const pull = m === 2 && !p.inputOnly;
        this.setPin(p.num, { mode: m === 1 ? "output" : pull ? "pullup" : "input", level: m === 1 ? old.level : 0, pwm: -1, tone: 0 });
        return 0;
      }
      case "digitalWrite": {
        need(2, "digitalWrite(13, HIGH);");
        const p = this.pin(args[0]!, line, "digitalWrite");
        const lvl = n(1) !== 0 ? 1 : 0;
        const d = this.pinDrive(p.num);
        if (d.mode !== "output") {
          this.warn(`nomode-${p.id}`, `Line ${line}: digitalWrite is used on pin ${p.label}, but the pin was not set with pinMode(${p.label}, OUTPUT). On a real board an LED here stays off or very dim.`);
          if (this.board.intBits === 16) this.setPin(p.num, { mode: lvl ? "pullup" : "input", level: 0, pwm: -1, tone: 0 });
          return 0;
        }
        this.setPin(p.num, { mode: "output", level: lvl, pwm: -1, tone: 0 });
        return 0;
      }
      case "digitalRead": {
        need(1, "digitalRead(2)");
        const p = this.pin(args[0]!, line, "digitalRead");
        if (p.analogOnly) throw new SimError(`${p.label} is an analog-only pin on the Nano. Use analogRead(${p.label}).`, line);
        return this.readDigital(p.num, line, true);
      }
      case "analogRead": {
        need(1, "analogRead(A0)");
        let num = n(0);
        if (this.board.intBits === 16) {
          const an = this.board.pins.filter((x) => x.analog);
          const first = an[0];
          if (first && num < first.num && num < an.length) num = an[num]!.num;
        }
        const p = this.pin(num, line, "analogRead");
        if (!p.analog) throw new SimError(`Pin ${p.label} cannot measure a voltage on the ${this.board.name}. Use an analog pin.`, line);
        const d = this.pinDrive(p.num);
        const v = d.mode === "output" ? d.level * this.board.logicVolts : this.solve().pinVolts[p.id];
        if (v === null || v === undefined) {
          this.warn(`float-${p.id}`, `Line ${line}: pin ${p.label} is read, but nothing is connected to it. On a real board the value would jump around. The simulator shows 0.`);
          return 0;
        }
        return Math.max(0, Math.min(this.board.adcMax, Math.round((v / this.board.logicVolts) * this.board.adcMax)));
      }
      case "analogWrite": {
        need(2, "analogWrite(9, 128);");
        const p = this.pin(args[0]!, line, "analogWrite");
        if (p.inputOnly) throw new SimError(`GPIO ${p.label} is input only. It cannot give an output.`, line);
        if (p.analogOnly) throw new SimError(`${p.label} is an analog-only input pin. It cannot give an output.`, line);
        const val = Math.max(0, Math.min(255, Math.trunc(n(1))));
        if (!p.pwm) {
          this.warn(`nopwm-${p.id}`, `Line ${line}: pin ${p.label} cannot do PWM on the ${this.board.name}. The pin is only fully on (value 128 or more) or fully off. Use a PWM pin.`);
          this.setPin(p.num, { mode: "output", level: val >= 128 ? 1 : 0, pwm: -1, tone: 0 });
          return 0;
        }
        this.setPin(p.num, { mode: "output", level: val >= 255 ? 1 : 0, pwm: val > 0 && val < 255 ? val : -1, tone: 0 });
        return 0;
      }
      case "delay": {
        need(1, "delay(1000);");
        let rem = Math.max(0, n(0)) * 1000;
        while (rem > 0) {
          const d = Math.min(rem, 1000);
          this.timeUs += d;
          rem -= d;
          yield 0;
        }
        return 0;
      }
      case "delayMicroseconds":
        this.timeUs += Math.max(0, n(0));
        return 0;
      case "millis":
        return wrapInt(this.timeUs / 1000, 32, false);
      case "micros":
        return wrapInt(this.timeUs, 32, false);
      case "Serial.begin":
        this.serialOn = true;
        return 0;
      case "Serial.print":
      case "Serial.println":
      case "Serial.write": {
        if (!this.serialOn) {
          this.warn("noserial", `Line ${line}: ${e.name} is used, but Serial.begin(9600) was not called in setup(). Nothing is sent.`);
          return 0;
        }
        let text = "";
        const a = args[0];
        if (a !== undefined) {
          if (typeof a === "string") text = a;
          else if (e.name === "Serial.write") text = String.fromCharCode(a);
          else if (fls[0]) text = fmtNum(a, true, args[1] !== undefined ? n(1) : 2);
          else if (args[1] !== undefined && [2, 8, 16].includes(n(1))) text = (Math.trunc(a) >>> 0).toString(n(1)).toUpperCase();
          else text = fmtNum(a, false);
        }
        this.serial += text + (e.name === "Serial.println" ? "\n" : "");
        if (this.serial.length > 20000) this.serial = this.serial.slice(-16000);
        return text.length;
      }
      case "Serial.available":
        return this.rx.length;
      case "Serial.read": {
        if (this.rx.length === 0) return -1;
        const c = this.rx.charCodeAt(0);
        this.rx = this.rx.slice(1);
        return c;
      }
      case "Serial.parseInt": {
        const m = /^[^0-9-]*(-?\d+)/.exec(this.rx);
        if (!m) {
          this.rx = "";
          return 0;
        }
        this.rx = this.rx.slice(m[0].length);
        return Number(m[1]);
      }
      case "map": {
        need(5, "map(value, 0, 1023, 0, 255)");
        if (n(2) === n(1)) throw new SimError("In map(), the second and third values must be different.", line);
        return Math.trunc(((n(0) - n(1)) * (n(4) - n(3))) / (n(2) - n(1)) + n(3));
      }
      case "constrain":
        need(3, "constrain(value, 0, 255)");
        this.fl = fls[0] ?? false;
        return Math.min(Math.max(n(0), n(1)), n(2));
      case "min":
        this.fl = (fls[0] ?? false) || (fls[1] ?? false);
        return Math.min(n(0), n(1));
      case "max":
        this.fl = (fls[0] ?? false) || (fls[1] ?? false);
        return Math.max(n(0), n(1));
      case "abs":
        this.fl = fls[0] ?? false;
        return Math.abs(n(0));
      case "sq":
        this.fl = fls[0] ?? false;
        return n(0) * n(0);
      case "pow":
        this.fl = true;
        return Math.pow(n(0), n(1));
      case "sqrt":
        this.fl = true;
        return Math.sqrt(n(0));
      case "sin":
        this.fl = true;
        return Math.sin(n(0));
      case "cos":
        this.fl = true;
        return Math.cos(n(0));
      case "round":
        return Math.round(n(0));
      case "floor":
        return Math.floor(n(0));
      case "ceil":
        return Math.ceil(n(0));
      case "randomSeed":
        this.seed = Math.trunc(n(0)) || 1;
        return 0;
      case "random": {
        need(1, "random(10)");
        this.seed = (Math.imul(this.seed, 1103515245) + 12345) & 0x7fffffff;
        const lo = args.length > 1 ? n(0) : 0;
        const hi = args.length > 1 ? n(1) : n(0);
        return hi <= lo ? lo : lo + (this.seed % Math.trunc(hi - lo));
      }
      case "tone": {
        need(2, "tone(8, 440);");
        const p = this.pin(args[0]!, line, "tone");
        if (p.inputOnly || p.analogOnly) throw new SimError(`Pin ${p.label} cannot give an output.`, line);
        this.setPin(p.num, { mode: "output", level: 0, pwm: -1, tone: Math.max(1, n(1)) });
        if (args[2] !== undefined) this.toneEnd.set(p.num, this.timeUs + n(2) * 1000);
        else this.toneEnd.delete(p.num);
        return 0;
      }
      case "noTone": {
        const p = this.pin(args[0] ?? 0, line, "noTone");
        const d = this.pinDrive(p.num);
        this.toneEnd.delete(p.num);
        this.setPin(p.num, { ...d, tone: 0 });
        return 0;
      }
      case "digitalPinToInterrupt":
        return n(0);
      case "detachInterrupt":
        this.isrs = this.isrs.filter((i) => i.pin !== n(0));
        return 0;
      default: {
        const alt = near(e.name, [...KNOWN, ...(this.prog ? [...this.prog.funcs.keys()] : [])]);
        throw new SimError(
          alt
            ? `"${e.name}" is not known. Did you mean "${alt}"? Capital and small letters are different.`
            : `"${e.name}" is not supported in this simulator yet. See the "What the simulator supports" page.`,
          line,
        );
      }
    }
  }

  // ---------- statements ----------
  private *body(list: Stmt[]): G<Sig> {
    this.scopes().push(new Map());
    try {
      for (const s of list) {
        const sig = yield* this.ex(s);
        if (sig !== null) return sig;
      }
      return null;
    } finally {
      this.scopes().pop();
    }
  }
  private *tick(line: number): G<void> {
    this.timeUs += STMT_US;
    yield line;
  }
  private truthy(v: Val): boolean {
    return v !== 0 && v !== "";
  }

  private *ex(s: Stmt): G<Sig> {
    switch (s.k) {
      case "empty":
        return null;
      case "block":
        return yield* this.body(s.body);
      case "expr":
        yield* this.tick(s.line);
        yield* this.ev(s.e);
        return null;
      case "var": {
        yield* this.tick(s.line);
        for (const d of s.decls) {
          const key = `${this.fnStack[this.fnStack.length - 1] ?? ""}:${d.name}`;
          if (s.isStatic) {
            const have = this.statics.get(key);
            if (have) {
              this.declare(d.name, have, s.line);
              continue;
            }
          }
          let v: Var;
          if (d.isArray) {
            const items: Val[] = [];
            if (d.items) for (const it of d.items) items.push(this.conv(s.type, yield* this.ev(it), s.line));
            const size = d.size ? Math.trunc(this.num(yield* this.ev(d.size), s.line)) : items.length;
            if (size <= 0) throw new SimError(`The array "${d.name}" needs a size, for example ${d.name}[5], or a list of values in { }.`, s.line);
            if (items.length > size) throw new SimError(`The array "${d.name}" has room for ${size} items, but ${items.length} values are given.`, s.line);
            while (items.length < size) items.push(s.type === "String" ? "" : 0);
            v = { type: s.type, v: { arr: items }, c: s.isConst };
          } else {
            const init = d.init ? yield* this.ev(d.init) : s.type === "String" ? "" : 0;
            v = { type: s.type, v: this.conv(s.type, init, s.line), c: s.isConst };
          }
          if (s.isStatic) this.statics.set(key, v);
          this.declare(d.name, v, s.line);
        }
        return null;
      }
      case "if": {
        yield* this.tick(s.line);
        if (this.truthy(yield* this.ev(s.c))) return yield* this.ex(s.a);
        return s.b ? yield* this.ex(s.b) : null;
      }
      case "while": {
        for (;;) {
          yield* this.tick(s.line);
          if (!this.truthy(yield* this.ev(s.c))) return null;
          const sig = yield* this.ex(s.body);
          if (sig === "brk") return null;
          if (sig !== null && sig !== "cont") return sig;
        }
      }
      case "do": {
        for (;;) {
          const sig = yield* this.ex(s.body);
          if (sig === "brk") return null;
          if (sig !== null && sig !== "cont") return sig;
          yield* this.tick(s.line);
          if (!this.truthy(yield* this.ev(s.c))) return null;
        }
      }
      case "for": {
        this.scopes().push(new Map());
        try {
          if (s.init) yield* this.ex(s.init);
          for (;;) {
            yield* this.tick(s.line);
            if (s.c && !this.truthy(yield* this.ev(s.c))) return null;
            const sig = yield* this.ex(s.body);
            if (sig === "brk") return null;
            if (sig !== null && sig !== "cont") return sig;
            if (s.step) yield* this.ev(s.step);
          }
        } finally {
          this.scopes().pop();
        }
      }
      case "ret": {
        yield* this.tick(s.line);
        return { ret: s.e ? yield* this.ev(s.e) : 0 };
      }
      case "brk":
        yield* this.tick(s.line);
        return "brk";
      case "cont":
        yield* this.tick(s.line);
        return "cont";
      case "switch": {
        yield* this.tick(s.line);
        const v = yield* this.ev(s.e);
        let hit = -1;
        for (let i = 0; i < s.cases.length && hit < 0; i++) {
          const c = s.cases[i]!;
          if (c.v && (yield* this.ev(c.v)) === v) hit = i;
        }
        if (hit < 0) hit = s.cases.findIndex((c) => c.v === null);
        if (hit < 0) return null;
        for (let i = hit; i < s.cases.length; i++) {
          const sig = yield* this.body(s.cases[i]!.body);
          if (sig === "brk") return null;
          if (sig !== null) return sig;
        }
        return null;
      }
    }
  }

  // ---------- views ----------
  private showVar(v: Var): string {
    const one = (x: Val) => (typeof x === "string" ? `"${x}"` : v.type === "float" ? x.toFixed(2) : v.type === "bool" ? (x ? "true" : "false") : String(x));
    return isArr(v.v) ? `{${v.v.arr.slice(0, 12).map(one).join(", ")}${v.v.arr.length > 12 ? ", …" : ""}}` : one(v.v);
  }

  snapshot(): SimState {
    const solved = this.solve();
    const vars: VarView[] = [];
    const typeName = (t: string) => ({ i32: "long", u32: "unsigned long", u8: "byte", i8: "char", uint: "unsigned int", i16: "short", u16: "word" })[t] ?? t;
    for (const [name, v] of this.globals) vars.push({ name, type: typeName(v.type), value: this.showVar(v), scope: "global" });
    for (const sc of this.scopes()) for (const [name, v] of sc) vars.push({ name, type: typeName(v.type), value: this.showVar(v), scope: "local" });
    const pins: PinView[] = [];
    for (const p of this.board.pins) {
      if (p.kind !== "io") continue;
      const d = this.pins.get(p.num);
      const volts = solved.pinVolts[p.id];
      if (!d && (volts === null || volts === undefined)) continue;
      const mode = !d || d.mode === "unset" ? "not set" : d.mode === "pullup" ? "INPUT_PULLUP" : d.mode.toUpperCase();
      let value = "";
      if (d && d.mode === "output") value = d.tone > 0 ? `tone ${d.tone} Hz` : d.pwm > 0 && d.pwm < 255 ? `PWM ${d.pwm}` : d.level ? "HIGH" : "LOW";
      else if (volts === null || volts === undefined) value = "floating";
      else value = volts > 0.6 * this.board.logicVolts ? "HIGH" : volts < 0.3 * this.board.logicVolts ? "LOW" : "between";
      pins.push({ id: p.label, mode, value, volts: volts === null || volts === undefined ? "-" : `${volts.toFixed(2)} V` });
    }
    const led = this.pins.get(this.board.ledBuiltin);
    const boardLed = led && led.mode === "output" ? (led.pwm > 0 && led.pwm < 255 ? led.pwm / 255 : led.level) : 0;
    const warnings: Warning[] = [...solved.warnings, ...this.staticWarnings.filter((w) => !(w.code === "led-no-resistor" && solved.warnings.some((s) => s.partId === w.partId))), ...this.runWarnings.values()];
    return {
      status: this.status,
      timeMs: this.timeUs / 1000,
      line: this.line,
      pins,
      parts: solved.parts,
      serial: this.serial,
      vars,
      warnings,
      error: this.error,
      boardLed,
    };
  }
}
