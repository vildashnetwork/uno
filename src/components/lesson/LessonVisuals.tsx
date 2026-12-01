import { useState } from "react";

export function ultrasonicEchoMicroseconds(distanceCm: number): number {
  const safeDistance = Math.min(400, Math.max(2, distanceCm));
  // Sound travels to the target and back. 58 microseconds per centimetre is the common HC-SR04 teaching approximation.
  return Math.round(safeDistance * 58);
}

function UnoIllustration() {
  return <section className="rounded-2xl border bg-card p-4" aria-labelledby="visual-uno-title"><h2 id="visual-uno-title" className="text-lg font-bold">Look at the Uno board</h2><p className="mt-1 text-sm text-muted-foreground">A labelled teaching drawing—not a photograph or a wiring plan. Check your board before connecting parts.</p><svg viewBox="0 0 640 260" role="img" aria-label="Original drawing of an Arduino Uno board, with USB connector, power jack, pins and microcontroller labelled" className="mt-3 w-full rounded-xl bg-[#e8f4eb] p-3 dark:bg-[#13271c]"><rect x="110" y="28" width="440" height="205" rx="18" fill="#16834a" stroke="#0b5630" strokeWidth="6"/><rect x="18" y="88" width="100" height="62" rx="8" fill="#c7cdd2" stroke="#50575c" strokeWidth="4"/><text x="25" y="80" fontSize="16" fill="currentColor">USB</text><rect x="20" y="170" width="72" height="52" rx="8" fill="#33383d" stroke="#151719" strokeWidth="4"/><text x="17" y="245" fontSize="14" fill="currentColor">Power jack</text><rect x="220" y="96" width="150" height="74" rx="8" fill="#191d20"/><text x="238" y="128" fontSize="17" fill="white">ATmega328P</text><text x="245" y="151" fontSize="13" fill="white">microcontroller</text><rect x="435" y="81" width="74" height="55" rx="6" fill="#25292d"/><text x="423" y="157" fontSize="14" fill="currentColor">USB controller</text>{Array.from({length:14},(_,i)=><g key={`d${i}`}><circle cx={155+i*26} cy="44" r="7" fill="#131719"/><text x={151+i*26} y="29" fontSize="10" fill="currentColor">{i}</text></g>)}{Array.from({length:6},(_,i)=><g key={`a${i}`}><circle cx={250+i*34} cy="218" r="7" fill="#131719"/><text x={243+i*34} y="246" fontSize="11" fill="currentColor">A{i}</text></g>)}<text x="402" y="205" fontSize="14" fill="white">Arduino Uno R3</text><text x="116" y="69" fontSize="12" fill="white">Digital pins</text><text x="118" y="197" fontSize="12" fill="white">Power · reset · status LEDs</text></svg><p className="mt-2 text-sm"><strong>TEACHER REVIEW:</strong> Confirm labels against the exact Uno board revision.</p></section>;
}

function BreadboardIllustration() {
  return <section className="rounded-2xl border bg-card p-4" aria-labelledby="visual-breadboard-title"><h2 id="visual-breadboard-title" className="text-lg font-bold">See how a breadboard joins holes</h2><p className="mt-1 text-sm text-muted-foreground">In this drawing, each group of five holes in a column is joined. The centre gap separates the two groups. Rail joins can vary by board.</p><svg viewBox="0 0 620 230" role="img" aria-label="Breadboard teaching drawing showing connected groups of five holes and separate power rails" className="mt-3 w-full rounded-xl border bg-white p-3 dark:bg-slate-100">{Array.from({length:4},(_,r)=><g key={r}>{Array.from({length:16},(_,c)=><circle key={c} cx={58+c*33} cy={48+r*30+(r>1?35:0)} r="5" fill={c%5===0?"#d94d3f":"#77808a"}/>)}</g>)}<line x1="36" y1="105" x2="584" y2="105" stroke="#888" strokeDasharray="7 6" strokeWidth="3"/><text x="40" y="29" fill="#222" fontSize="15">Five connected holes in each group</text><text x="40" y="203" fill="#222" fontSize="15">Centre gap separates the two sides</text><line x1="44" y1="220" x2="570" y2="220" stroke="#d22" strokeWidth="3"/></svg><p className="mt-2 text-sm"><strong>Try:</strong> place the two LED legs on different connected groups, then connect a resistor in the same path.</p></section>;
}

function playPing(): void {
  const AudioContextType = window.AudioContext;
  if (!AudioContextType) return;
  const context = new AudioContextType();
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = "sine";
  oscillator.frequency.value = 950;
  gain.gain.setValueAtTime(0.0001, context.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.12, context.currentTime + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.12);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start();
  oscillator.stop(context.currentTime + 0.13);
  oscillator.onended = () => void context.close();
}

