// Runs the automatic tests of a challenge against the student's real circuit and code.
import { pinById, type BoardProfile } from "./boards";
import { checkCircuit } from "./checker";
import type { Circuit } from "./circuit";
import { Simulation } from "./interp/runtime";
import { solveCircuit } from "./solver";
import type { ScenarioStep, TestResult, TestSpec } from "./testSpec";
import type { PinDrive } from "./types";

const out = (level: number): PinDrive => ({ mode: "output", level, pwm: -1, tone: 0 });
const pullup: PinDrive = { mode: "pullup", level: 0, pwm: -1, tone: 0 };
const sec = (ms: number) => `${(ms / 1000).toFixed(ms % 1000 === 0 ? 0 : 1)} s`;

function findButton(board: BoardProfile, circuit: Circuit, pin: string): string | null {
  const base = solveCircuit(board, circuit, { [pin]: pullup }, {}).pinVolts[pin];
  for (const p of circuit.parts) {
    if (p.type !== "button") continue;
    const v = solveCircuit(board, circuit, { [pin]: pullup }, { [p.id]: 1 }).pinVolts[pin];
    if (base != null && v != null && Math.abs(base - v) > board.logicVolts * 0.5) return p.id;
  }
  return null;
}
function findPot(board: BoardProfile, circuit: Circuit, pin: string): string | null {
  for (const p of circuit.parts) {
    if (p.type !== "pot") continue;
    const a = solveCircuit(board, circuit, {}, { [p.id]: 0 }).pinVolts[pin];
    const b = solveCircuit(board, circuit, {}, { [p.id]: 1 }).pinVolts[pin];
    if (a != null && b != null && Math.abs(a - b) > 2.4) return p.id;
  }
  return null;
}

