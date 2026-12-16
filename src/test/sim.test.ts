import { describe, expect, it } from "vitest";
import { BOARDS } from "@/sim/boards";
import { checkCircuit } from "@/sim/checker";
import { mkPart, mkWire, type Circuit } from "@/sim/circuit";
import { Simulation } from "@/sim/interp/runtime";
import { solveCircuit } from "@/sim/solver";

const uno = BOARDS.uno;
const ledOn13: Circuit = {
  parts: [mkPart("led", "led", 10, 2), mkPart("r", "resistor", 11, 3)],
  wires: [mkWire("w1", "P13", "h10.0"), mkWire("w2", "h15.0", "PGND")],
};
const run = (code: string, circuit: Circuit = ledOn13, board = uno) => {
  const sim = new Simulation(board, circuit);
  const err = sim.load(code);
  return { sim, err };
};
const BLINK = `void setup() { pinMode(13, OUTPUT); }
void loop() { digitalWrite(13, HIGH); delay(1000); digitalWrite(13, LOW); delay(1000); }`;

describe("simulator follows the wiring", () => {
  it("lights the LED only while pin 13 is HIGH", () => {
    const { sim, err } = run(BLINK);
    expect(err).toBeNull();
    sim.runUntil(500);
    expect(sim.snapshot().parts["led"]?.on).toBe(true);
    expect(sim.snapshot().parts["led"]?.mA).toBeGreaterThan(5);
    sim.runUntil(1500);
    expect(sim.snapshot().parts["led"]?.on).toBe(false);
  });
  it("a disconnected LED does nothing", () => {
    const { sim } = run(BLINK, { parts: ledOn13.parts, wires: [mkWire("w1", "P13", "h10.0")] });
    sim.runUntil(500);
    expect(sim.snapshot().parts["led"]?.on).toBe(false);
  });
  it("a reversed LED stays off", () => {
    const { sim } = run(BLINK, {
      parts: [mkPart("led", "led", 11, 2, 2), mkPart("r", "resistor", 11, 3)],
      wires: ledOn13.wires,
    });
    sim.runUntil(500);
    expect(sim.snapshot().parts["led"]?.on).toBe(false);
  });
  it("warns about an LED without a resistor", () => {
    const c: Circuit = {
      parts: [mkPart("led", "led", 10, 2)],
      wires: [mkWire("a", "P5V", "h10.0"), mkWire("b", "h11.0", "PGND")],
    };
    expect(checkCircuit(uno, c).some((w) => w.code === "led-no-resistor")).toBe(true);
    expect(solveCircuit(uno, c, {}, {}).parts["led"]?.burnt).toBe(true);
  });
  it("does not warn when a series resistor protects the LED", () => {
    expect(checkCircuit(uno, ledOn13).some((warning) => warning.code === "led-no-resistor")).toBe(
      false,
    );
  });
  it("reports a short circuit and 5 V on an ESP32 pin", () => {
    expect(
      solveCircuit(uno, { parts: [], wires: [mkWire("a", "P5V", "PGND")] }, {}, {}).warnings.some(
        (w) => w.code === "short",
      ),
    ).toBe(true);
    expect(
      checkCircuit(BOARDS.esp32, { parts: [], wires: [mkWire("a", "P5V", "P4")] }).some(
        (w) => w.code === "esp-5v-4",
      ),
    ).toBe(true);
  });
  it("reads a button with INPUT_PULLUP and a potentiometer on A0", () => {
    const c: Circuit = {
      parts: [mkPart("b", "button", 20, 4), mkPart("p", "pot", 24, 4)],
      wires: [
        mkWire("1", "P2", "h20.0"),
        mkWire("2", "h22.0", "PGND"),
        mkWire("3", "P5V", "h24.0"),
        mkWire("4", "PA0", "h25.0"),
        mkWire("5", "PGND", "h26.0"),
      ],
    };
    const { sim, err } = run(
      `void setup() { Serial.begin(9600); pinMode(2, INPUT_PULLUP); }
       void loop() { Serial.print(digitalRead(2)); Serial.print(" "); Serial.println(analogRead(A0)); delay(100); }`,
      c,
    );
    expect(err).toBeNull();
    sim.runUntil(50);
    expect(sim.serial.trim()).toMatch(/^1 51[12]$/);
    sim.setInput("b", 1);
    sim.setInput("p", 1);
    sim.runUntil(150);
    expect(sim.serial.trim().split("\n").pop()).toBe("0 0");
  });
});

describe("interpreter", () => {
  it("handles variables, loops, arrays and functions", () => {
    const { sim, err } = run(`int total = 0;
int data[3] = {2, 4, 6};
int twice(int x) { return x * 2; }
void setup() {
  Serial.begin(9600);
  for (int i = 0; i < 3; i++) { total += twice(data[i]); }
  Serial.println(total);
  Serial.println(7 / 2);
  Serial.println(7 / 2.0);
}
void loop() {}`);
    expect(err).toBeNull();
    sim.runUntil(10);
    expect(sim.serial).toBe("24\n3\n3.50\n");
  });
  it("wraps int at 16 bits on the Uno and 32 bits on the ESP32", () => {
    const code = `int x = 32767; void setup() { Serial.begin(9600); x = x + 1; Serial.println(x); } void loop() {}`;
    const a = run(code).sim;
    a.runUntil(5);
    expect(a.serial.trim()).toBe("-32768");
    const b = run(code, { parts: [], wires: [] }, BOARDS.esp32).sim;
    b.runUntil(5);
    expect(b.serial.trim()).toBe("32768");
  });
  it("gives beginner messages with the line number", () => {
    expect(run(`void setup() {\n  pinMode(13, OUTPUT)\n}\nvoid loop() {}`).err).toEqual({
      line: 2,
      message: "A semicolon ; is missing. Add it at the end of line 2.",
    });
    const { sim } = run(`void setup() {\n  digitalwrite(13, HIGH);\n}\nvoid loop() {}`);
    sim.runUntil(5);
    expect(sim.error?.line).toBe(2);
    expect(sim.error?.message).toContain('Did you mean "digitalWrite"');
  });
  it("never fakes unsupported code", () => {
    expect(run(`#include <Servo.h>\nvoid setup() {}\nvoid loop() {}`).err?.message).toContain(
      "not supported",
    );
    const { sim } = run(`void setup() { lcd_print(1); }\nvoid loop() {}`);
    sim.runUntil(5);
    expect(sim.status).toBe("error");
  });
  it("refuses OUTPUT on ESP32 input-only pins and reserved pins", () => {
    const a = run(
      `void setup() { pinMode(34, OUTPUT); } void loop() {}`,
      { parts: [], wires: [] },
      BOARDS.esp32,
    ).sim;
    a.runUntil(5);
    expect(a.error?.message).toContain("input only");
    const b = run(
      `void setup() { pinMode(6, OUTPUT); } void loop() {}`,
      { parts: [], wires: [] },
      BOARDS.esp32,
    ).sim;
    b.runUntil(5);
    expect(b.error?.message).toContain("flash");
  });
});
