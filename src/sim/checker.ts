// Wiring checks that do not need the program: they read only the circuit.
import type { BoardProfile } from "./boards";
import { netOf, terminals, type Circuit } from "./circuit";
import type { Warning } from "./types";

export function checkCircuit(board: BoardProfile, circuit: Circuit): Warning[] {
  const out: Warning[] = [];
  if (circuit.parts.length === 0 && circuit.wires.length === 0) return out;
  const uf = new Map<string, string>();
  const find = (x: string): string => {
    let r = x;
    for (;;) {
      const p = uf.get(r);
      if (p === undefined || p === r) return r;
      r = p;
    }
  };
  for (const w of circuit.wires) {
    const a = find(netOf(w.a, board));
    const b = find(netOf(w.b, board));
    if (a !== b) uf.set(a, b);
  }
  const net = (node: string) => find(netOf(node, board));
  const gnd = find("GND");
  const v5 = find("V5");
  const v33 = find("V33");
  const ioRoots = new Map<string, string>();
  for (const p of board.pins) if (p.kind === "io") ioRoots.set(net(`P${p.id}`), p.label);
  const used = new Set<string>();
  for (const w of circuit.wires) {
    used.add(net(w.a));
  }
  const counts = new Map<string, number>();
  const resistorNets = new Set<string>();
  for (const p of circuit.parts)
    for (const t of terminals(p)) counts.set(net(t.node), (counts.get(net(t.node)) ?? 0) + 1);
  for (const p of circuit.parts) {
    if (p.type === "resistor") {
      for (const t of terminals(p)) resistorNets.add(net(t.node));
    }
  }

  const isSource = (n: string) => n === v5 || n === v33 || ioRoots.has(n);
  const isSink = (n: string) => n === gnd || ioRoots.has(n);

  let gndUsed = false;
  for (const p of circuit.parts)
    for (const t of terminals(p)) if (net(t.node) === gnd) gndUsed = true;
  if (!gndUsed && circuit.parts.length > 0) {
    out.push({
      code: "no-ground",
      level: "warn",
      message:
        "Nothing is connected to GND. Current needs a path back to ground, like water needs a drain. Run a wire to a GND pin.",
      partId: "",
    });
  }

  for (const p of circuit.parts) {
    const t = terminals(p).map((x) => net(x.node));
    const label = p.type === "led" ? "LED" : "part";
    if (p.type === "led") {
      const a = t[0]!;
      const c = t[1]!;
      if (a === c) {
        out.push({
          code: "led-same-row",
          level: "warn",
          message:
            "Both legs of this LED are in the same row of holes, so no current goes through it. Put each leg in a different row.",
          partId: p.id,
        });
      } else if (
        ((isSource(a) && isSink(c)) || (isSource(c) && isSink(a))) &&
        !resistorNets.has(a) &&
        !resistorNets.has(c)
      ) {
        out.push({
          code: "led-no-resistor",
          level: "error",
          message:
            "This LED has no resistor. Without one, too much current flows and the LED burns. Put a resistor (220 ohm) between the LED and the pin or GND.",
          partId: p.id,
        });
      }
    }
    if (p.type === "motor") {
      const pinLabel = ioRoots.get(t[0]!) ?? ioRoots.get(t[1]!);
      if (pinLabel !== undefined) {
        out.push({
          code: "motor-on-pin",
          level: "error",
          message: `The motor is wired straight to pin ${pinLabel}. A motor needs far more current than a pin can give. Use a transistor or a motor driver (L298N) between them.`,
          partId: p.id,
        });
      }
    }
    if ((p.type === "button" || p.type === "resistor" || p.type === "ldr") && t[0] === t[1]) {
      out.push({
        code: "same-row",
        level: "warn",
        message: `Both legs of this ${PART_NAME[p.type] ?? label} are in the same row of holes, so it does nothing. Turn it or move one leg to another row.`,
        partId: p.id,
      });
    }
    const alone = terminals(p).every(
      (x) =>
        (counts.get(net(x.node)) ?? 0) <= 1 &&
        !used.has(net(x.node)) &&
        net(x.node) !== gnd &&
        net(x.node) !== v5,
    );
    if (alone) {
      out.push({
        code: "not-connected",
        level: "info",
        message: `This ${PART_NAME[p.type] ?? label} is not connected to anything yet, so it will do nothing.`,
        partId: p.id,
      });
    }
  }

  for (const [root, labelOf] of ioRoots) {
    const pin = board.pins.find((x) => x.kind === "io" && x.label === labelOf);
    if (!pin) continue;
    const connected = used.has(root) || (counts.get(root) ?? 0) > 0;
    if (!connected) continue;
    if (board.logicVolts < 5 && root === v5) {
      out.push({
        code: `esp-5v-${pin.id}`,
        level: "error",
        message: `5 V is wired to GPIO ${pin.label}. ESP32 pins are 3.3 V only. This can destroy the pin.`,
        partId: "",
      });
    }
    if (pin.reserved) {
      out.push({
        code: `reserved-${pin.id}`,
        level: "error",
        message: `GPIO ${pin.label} is used by the flash memory chip inside the ESP32. Do not connect anything to GPIO 6 to 11.`,
        partId: "",
      });
    } else if (pin.strapping) {
      out.push({
        code: `strap-${pin.id}`,
        level: "warn",
        message: `GPIO ${pin.label} is a boot (strapping) pin. If it is held at the wrong level when the board starts, the board may not start. Prefer another pin.`,
        partId: "",
      });
    }
  }
  return out;
}

const PART_NAME: Record<string, string> = {
  button: "button",
  resistor: "resistor",
  ldr: "light sensor",
  led: "LED",
  pot: "potentiometer",
  buzzer: "buzzer",
  motor: "motor",
  lm35: "LM35",
  rgb: "RGB LED",
};
