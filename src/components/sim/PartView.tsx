import { terminals, type Part } from "@/sim/circuit";
import { nodeXY, type Geometry } from "@/sim/layout";
import type { PartState } from "@/sim/types";

// Real-world part colours. These are drawings of physical parts, so they do not follow the theme.
const LED_COLOR: Record<string, string> = { red: "#e5352b", green: "#27b34a", yellow: "#f2c21b", blue: "#2f7df0", white: "#f4f4f4" };
const BAND = ["#111111", "#7a4a21", "#e5352b", "#f28c1b", "#f2e21b", "#27b34a", "#2f7df0", "#8b45c9", "#8a8a8a", "#ffffff"];

export function resistorBands(ohms: number): string[] {
  const digits = String(Math.round(ohms));
  const a = Number(digits.charAt(0));
  const b = digits.length > 1 ? Number(digits.charAt(1)) : 0;
  const mult = Math.max(0, digits.length - 2);
  return [BAND[a] ?? "#111111", BAND[b] ?? "#111111", BAND[mult] ?? "#111111", "#c9a227"];
}
export function ohmText(v: number): string {
  return v >= 1000 ? `${v / 1000}k` : String(v);
}

interface Props {
  part: Part;
  geo: Geometry;
  state: PartState | undefined;
  selected: boolean;
  flagged: boolean;
}

export function PartView({ part, geo, state, selected, flagged }: Props) {
  const ts = terminals(part).map((t) => nodeXY(t.node, geo) ?? { x: 0, y: 0 });
  const a = ts[0]!;
  const b = ts[ts.length - 1]!;
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const L = Math.hypot(b.x - a.x, b.y - a.y);
  const ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
  const h = L / 2;
  const on = state?.on ?? false;
  const lvl = state?.level ?? 0;
  let body: React.ReactNode = null;

  const legs = (
    <>
      <line x1={-h} y1={0} x2={h} y2={0} stroke="#9aa0a6" strokeWidth={3} strokeLinecap="round" />
      {ts.map((_, i) => (
        <circle key={i} cx={-h + (ts.length === 1 ? 0 : (i * L) / (ts.length - 1))} cy={0} r={3.2} fill="#9aa0a6" />
      ))}
    </>
  );

  switch (part.type) {
    case "led": {
      const c = LED_COLOR[part.color] ?? "#e5352b";
      body = (
        <>
          {on && !state?.burnt && <circle r={20} fill={c} opacity={0.15 + 0.4 * lvl} />}
          <circle r={10} fill={c} opacity={on && !state?.burnt ? 1 : 0.4} stroke="#333333" strokeWidth={1} />
          {state?.burnt && <path d="M-6-6L6 6M6-6L-6 6" stroke="#111111" strokeWidth={3} />}
          <text x={-h} y={-9} fontSize={11} fontWeight={700} textAnchor="middle" className="fill-foreground">
            +
          </text>
        </>
      );
      break;
    }
    case "rgb": {
      const [r, g, bl] = state?.rgb ?? [0, 0, 0];
      const mix = `rgb(${Math.round(60 + 195 * r)}, ${Math.round(60 + 195 * g)}, ${Math.round(60 + 195 * bl)})`;
      body = (
        <>
          {on && <circle r={24} fill={mix} opacity={0.35} />}
          <circle r={12} fill={on ? mix : "#e8e8e8"} stroke="#333333" strokeWidth={1} />
          <text y={-16} fontSize={8} textAnchor="middle" className="fill-foreground">
            R - G B
          </text>
        </>
      );
      break;
    }
    case "resistor": {
      const bands = resistorBands(part.value);
      body = (
        <>
          <rect x={-22} y={-6.5} width={44} height={13} rx={5} fill="#e3c9a0" stroke="#8a6d3b" strokeWidth={1} />
          {bands.map((c, i) => (
            <rect key={i} x={-16 + i * 9 + (i === 3 ? 4 : 0)} y={-6.5} width={4} height={13} fill={c} />
          ))}
          <text y={-10} fontSize={9} textAnchor="middle" className="fill-foreground">
            {ohmText(part.value)}Ω
          </text>
        </>
      );
      break;
    }
    case "button":
      body = (
        <>
          <rect x={-14} y={-14} width={28} height={28} rx={4} fill="#4a4f57" stroke="#22252a" strokeWidth={1} />
          <circle data-cap={part.id} r={9} fill={on ? "#b3261e" : "#e5352b"} stroke="#22252a" strokeWidth={1.5} style={{ cursor: "pointer" }} />
        </>
      );
      break;
    case "pot":
      body = (
        <>
          <rect x={-20} y={-18} width={40} height={30} rx={5} fill="#2f6fb5" stroke="#1d4a7c" strokeWidth={1} />
          <g transform={`translate(0,-4) rotate(${-135 + 270 * lvl})`}>
            <circle r={10} fill="#e9eef3" stroke="#44505c" strokeWidth={1} />
            <line x1={0} y1={0} x2={0} y2={-9} stroke="#22252a" strokeWidth={2.5} strokeLinecap="round" />
          </g>
        </>
      );
      break;
    case "buzzer":
      body = (
        <>
          <circle r={17} fill="#1c1c1e" stroke="#444444" strokeWidth={1} />
          <circle r={4} fill="#555555" />
          {on && <path d="M-26-8q-6 8 0 16M26-8q6 8 0 16" fill="none" stroke="#e0a05a" strokeWidth={2.5} strokeLinecap="round" />}
          <text x={-h} y={-10} fontSize={11} fontWeight={700} textAnchor="middle" className="fill-foreground">
            +
          </text>
        </>
      );
      break;
    case "ldr":
      body = (
        <>
          <circle r={10} fill="#d9843a" stroke="#7a4a21" strokeWidth={1} />
          <path d="M-6-3h3v6h3v-6h3v6h3" fill="none" stroke="#3b2a12" strokeWidth={1.5} />
        </>
      );
      break;
    case "lm35":
      body = (
        <>
          <path d="M-16 6v-8a16 14 0 0 1 32 0v8z" fill="#1c1c1e" stroke="#444444" strokeWidth={1} />
          <text y={2} fontSize={8} textAnchor="middle" fill="#ffffff">
            LM35
          </text>
        </>
      );
      break;
    case "motor":
      body = (
        <>
          <circle r={19} fill="#aab1b9" stroke="#59616b" strokeWidth={1.5} />
          <text y={5} fontSize={15} fontWeight={700} textAnchor="middle" fill="#22252a">
            M
          </text>
          {on && <path d="M-25 0a25 25 0 0 1 25-25" fill="none" stroke="#e0a05a" strokeWidth={3} strokeLinecap="round" />}
        </>
      );
      break;
  }

  return (
    <g data-part={part.id} transform={`translate(${mx},${my}) rotate(${ang})`} style={{ cursor: "grab" }}>
      {legs}
      <rect x={-h - 10} y={-20} width={L + 20} height={40} fill="transparent" />
      {body}
      {(selected || flagged) && (
        <rect
          x={-Math.max(h, 18) - 10}
          y={-24}
          width={Math.max(L, 36) + 20}
          height={48}
          rx={6}
          fill="none"
          strokeWidth={2.5}
          strokeDasharray={selected ? "6 4" : undefined}
          className={selected ? "stroke-primary" : "stroke-destructive"}
        />
      )}
    </g>
  );
}
