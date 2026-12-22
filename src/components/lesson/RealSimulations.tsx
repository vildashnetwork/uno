import { useEffect, useRef, useState, type KeyboardEvent } from "react";

const card = "rounded-3xl border bg-card p-4 shadow-sm sm:p-5";
const btn = "min-h-12 select-none touch-none rounded-xl border px-4 font-bold";

/** Calls step(dt in seconds) every animation frame, then re-renders. */
function useFrame(step: (dt: number) => void) {
  const stepRef = useRef(step);
  stepRef.current = step;
  const [, setTick] = useState(0);
  useEffect(() => {
    let id = 0;
    let last = performance.now();
    const loop = (now: number) => {
      stepRef.current(Math.min(0.05, (now - last) / 1000));
      last = now;
      setTick((t) => t + 1);
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, []);
}

/* ---------------- Parking sensor ---------------- */

const startCar = () => ({
  d: 250, v: 0, phase: 0, since: 0, echoD: 250, reading: 250 as number | null,
  log: [] as string[], crashed: false, nextBeep: 0, clock: 0,
});

export function ParkingSensorSim() {
  const s = useRef(startCar());
  const pedal = useRef(0);
  const audio = useRef<AudioContext | null>(null);
  const [sound, setSound] = useState(false);
  const [temp, setTemp] = useState(20);
  const [soft, setSoft] = useState(false);
  const [trip, setTrip] = useState(4); // seconds for one slowed-down round trip

  useEffect(() => () => void audio.current?.close(), []);

  useFrame((dt) => {
    const c = s.current;
    c.clock += dt;
    if (!c.crashed) {
      // Positive pedal drives toward the sensor. Drag slows the car when released.
      c.v += (pedal.current * 60 - c.v * 1.2) * dt;
      if (pedal.current === 0 && Math.abs(c.v) < 2) c.v = 0;
      c.d = Math.min(450, c.d - c.v * dt);
      if (c.d <= 2) {
        c.crashed = true;
        c.d = 2;
        c.v = 0;
      }
    }

    const speed = 331.3 + 0.606 * temp; // m/s
    const lost = soft || c.d > 400;
    const flightUs = lost ? 38000 : ((2 * c.d) / 100 / speed) * 1e6;
    // The drawing is in slow motion. The reading updates quickly, as a real sensor does.
    c.phase = (c.phase + dt / trip) % 1.2;
    c.since += dt;
    if (c.since >= 0.15) {
      c.since = 0;
      const noisyUs = Math.round(flightUs + (Math.random() - 0.5) * 30);
      // The sketch assumes 0.0343 cm/µs (20 °C), so other temperatures cause real error.
      c.reading = lost ? null : (noisyUs * 0.0343) / 2;
      c.echoD = c.d;
      const line = c.reading === null ? "Out of range" : `${noisyUs} us  ->  ${c.reading.toFixed(1)} cm`;
      c.log = [...c.log.slice(-4), line];
    }

    const ctx = audio.current;
    if (sound && ctx && c.reading !== null && c.reading < 100 && c.clock >= c.nextBeep) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.value = 1800;
      gain.gain.value = 0.04;
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.06);
      c.nextBeep = c.clock + Math.max(0.09, c.reading / 120);
    }
  });

  const c = s.current;
  const px = (cm: number) => 90 + cm * 0.85; // keeps the car on screen up to 450 cm
  const r = c.reading;
  const zone = r === null ? 0 : r < 20 ? 3 : r < 50 ? 2 : r < 100 ? 1 : 0;
  const parked = !c.crashed && c.v === 0 && c.d >= 10 && c.d <= 20;
  const T = { x: 90, y: 108 };
  const R = { x: 90, y: 152 };
  const hit = { x: px(c.d), y: 133 };
  const lost = soft || c.d > 400;
  const out = c.phase < 0.5;
  const t = Math.min(1, out ? c.phase * 2 : (c.phase - 0.5) * 2);
  const from = out ? T : hit;
  const to = out ? hit : R;
  const angle = (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI;
  const received = c.phase >= 1 && !lost;
  const stage = out
    ? "1. The transmitter (T) sends sound"
    : lost
      ? "2. No echo reaches the receiver"
      : received
        ? "3. The receiver (R) hears the echo"
        : "2. The echo bounces back";
  const echoWidth = r === null ? 230 : Math.max(4, Math.min(230, c.echoD * 0.55));

  const hold = (value: number) => ({
    onPointerDown: () => (pedal.current = value),
    onPointerUp: () => (pedal.current = 0),
    onPointerLeave: () => (pedal.current = 0),
    onContextMenu: (e: { preventDefault(): void }) => e.preventDefault(), // long press on phones
    onPointerCancel: () => (pedal.current = 0),
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key === " " || e.key === "Enter") pedal.current = value;
    },
    onKeyUp: () => (pedal.current = 0),
    onBlur: () => (pedal.current = 0),
  });

  return (
    <section className={card}>
      <h2 className="text-lg font-extrabold">Park the car using only the sensor</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Stop between 10 and 20 cm from the sensor without hitting it. The car keeps rolling after you let go.
      </p>
      <svg viewBox="0 0 640 220" role="img" aria-label={`Car ${Math.round(c.d)} centimetres from an ultrasonic sensor`} className="mt-3 w-full rounded-2xl bg-slate-900">
        <rect y="170" width="640" height="50" fill="#334155" />
        <rect x={px(10)} y="170" width={px(20) - px(10)} height="50" fill="#22c55e" opacity="0.6" />
        <rect x="40" y="85" width="50" height="85" fill="#475569" />
        <rect x="70" y="100" width="20" height="50" rx="4" fill="#1d4ed8" />
        {["#22c55e", "#eab308", "#ef4444"].map((color, i) => (
          <circle key={color} cx={30 + i * 26} cy="40" r="10" fill={zone > i ? color : "#475569"} />
        ))}
        <g transform={`translate(${px(c.d)} 0)`}>
          <path d="M0 160 V130 Q4 120 30 118 L55 90 H105 L130 120 L150 126 V160 Z" fill={soft ? "#a78bfa" : "#f97316"} />
          <path d="M42 116 L60 97 H100 L116 116 Z" fill="#bae6fd" />
          {[32, 118].map((x) => (
            <g key={x} transform={`translate(${x} 160) rotate(${(-c.d * 6) % 360})`}>
              <circle r="15" fill="#020617" stroke="#e2e8f0" strokeWidth="3" />
              <path d="M-11 0H11M0-11V11" stroke="#e2e8f0" strokeWidth="2" />
            </g>
          ))}
        </g>
        <path d={`M${T.x} ${T.y}L${hit.x} ${hit.y}`} stroke="#22d3ee" strokeDasharray="4 6" opacity="0.5" />
        {!lost && <path d={`M${hit.x} ${hit.y}L${R.x} ${R.y}`} stroke="#fbbf24" strokeDasharray="4 6" opacity="0.5" />}
        {c.phase < 1 && !(lost && !out) && (
          <g transform={`translate(${from.x + (to.x - from.x) * t} ${from.y + (to.y - from.y) * t}) rotate(${angle})`}>
            {[0, 1, 2].map((i) => (
              <path key={i} d={`M${-i * 11} -18q14 18 0 36`} fill="none" stroke={out ? "#22d3ee" : "#fbbf24"} strokeWidth="4" opacity={1 - i * 0.3} />
            ))}
          </g>
        )}
        {[
          { ...T, name: "T", on: c.phase < 0.1, color: "#22d3ee" },
          { ...R, name: "R", on: received, color: "#fbbf24" },
        ].map((e) => (
          <g key={e.name}>
            <circle cx={e.x} cy={e.y} r="15" fill={e.on ? e.color : "#cbd5e1"} stroke="#0f172a" strokeWidth="3" />
            <text x={e.x} y={e.y + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill="#0f172a">{e.name}</text>
          </g>
        ))}
        <text x="130" y="65" fontSize="17" fontWeight="700" fill={out ? "#22d3ee" : "#fbbf24"}>{stage}</text>
        <text x="620" y="35" textAnchor="end" fontSize="26" fontWeight="800" fill="#f8fafc">
          {r === null ? "no echo" : `${r.toFixed(1)} cm`}
        </text>
      </svg>

      <p role="status" className="mt-3 rounded-xl bg-muted p-3 font-semibold">
        {c.crashed ? "Crash! Reset and brake earlier." : parked ? `Parked at ${c.d.toFixed(1)} cm. Nicely done.` : `Speed: ${Math.abs(c.v).toFixed(0)} cm/s`}
      </p>
      <div className="mt-3 grid grid-cols-3 gap-2">
        <button type="button" className={btn} {...hold(-1)}>Hold to reverse</button>
        <button type="button" className={`${btn} bg-primary text-primary-foreground`} {...hold(1)}>Hold to approach</button>
        <button type="button" className={btn} onClick={() => (s.current = startCar())}>Reset</button>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <svg viewBox="0 0 300 120" role="img" aria-label="Oscilloscope showing the trigger and echo pulses" className="w-full rounded-xl bg-black">
          <text x="8" y="18" fill="#22d3ee" fontSize="12">TRIG (10 µs)</text>
          <path d="M8 48H30V26H36V48H292" fill="none" stroke="#22d3ee" strokeWidth="2" />
          <text x="8" y="72" fill="#fbbf24" fontSize="12">ECHO (width = travel time)</text>
          <path d={`M8 105H45V80H${45 + echoWidth}V105H292`} fill="none" stroke="#fbbf24" strokeWidth="2" />
        </svg>
        <pre aria-label="Serial monitor" className="min-h-28 overflow-x-auto rounded-xl bg-slate-950 p-3 text-xs text-green-300">{c.log.join("\n")}</pre>
      </div>

      <label className="mt-3 block font-semibold">
        Slow motion: {trip} seconds per round trip
        <input type="range" min="2" max="10" value={trip} onChange={(e) => setTrip(Number(e.target.value))} className="min-h-11 w-full accent-primary" />
      </label>
      <label className="mt-3 block font-semibold">
        Air temperature: {temp} °C
        <input type="range" min="-10" max="50" value={temp} onChange={(e) => setTemp(Number(e.target.value))} className="min-h-11 w-full accent-primary" />
      </label>
      <div className="flex flex-wrap gap-4 font-semibold">
        <label className="flex min-h-11 items-center gap-2">
          <input type="checkbox" checked={soft} onChange={(e) => setSoft(e.target.checked)} />
          Cover the car in thick foam
        </label>
        <label className="flex min-h-11 items-center gap-2">
          <input
            type="checkbox"
            checked={sound}
            onChange={(e) => {
              if (e.target.checked && window.AudioContext) audio.current ??= new AudioContext();
              void audio.current?.resume();
              setSound(e.target.checked);
            }}
          />
          Buzzer sound
        </label>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        A simplified model with slowed-down waves. The foam case shows a total loss of echo. Never use this to control a real vehicle.
      </p>
    </section>
  );
}