function CarDistanceDemo() {
  const [distance, setDistance] = useState(120);
  const echo = ultrasonicEchoMicroseconds(distance);
  const carX = 490 - (distance / 400) * 300;
  const soundSupported = typeof window !== "undefined" && "AudioContext" in window;
  return <section className="rounded-2xl border bg-card p-4" aria-labelledby="ultrasonic-demo-title"><p className="text-xs font-bold uppercase tracking-wide text-primary">Interactive teaching model · not a real sensor reading</p><h2 id="ultrasonic-demo-title" className="mt-1 text-lg font-bold">What does an ultrasonic sensor see?</h2><p className="mt-1 text-sm">Move the car with the slider. Press “Send sound pulse” to play a short, audible tone. The animation shows an estimated echo time for the chosen distance. It does not use a real HC-SR04 or claim to measure a real car.</p><svg viewBox="0 0 620 250" role="img" aria-label={`Ultrasonic sensor model sends a pulse toward a car ${distance} centimetres away and receives an echo`} className="mt-4 w-full rounded-xl bg-slate-950"><defs><linearGradient id="beam" x1="0" x2="1"><stop offset="0" stopColor="#29d6d2" stopOpacity=".6"/><stop offset="1" stopColor="#29d6d2" stopOpacity="0.04"/></linearGradient></defs><rect x="0" y="190" width="620" height="60" fill="#263745"/><path d="M112 108 L460 48 L460 168 Z" fill="url(#beam)"/><rect x="28" y="88" width="86" height="82" rx="12" fill="#24578b" stroke="#8bd9ff" strokeWidth="3"/><circle cx="55" cy="115" r="20" fill="#aab7bf" stroke="#e6f3f8" strokeWidth="4"/><circle cx="88" cy="115" r="20" fill="#aab7bf" stroke="#e6f3f8" strokeWidth="4"/><text x="23" y="188" fill="white" fontSize="14">HC-SR04 model</text><g transform={`translate(${carX},0)`}><path d="M0 166 L10 133 Q16 123 34 121 L58 94 L118 94 L146 125 L162 132 L168 166 Z" fill="#f2a13a" stroke="#ffe0a6" strokeWidth="3"/><path d="M48 119 L65 100 L111 100 L130 123 Z" fill="#b9e8f1"/><circle cx="37" cy="166" r="15" fill="#101820" stroke="#d5dce1" strokeWidth="4"/><circle cx="136" cy="166" r="15" fill="#101820" stroke="#d5dce1" strokeWidth="4"/><text x="43" y="205" fill="white" fontSize="15">Car</text></g><path d="M130 88 Q190 58 260 88" stroke="#53fff5" strokeWidth="4" fill="none" strokeDasharray="10 8"/><path d="M260 103 Q200 132 130 103" stroke="#ffcf5c" strokeWidth="4" fill="none" strokeDasharray="7 8"/><text x="190" y="46" fill="#b5fff9" fontSize="15">sound pulse →</text><text x="190" y="158" fill="#ffe6ad" fontSize="15">��� echo</text><text x="30" y=" thirty" fill="white" fontSize="1"> </text></svg><label htmlFor="car-distance" className="mt-4 block font-semibold">Car distance: {distance} cm</label><input id="car-distance" type="range" min="2" max="400" value={distance} onChange={(event) => setDistance(Number(event.target.value))} className="mt-2 min-h-11 w-full accent-primary"/><div className="mt-3 grid gap-2 sm:grid-cols-2"><p className="rounded-lg bg-muted p-3"><strong>Estimated echo time</strong><br/>{echo} microseconds</p><p className="rounded-lg bg-muted p-3"><strong>Distance estimate</strong><br/>{distance} cm (selected model distance)</p></div><div className="mt-3 flex flex-wrap items-center gap-3"><button type="button" onClick={playPing} disabled={!soundSupported} className="min-h-12 rounded-lg bg-primary px-4 font-bold text-primary-foreground disabled:opacity-50">Send sound pulse</button><span className="text-sm text-muted-foreground">Sound starts only after your tap. You can mute your device.</span></div><p role="note" className="mt-3 text-sm">Teaching formula: echo time ≈ distance × 58 µs/cm. This simplified visual assumes a clear, flat target and does not model sensor errors, temperature, soft surfaces, or real car safety. Never use it to control a real vehicle.</p></section>;
}

export function LessonVisuals({ lessonId }: { lessonId: string }) {
  if (lessonId === "m2-breadboard") return <BreadboardIllustration/>;
  if (lessonId === "m3-uno-board" || lessonId === "m3-uno-pins-power") return <UnoIllustration/>;
  if (lessonId === "m3-uno-sensors-ultrasonic-water" || lessonId === "m6-distance-motion" || lessonId === "m10-project-obstacle-alarm") return <CarDistanceDemo/>;
  return null;
}