export function runTests(
  board: BoardProfile,
  circuit: Circuit,
  code: string,
  tests: TestSpec[],
): TestResult[] {
  const fresh = (): Simulation | string => {
    const sim = new Simulation(board, circuit);
    const err = sim.load(code);
    return err ? `Your code has a problem on line ${err.line}: ${err.message}` : sim;
  };
  const num = (id: string) => pinById(board, id)?.num ?? -1;
  const runTo = (sim: Simulation, ms: number): string | null => {
    const ok = sim.runUntil(ms, 3_000_000);
    if (sim.error) return `Your code stopped on line ${sim.error.line}: ${sim.error.message}`;
    if (!ok) return "Your code runs for too long without waiting. Is there a loop that never ends?";
    return null;
  };

  return tests.map((t): TestResult => {
    const pass = (message = "") => ({ label: t.label, pass: true, message });
    const fail = (message: string) => ({ label: t.label, pass: false, message });
    switch (t.kind) {
      case "led-lit": {
        const r = solveCircuit(board, circuit, {}, {});
        const lit = circuit.parts.filter(
          (p) => p.type === "led" && r.parts[p.id]?.on && !r.parts[p.id]?.burnt,
        ).length;
        if (circuit.parts.some((p) => r.parts[p.id]?.burnt))
          return fail("An LED gets too much current. It needs a resistor.");
        return lit >= t.count
          ? pass()
          : fail(
              "The LED is not lit. Current must go from 5V, through the resistor and the LED, to GND. Check the long leg (+) of the LED.",
            );
      }
      case "wiring-led": {
        const hi = solveCircuit(board, circuit, { [t.pin]: out(1) }, {});
        const lo = solveCircuit(board, circuit, { [t.pin]: out(0) }, {});
        const leds = circuit.parts.filter((p) => p.type === "led" || p.type === "rgb");
        if (leds.length === 0) return fail("There is no LED on the breadboard yet.");
        const good = leds.filter((p) => hi.parts[p.id]?.on && !lo.parts[p.id]?.on);
        if (good.length === 0)
          return fail(
            `No LED lights when pin ${t.pin} is HIGH. Check: pin ${t.pin} → resistor → LED long leg, and LED short leg → GND.`,
          );
        if (good.some((p) => hi.parts[p.id]?.burnt))
          return fail(
            `The LED on pin ${t.pin} has no resistor. Add a 220 ohm resistor in line with it.`,
          );
        return pass();
      }
      case "wiring-button":
        return findButton(board, circuit, t.pin)
          ? pass()
          : fail(
              `No button changes pin ${t.pin}. Wire one leg of the button to pin ${t.pin} and the other leg to GND.`,
            );
      case "wiring-pot":
        return findPot(board, circuit, t.pin)
          ? pass()
          : fail(
              `No potentiometer changes the voltage on pin ${t.pin}. Wire the two end legs to 5V and GND, and the middle leg to ${t.pin}.`,
            );
      case "no-problems": {
        const sim = fresh();
        if (typeof sim === "string") return fail(sim);
        const runError = runTo(sim, 300);
        if (runError) return fail(runError);
        const ws = sim.snapshot().warnings;
        const bad = ws.find((w) => w.level === "error");
        return bad ? fail(bad.message) : pass();
      }
      case "pin-mode": {
        const sim = fresh();
        if (typeof sim === "string") return fail(sim);
        const e = runTo(sim, 100);
        if (e) return fail(e);
        const m = sim.pinDrive(num(t.pin)).mode;
        const want =
          t.mode === "output" ? "OUTPUT" : t.mode === "pullup" ? "INPUT_PULLUP" : "INPUT";
        return m === t.mode
          ? pass()
          : fail(
              `Pin ${t.pin} is not set as ${want}. Use pinMode(${t.pin}, ${want}); inside setup().`,
            );
      }
      case "blink": {
        const sim = fresh();
        if (typeof sim === "string") return fail(sim);
        const e = runTo(sim, (t.highMs + t.lowMs) * (t.cycles + 1) + 300);
        if (e) return fail(e);
        const pn = num(t.pin);
        if (sim.pinDrive(pn).mode !== "output")
          return fail(`Pin ${t.pin} is not an OUTPUT. Add pinMode(${t.pin}, OUTPUT); in setup().`);
        const ev = sim.trace.filter((x) => x.pin === pn);
        const changes: { t: number; level: number }[] = [];
        for (const x of ev) {
          const last = changes[changes.length - 1];
          if (!last || last.level !== x.level) changes.push({ t: x.t / 1000, level: x.level });
        }
        while (changes.length > 0 && changes[0]!.level === 0) changes.shift();
        if (changes.length < 2)
          return fail(
            `Pin ${t.pin} does not go HIGH and then LOW again. Use digitalWrite twice, with a wait after each one.`,
          );
        const tol = t.tolerancePct / 100;
        let checked = 0;
        for (let i = 0; i + 1 < changes.length && checked < t.cycles * 2; i++) {
          const a = changes[i]!;
          const dur = changes[i + 1]!.t - a.t;
          const want = a.level ? t.highMs : t.lowMs;
          if (Math.abs(dur - want) > want * tol + 2) {
            return fail(
              `Pin ${t.pin} stayed ${a.level ? "HIGH" : "LOW"} for ${sec(Math.round(dur))}, but it should be ${sec(want)}.`,
            );
          }
          checked++;
        }
        return checked >= t.cycles * 2
          ? pass()
          : fail(
              `Pin ${t.pin} did not keep blinking. It must repeat again and again inside loop().`,
            );
      }
      case "sequence": {
        const sim = fresh();
        if (typeof sim === "string") return fail(sim);
        const state = (st: { pins: Record<string, number> }) =>
          Object.entries(st.pins).every(([p, l]) => {
            const d = sim.pinDrive(num(p));
            return d.mode === "output" && d.level === l;
          });
        const first = t.steps[0]!;
        const total = t.steps.reduce((s, x) => s + x.ms, 0);
        let t0 = -1;
        for (let ms = 0; ms <= total + 2000; ms += 10) {
          const e = runTo(sim, ms);
          if (e) return fail(e);
          if (state(first)) {
            t0 = sim.timeMs;
            break;
          }
        }
        const show = (st: { pins: Record<string, number> }) =>
          Object.entries(st.pins)
            .map(([p, l]) => `pin ${p} ${l ? "HIGH" : "LOW"}`)
            .join(", ");
        if (t0 < 0)
          return fail(
            `The first step never happens: ${show(first)}. Are all the pins set as OUTPUT?`,
          );
        let at = t0;
        for (let round = 0; round < 2; round++) {
          for (let i = 0; i < t.steps.length; i++) {
            const st = t.steps[i]!;
            for (const frac of [0.15, 0.85]) {
              const e = runTo(sim, at + st.ms * frac);
              if (e) return fail(e);
              if (!state(st))
                return fail(
                  `Step ${i + 1} is wrong. For ${sec(st.ms)} the pins should be: ${show(st)}.`,
                );
            }
            at += st.ms;
          }
        }
        return pass();
      }
      case "scenario": {
        const sim = fresh();
        if (typeof sim === "string") return fail(sim);
        const steps: ScenarioStep[] = [...t.steps].sort((a, b) => a.atMs - b.atMs);
        for (const s of steps) {
          const e = runTo(sim, s.atMs);
          if (e) return fail(e);
          const when = `After ${sec(s.atMs)}`;
          if (s.expectPin) {
            const d = sim.pinDrive(num(s.expectPin.pin));
            const lvl = d.mode === "output" && (d.level === 1 || d.pwm > 0) ? 1 : 0;
            if (lvl !== s.expectPin.level)
              return fail(
                `${when}, pin ${s.expectPin.pin} should be ${s.expectPin.level ? "HIGH" : "LOW"}, but it is ${lvl ? "HIGH" : "LOW"}.`,
              );
          }
          if (s.expectPwm) {
            const d = sim.pinDrive(num(s.expectPwm.pin));
            const v = d.mode !== "output" ? 0 : d.pwm > 0 ? d.pwm : d.level * 255;
            if (v < s.expectPwm.min || v > s.expectPwm.max)
              return fail(
                `${when}, the PWM value on pin ${s.expectPwm.pin} should be between ${s.expectPwm.min} and ${s.expectPwm.max}, but it is ${v}.`,
              );
          }
          if (s.expectSerial !== undefined && !sim.serial.includes(s.expectSerial))
            return fail(`${when}, the Serial Monitor should show "${s.expectSerial}".`);
          if (s.expectLastNumber) {
            const lines = sim.serial.trim().split("\n");
            const m = /-?\d+(\.\d+)?/.exec(lines[lines.length - 1] ?? "");
            const v = m ? Number(m[0]) : NaN;
            if (Number.isNaN(v))
              return fail(`${when}, the Serial Monitor should show a number, but there is none.`);
            if (v < s.expectLastNumber.min || v > s.expectLastNumber.max)
              return fail(
                `${when}, the last number in the Serial Monitor should be between ${s.expectLastNumber.min} and ${s.expectLastNumber.max}, but it is ${v}.`,
              );
          }
          const btnPin = s.press ?? s.release;
          if (btnPin !== undefined) {
            const id = findButton(board, circuit, btnPin);
            if (!id) return fail(`No button is connected to pin ${btnPin}.`);
            sim.setInput(id, s.press !== undefined ? 1 : 0);
          }
          if (s.expectTone) {
            const d = sim.pinDrive(num(s.expectTone.pin));
            if (d.tone < s.expectTone.min || d.tone > s.expectTone.max)
              return fail(
                `${when}, pin ${s.expectTone.pin} should play a tone between ${s.expectTone.min} and ${s.expectTone.max} Hz, but ${d.tone > 0 ? `it plays ${d.tone} Hz` : "it is silent"}.`,
              );
          }
          if (s.sensor) {
            const ids = circuit.parts.filter((p) => p.type === s.sensor?.type).map((p) => p.id);
            if (ids.length === 0)
              return fail(
                s.sensor.type === "ldr"
                  ? "There is no light sensor (LDR) on the breadboard."
                  : "There is no LM35 on the breadboard.",
              );
            for (const id of ids) sim.setInput(id, s.sensor.value);
          }
          if (s.pot) {
            const id = findPot(board, circuit, s.pot.pin);
            if (!id) return fail(`No potentiometer is connected to pin ${s.pot.pin}.`);
            sim.setInput(id, s.pot.pos);
          }
        }
        return pass();
      }
      case "serial-includes": {
        const sim = fresh();
        if (typeof sim === "string") return fail(sim);
        const e = runTo(sim, t.withinMs);
        if (e) return fail(e);
        let from = 0;
        for (const text of t.texts) {
          const i = sim.serial.indexOf(text, from);
          if (i < 0) {
            return fail(
              sim.serial.length === 0
                ? `Nothing was printed. Did you call Serial.begin(9600) in setup()?`
                : `The Serial Monitor should show "${text}"${from > 0 ? " after the earlier text" : ""}.`,
            );
          }
          from = i + text.length;
        }
        return pass();
      }
      case "no-delay": {
        const sim = fresh();
        if (typeof sim === "string") return fail(sim);
        const e = runTo(sim, t.runMs);
        if (e) return fail(e);
        return (sim.counts["delay"] ?? 0) === 0
          ? pass()
          : fail(
              "The program still stops and waits with delay(). Use millis() to check the time instead.",
            );
      }
    }
  });
}