/* ---------------- LED bench ---------------- */

const LEDS = {
  Red: { vf: 2.0, color: "#ef4444" },
  Green: { vf: 2.2, color: "#22c55e" },
  Blue: { vf: 3.0, color: "#3b82f6" },
};
const RESISTORS = [
  { ohms: 0, bands: [] },
  { ohms: 47, bands: ["#eab308", "#7c3aed", "#111827"] },
  { ohms: 220, bands: ["#dc2626", "#dc2626", "#78350f"] },
  { ohms: 1000, bands: ["#78350f", "#111827", "#dc2626"] },
  { ohms: 10000, bands: ["#78350f", "#111827", "#f97316"] },
];

export function LedBenchSim() {
  const [kind, setKind] = useState<keyof typeof LEDS>("Red");
  const [ohms, setOhms] = useState(220);
  const [volts, setVolts] = useState(5);
  const [duty, setDuty] = useState(100);
  const [reversed, setReversed] = useState(false);
  const heat = useRef(0);
  const burnt = heat.current >= 1;

  const led = LEDS[kind];
  // LED approximated as a fixed forward voltage plus 15 Ω internal resistance.
  const peak = reversed || burnt ? 0 : Math.max(0, (volts - led.vf) / (ohms + 15)) * 1000; // mA
  const mA = (peak * duty) / 100;

  useFrame((dt) => {
    if (heat.current >= 1) return;
    const change = mA > 30 ? (mA - 30) / 150 : -0.5;
    heat.current = Math.max(0, Math.min(1, heat.current + change * dt));
  });

  const glow = Math.min(1, Math.sqrt(mA / 20));
  const bands = RESISTORS.find((x) => x.ohms === ohms)?.bands ?? [];
  const resistorWatts = ((peak / 1000) ** 2 * ohms * duty) / 100;
  const message = burnt
    ? "The LED burned out. Add resistance, then replace it."
    : reversed
      ? "Reversed: the diode blocks the current."
      : duty === 0
        ? "PWM is 0%, so the LED is off."
        : peak === 0
          ? "The supply is below the LED's forward voltage."
          : mA > 30
            ? "Overheating! Act before the smoke escapes."
            : mA > 20
              ? "Lit, but above the usual 20 mA rating."
              : mA < 1
                ? "Barely glowing. The current is very small."
                : "Lit safely.";

  return (
    <section className={card}>
      <h2 className="text-lg font-extrabold">LED test bench: light it without frying it</h2>
      <p className="mt-1 text-sm text-muted-foreground">Change the parts and watch the current. Too much will destroy the LED.</p>
      <svg viewBox="0 0 600 260" role="img" aria-label={`LED circuit carrying ${mA.toFixed(1)} milliamps. ${message}`} className="mt-3 w-full rounded-2xl bg-slate-900">
        <path d="M70 100V60H450V100M450 160V215H70V160" fill="none" stroke="#64748b" strokeWidth="6" />
        {mA > 0.05 && (
          <path d="M70 100V60H450V100M450 160V215H70V160" fill="none" stroke="#fde047" strokeWidth="6" strokeLinecap="round" strokeDasharray="1 23">
            <animate key={Math.round(mA)} attributeName="stroke-dashoffset" from="24" to="0" dur={`${Math.max(0.12, 5 / mA)}s`} repeatCount="indefinite" />
          </path>
        )}
        <rect x="35" y="100" width="70" height="60" rx="8" fill="#0f766e" />
        <text x="70" y="136" textAnchor="middle" fill="white" fontSize="18">{volts} V</text>
        {ohms > 0 && (
          <g>
            <rect x="200" y="42" width="120" height="36" rx="14" fill="#d6b98c" />
            {bands.map((color, i) => <rect key={i} x={222 + i * 22} y="42" width="10" height="36" fill={color} />)}
            <rect x="296" y="42" width="8" height="36" fill="#ca8a04" />
          </g>
        )}
        <text x="260" y="30" textAnchor="middle" fill="#e2e8f0" fontSize="14">{ohms ? `${ohms} Ω` : "no resistor"}</text>
        <circle cx="450" cy="130" r={35 + glow * 55} fill={led.color} opacity={glow * 0.35} />
        <path d="M425 155V125a25 25 0 0 1 50 0v30Z" fill={burnt ? "#1c1917" : led.color} opacity={burnt ? 1 : 0.35 + glow * 0.65} />
        {heat.current > 0.3 &&
          [0, 1, 2].map((i) => (
            <circle key={i} cx={435 + i * 15} cy="95" r="8" fill="#cbd5e1" opacity="0">
              <animate attributeName="cy" from="100" to="20" dur="1.6s" begin={`${i * 0.4}s`} repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.7;0" dur="1.6s" begin={`${i * 0.4}s`} repeatCount="indefinite" />
            </circle>
          ))}
        <text x="500" y="135" fill="#e2e8f0" fontSize="14">{reversed ? "reversed" : "forward"}</text>
      </svg>

      <p role="status" className="mt-3 rounded-xl bg-muted p-3 font-semibold">{message}</p>
      <dl className="mt-2 grid grid-cols-3 gap-2 text-center text-sm">
        {[
          ["Average current", `${mA.toFixed(1)} mA`],
          ["Across resistor", `${((peak / 1000) * ohms).toFixed(2)} V`],
          ["Resistor power", `${(resistorWatts * 1000).toFixed(0)} mW`],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl border p-2">
            <dt>{label}</dt>
            <dd className="text-lg font-extrabold">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <label className="font-semibold">
          LED colour
          <select value={kind} onChange={(e) => setKind(e.target.value as keyof typeof LEDS)} className="mt-1 h-11 w-full rounded-lg border bg-background px-3">
            {Object.keys(LEDS).map((k) => <option key={k}>{k}</option>)}
          </select>
        </label>
        <label className="font-semibold">
          Resistor
          <select value={ohms} onChange={(e) => setOhms(Number(e.target.value))} className="mt-1 h-11 w-full rounded-lg border bg-background px-3">
            {RESISTORS.map((x) => <option key={x.ohms} value={x.ohms}>{x.ohms ? `${x.ohms} Ω` : "None"}</option>)}
          </select>
        </label>
        <label className="font-semibold">
          Supply: {volts} V
          <input type="range" min="1.5" max="9" step="0.5" value={volts} onChange={(e) => setVolts(Number(e.target.value))} className="min-h-11 w-full accent-primary" />
        </label>
        <label className="font-semibold">
          PWM duty: {duty}%
          <input type="range" min="0" max="100" step="5" value={duty} onChange={(e) => setDuty(Number(e.target.value))} className="min-h-11 w-full accent-primary" />
        </label>
      </div>
      <div className="mt-2 flex flex-wrap gap-3">
        <button type="button" className={btn} onClick={() => setReversed((v) => !v)}>Flip the LED</button>
        <button type="button" className={btn} onClick={() => (heat.current = 0)}>Replace LED</button>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        Approximate model. Burnout timing is exaggerated for teaching. A real Arduino pin should not supply these overload currents.
      </p>
    </section>
  );
}