import { describe, expect, it } from "vitest";
import { BOARDS } from "@/sim/boards";
import { checkCircuit } from "@/sim/checker";
import { mkPart, mkWire, type Circuit } from "@/sim/circuit";
import { extendedLessons } from "@/content/lessons/extended";
import { Simulation } from "@/sim/interp/runtime";
import { solveCircuit } from "@/sim/solver";

const uno = BOARDS.uno;
const blinkCircuit: Circuit = {
  parts: [mkPart("led", "led", 10, 2), mkPart("r", "resistor", 11, 3)],
  wires: [mkWire("p13", "P13", "h10.0"), mkWire("gnd", "h15.0", "PGND")],
};
const blink = `void setup() { pinMode(13, OUTPUT); }\nvoid loop() { digitalWrite(13, HIGH); delay(100); digitalWrite(13, LOW); delay(100); }`;

function make(code: string, circuit: Circuit) {
  const simulation = new Simulation(uno, circuit);
  const error = simulation.load(code);
  return { simulation, error };
}

describe("Phase 3 Uno simulator behaviour", () => {
  it("runs Blink on the connected Uno LED circuit", () => {
    const { simulation, error } = make(blink, blinkCircuit);
    expect(error).toBeNull();
    simulation.runUntil(50);
    expect(simulation.snapshot().parts["led"]?.on).toBe(true);
    simulation.runUntil(150);
    expect(simulation.snapshot().parts["led"]?.on).toBe(false);
  });

  it("runs the exact Blink sketch taught in the Uno programming lesson", () => {
    const lesson = extendedLessons["m3-uno-programming"];
    const sketch = lesson?.blocks.find((block) => block.t === "code");
    if (!sketch || sketch.t !== "code") throw new Error("Uno programming lesson needs its sketch");
    const { simulation, error } = make(sketch.code, { parts: [], wires: [] });
    expect(error).toBeNull();
    simulation.runUntil(5);
    expect(simulation.snapshot().boardLed).toBe(1);
    simulation.runUntil(510);
    expect(simulation.snapshot().boardLed).toBe(0);
  });

  it("does not light a disconnected LED", () => {
    const { simulation } = make(blink, { parts: blinkCircuit.parts, wires: [] });
    simulation.runUntil(50);
    expect(simulation.snapshot().parts["led"]?.on).toBe(false);
  });

  it("uses a pressed button to pull an INPUT_PULLUP pin low", () => {
    const circuit: Circuit = {
      parts: [
        mkPart("button", "button", 20, 4),
        mkPart("led", "led", 10, 2),
        mkPart("res", "resistor", 11, 3),
      ],
      wires: [
        mkWire("sense", "P2", "h20.0"),
        mkWire("ground-button", "h22.0", "PGND"),
        ...blinkCircuit.wires,
      ],
    };
    const code = `void setup() { pinMode(2, INPUT_PULLUP); pinMode(13, OUTPUT); }\nvoid loop() { digitalWrite(13, digitalRead(2) == LOW); delay(10); }`;
    const { simulation } = make(code, circuit);
    simulation.runUntil(5);
    expect(simulation.snapshot().parts["led"]?.on).toBe(false);
    simulation.setInput("button", 1);
    simulation.runUntil(20);
    expect(simulation.snapshot().parts["led"]?.on).toBe(true);
  });

  it("uses a potentiometer reading to dim PWM output", () => {
    const circuit: Circuit = {
      parts: [
        mkPart("pot", "pot", 20, 4),
        mkPart("led", "led", 10, 2),
        mkPart("res", "resistor", 11, 3),
      ],
      wires: [
        mkWire("pot-gnd", "PGND", "h20.0"),
        mkWire("pot-out", "PA0", "h21.0"),
        mkWire("pot-vcc", "P5V", "h22.0"),
        mkWire("led-pin", "P9", "h10.0"),
        mkWire("led-gnd", "h15.0", "PGND"),
      ],
    };
    const code = `void setup() { pinMode(9, OUTPUT); }\nvoid loop() { analogWrite(9, map(analogRead(A0), 0, 1023, 0, 255)); delay(10); }`;
    const { simulation } = make(code, circuit);
    simulation.setInput("pot", 0.2);
    simulation.runUntil(5);
    const dim = simulation.snapshot().parts["led"]?.level ?? 0;
    simulation.setInput("pot", 0.8);
    simulation.runUntil(15);
    const bright = simulation.snapshot().parts["led"]?.level ?? 0;
    expect(bright).toBeGreaterThan(dim);
  });

  it("reports missing ground and LED without a resistor", () => {
    const ledMissingGround: Circuit = {
      parts: [mkPart("bare-ground", "led", 10, 2)],
      wires: [mkWire("supply-only", "P5V", "h10.0")],
    };
    expect(
      checkCircuit(uno, ledMissingGround).some((warning) => warning.code === "no-ground"),
    ).toBe(true);

    const ledNoResistor: Circuit = {
      parts: [mkPart("bare", "led", 10, 2)],
      wires: [mkWire("supply", "P5V", "h10.0"), mkWire("ground", "h11.0", "PGND")],
    };
    const warnings = checkCircuit(uno, ledNoResistor);
    expect(warnings.some((warning) => warning.code === "led-no-resistor")).toBe(true);
    expect(
      solveCircuit(uno, ledNoResistor, {}, {}).warnings.some((warning) => warning.code === "short"),
    ).toBe(false);
  });

  it("reports a short between 5 V and ground", () => {
    const circuit: Circuit = { parts: [], wires: [mkWire("short", "P5V", "PGND")] };
    expect(
      solveCircuit(uno, circuit, {}, {}).warnings.some((warning) => warning.code === "short"),
    ).toBe(true);
  });

  it("reports an invalid pin with a beginner error and source line", () => {
    const { simulation, error } = make(
      "void setup() {\n  pinMode(99, OUTPUT);\n}\nvoid loop() {}",
      { parts: [], wires: [] },
    );
    expect(error).toBeNull();
    simulation.runUntil(5);
    expect(simulation.snapshot().error).toMatchObject({ line: 2 });
    expect(simulation.snapshot().error?.message).toContain("Pin 99 does not exist");
  });

  it("rejects unsupported library code without pretending to run it", () => {
    const { simulation, error } = make("#include <Servo.h>\nvoid setup() {}\nvoid loop() {}", {
      parts: [],
      wires: [],
    });
    expect(error?.message.toLowerCase()).toContain("not supported");
    expect(simulation.snapshot().status).toBe("error");
  });
});
