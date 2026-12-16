import { useState } from "react";
import { UnoProgrammingLab } from "./UnoProgrammingLab";

type LicensedPhotoProps = {
  src: string;
  alt: string;
  creator: string;
  sourceUrl: string;
  license: string;
  licenseUrl: string;
};

function LicensedPhoto({ src, alt, creator, sourceUrl, license, licenseUrl }: LicensedPhotoProps) {
  return (
    <figure className="mt-4 overflow-hidden rounded-2xl border bg-muted">
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        className="mx-auto max-h-96 w-full object-contain"
      />
      <figcaption className="p-3 text-xs text-muted-foreground">
        Photo by {creator} via{" "}
        <a href={sourceUrl} target="_blank" rel="noreferrer" className="font-semibold underline">
          Wikimedia Commons
        </a>
        , licensed under{" "}
        <a href={licenseUrl} target="_blank" rel="noreferrer" className="font-semibold underline">
          {license}
        </a>
        .
      </figcaption>
    </figure>
  );
}

export function ultrasonicEchoMicroseconds(distanceCm: number): number {
  const safeDistance = Math.min(400, Math.max(2, distanceCm));
  // Sound travels to the target and back. 58 microseconds per centimetre is the common HC-SR04 teaching approximation.
  return Math.round(safeDistance * 58);
}

function UnoIllustration() {
  return (
    <section
      className="rounded-3xl border bg-card p-4 shadow-sm sm:p-5"
      aria-labelledby="visual-uno-title"
    >
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-sm font-extrabold text-primary">
          01
        </span>
        <div>
          <h2 id="visual-uno-title" className="text-lg font-extrabold">
            Get to know the Uno R3
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            A closer look at the parts you can spot on a real board.
          </p>
        </div>
      </div>
      <svg
        viewBox="0 0 720 380"
        role="img"
        aria-label="Detailed teaching illustration of an Arduino Uno R3 with USB-B socket, barrel power jack, digital and analog headers, ATmega328P chip, USB interface and reset button"
        className="mt-4 w-full rounded-2xl bg-[#e7edf0] p-2 dark:bg-[#182522] sm:p-4"
      >
        <defs>
          <linearGradient id="uno-pcb" x1="0" x2="0.9" y1="0" y2="1">
            <stop offset="0" stopColor="#278b55" />
            <stop offset="1" stopColor="#176b40" />
          </linearGradient>
          <linearGradient id="uno-metal" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#eef1f2" />
            <stop offset="0.55" stopColor="#aeb9bf" />
            <stop offset="1" stopColor="#d7dddf" />
          </linearGradient>
          <filter id="uno-shadow" x="-20%" y="-20%" width="140%" height="150%">
            <feDropShadow dx="0" dy="7" stdDeviation="7" floodColor="#14231b" floodOpacity=".22" />
          </filter>
        </defs>
        <g filter="url(#uno-shadow)">
          <path
            d="M167 47h482a29 29 0 0 1 29 29v229a29 29 0 0 1-29 29H168a27 27 0 0 1-27-27V74a27 27 0 0 1 26-27Z"
            fill="url(#uno-pcb)"
            stroke="#0e5634"
            strokeWidth="5"
          />
          <circle cx="174" cy="72" r="13" fill="#d8dfe0" stroke="#164f35" strokeWidth="5" />
          <circle cx="646" cy="82" r="13" fill="#d8dfe0" stroke="#164f35" strokeWidth="5" />
          <circle cx="645" cy="305" r="13" fill="#d8dfe0" stroke="#164f35" strokeWidth="5" />
          <circle cx="174" cy="304" r="13" fill="#d8dfe0" stroke="#164f35" strokeWidth="5" />
        </g>

        <rect
          x="17"
          y="130"
          width="147"
          height="82"
          rx="12"
          fill="url(#uno-metal)"
          stroke="#626e74"
          strokeWidth="4"
        />
        <path d="M40 143h94v55H40z" fill="#535e63" stroke="#d8dfe0" strokeWidth="5" />
        <path d="M55 154h64v34H55z" fill="#1c2529" />
        <text x="88" y="228" fontSize="13" fontWeight="700" fill="#263238" textAnchor="middle">
          USB-B
        </text>

        <rect
          x="33"
          y="246"
          width="86"
          height="87"
          rx="13"
          fill="#242a2d"
          stroke="#101416"
          strokeWidth="4"
        />
        <circle cx="76" cy="288" r="24" fill="#111719" stroke="#60696d" strokeWidth="5" />
        <circle cx="76" cy="288" r="12" fill="#384145" />
        <text x="76" y="351" fontSize="12" fontWeight="700" fill="#263238" textAnchor="middle">
          DC power
        </text>

        <rect x="189" y="88" width="365" height="24" rx="4" fill="#171c1d" />
        {Array.from({ length: 14 }, (_, i) => (
          <g key={`d${i}`}>
            <circle
              cx={202 + i * 25.7}
              cy="100"
              r="6.1"
              fill="#cfaa54"
              stroke="#8e7134"
              strokeWidth="1.5"
            />
            <text
              x={202 + i * 25.7}
              y="78"
              textAnchor="middle"
              fontSize="10"
              fontWeight="700"
              fill="#ffffff"
            >
              {i}
            </text>
          </g>
        ))}
        <text x="189" y="67" fontSize="12" fontWeight="700" fill="#ffffff">
          DIGITAL · PWM ~
        </text>

        <rect x="237" y="292" width="155" height="23" rx="4" fill="#171c1d" />
        {["IOREF", "RESET", "3V3", "5V", "GND", "GND", "VIN"].map((label, i) => (
          <g key={label + i}>
            <circle
              cx={250 + i * 21.3}
              cy="303.5"
              r="5.6"
              fill="#cfaa54"
              stroke="#8e7134"
              strokeWidth="1.4"
            />
            <text x={250 + i * 21.3} y="333" textAnchor="middle" fontSize="7.5" fill="#ffffff">
              {label}
            </text>
          </g>
        ))}
        <rect x="425" y="292" width="169" height="23" rx="4" fill="#171c1d" />
        {Array.from({ length: 6 }, (_, i) => (
          <g key={`a${i}`}>
            <circle
              cx={441 + i * 26.5}
              cy="303.5"
              r="5.6"
              fill="#cfaa54"
              stroke="#8e7134"
              strokeWidth="1.4"
            />
            <text
              x={441 + i * 26.5}
              y="333"
              textAnchor="middle"
              fontSize="9"
              fontWeight="700"
              fill="#ffffff"
            >
              A{i}
            </text>
          </g>
        ))}
        <text x="425" y="352" fontSize="11" fontWeight="700" fill="#ffffff">
          ANALOG IN
        </text>

        <rect
          x="316"
          y="177"
          width="151"
          height="66"
          rx="8"
          fill="#171b1c"
          stroke="#050708"
          strokeWidth="3"
        />
        <path d="M374 177a18 18 0 0 0 35 0" fill="#278b55" />
        {Array.from({ length: 8 }, (_, i) => (
          <g key={`ic${i}`}>
            <path d={`M${328 + i * 17} 177v-8m0 74v8`} stroke="#bac1c3" strokeWidth="4" />
            <path d={`M${328 + i * 17} 169v-7m0 89v7`} stroke="#747e81" strokeWidth="2" />
          </g>
        ))}
        <text x="391" y="207" textAnchor="middle" fontSize="12" fontWeight="700" fill="#ffffff">
          ATMEGA328P
        </text>
        <text x="391" y="226" textAnchor="middle" fontSize="10" fill="#d4dadd">
          microcontroller
        </text>

        <rect
          x="210"
          y="149"
          width="62"
          height="45"
          rx="5"
          fill="#202629"
          stroke="#101416"
          strokeWidth="2"
        />
        <text x="241" y="168" textAnchor="middle" fontSize="9" fontWeight="700" fill="#f3f4f4">
          USB
        </text>
        <text x="241" y="181" textAnchor="middle" fontSize="8" fill="#d3d8da">
          interface
        </text>
        <rect
          x="207"
          y="218"
          width="42"
          height="22"
          rx="5"
          fill="#c6cdd0"
          stroke="#657176"
          strokeWidth="2"
        />
        <text x="228" y="233" textAnchor="middle" fontSize="8" fontWeight="700" fill="#253035">
          16 MHz
        </text>
        <rect
          x="272"
          y="132"
          width="34"
          height="25"
          rx="5"
          fill="#d3d8d8"
          stroke="#707a7d"
          strokeWidth="2"
        />
        <text x="289" y="149" textAnchor="middle" fontSize="8" fill="#263238">
          16 MHz
        </text>

        <rect
          x="176"
          y="129"
          width="34"
          height="28"
          rx="5"
          fill="#d9d3c3"
          stroke="#706b5e"
          strokeWidth="2"
        />
        <circle cx="193" cy="143" r="8" fill="#df5342" stroke="#79392f" strokeWidth="2" />
        <text x="193" y="174" textAnchor="middle" fontSize="9" fill="#ffffff">
          RESET
        </text>
        <rect x="500" y="138" width="29" height="36" rx="4" fill="#171b1c" />
        <text x="514" y="192" textAnchor="middle" fontSize="9" fill="#ffffff">
          POWER
        </text>
        <circle cx="500" cy="189" r="5" fill="#4fc16f" stroke="#c5efcf" strokeWidth="1" />
        <circle cx="516" cy="189" r="5" fill="#f0c64c" stroke="#fff0b1" strokeWidth="1" />
        <text x="550" y="220" fontSize="21" fontWeight="800" fill="#ffffff">
          UNO
        </text>
        <text x="551" y="237" fontSize="9" fill="#e1f4e8">
          REV3
        </text>
        <path d="M284 267h15m8 0h14" stroke="#d9dfe0" strokeWidth="3" strokeLinecap="round" />
        <rect x="565" y="125" width="21" height="36" rx="5" fill="#161c1d" />
        <text x="576" y="176" textAnchor="middle" fontSize="8" fill="#ffffff">
          REG
        </text>
      </svg>
      <p className="mt-3 rounded-xl bg-muted p-3 text-sm">
        <strong>Look for:</strong> USB and power on one end, pin headers around the edges, and the
        large ATmega328P chip near the centre.
      </p>
      <LicensedPhoto
        src="/images/lessons/arduino-uno-r3.jpg"
        alt="Photograph of an Arduino Uno R3 board showing its green circuit board, USB connector, power jack, pins, and main microcontroller"
        creator="SparkFun Electronics"
        sourceUrl="https://commons.wikimedia.org/wiki/File:Arduino_Uno_-_R3.jpg"
        license="CC BY 2.0"
        licenseUrl="https://creativecommons.org/licenses/by/2.0/"
      />
      <p className="mt-2 text-xs text-muted-foreground">
        The diagram labels parts; the photograph shows a real board. Layouts can vary by
        manufacturer and revision, so check your own board before connecting parts.
      </p>
    </section>
  );
}

function BreadboardIllustration() {
  const columns = Array.from({ length: 30 }, (_, i) => 78 + i * 19.5);
  const rows = [
    { name: "A", y: 128 },
    { name: "B", y: 148 },
    { name: "C", y: 168 },
    { name: "D", y: 188 },
    { name: "E", y: 208 },
    { name: "F", y: 263 },
    { name: "G", y: 283 },
    { name: "H", y: 303 },
    { name: "I", y: 323 },
    { name: "J", y: 343 },
  ];

  return (
    <section
      className="rounded-3xl border bg-card p-4 shadow-sm sm:p-5"
      aria-labelledby="visual-breadboard-title"
    >
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-copper/20 text-sm font-extrabold">
          02
        </span>
        <div>
          <h2 id="visual-breadboard-title" className="text-lg font-extrabold">
            How a breadboard connects
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            The hidden metal clips make some holes share an electrical connection.
          </p>
        </div>
      </div>
      <svg
        viewBox="0 0 720 400"
        role="img"
        aria-label="Realistic breadboard teaching illustration with red and blue power rails, numbered rows A to J, five-hole connected strips and a centre channel"
        className="mt-4 w-full rounded-2xl bg-[#eef0ed] p-2 dark:bg-[#18211f] sm:p-4"
      >
        <defs>
          <linearGradient id="breadboard-body" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#e9e9e4" />
          </linearGradient>
          <filter id="breadboard-shadow" x="-10%" y="-10%" width="120%" height="130%">
            <feDropShadow dx="0" dy="5" stdDeviation="5" floodColor="#343b38" floodOpacity=".2" />
          </filter>
        </defs>
        <g filter="url(#breadboard-shadow)">
          <rect
            x="20"
            y="24"
            width="680"
            height="356"
            rx="17"
            fill="url(#breadboard-body)"
            stroke="#c5c8c3"
            strokeWidth="3"
          />
          <rect
            x="33"
            y="38"
            width="654"
            height="328"
            rx="11"
            fill="none"
            stroke="#f8f8f5"
            strokeWidth="3"
          />
        </g>
        <text x="47" y="83" fontSize="14" fontWeight="800" fill="#d5453e">
          +
        </text>
        <text x="47" y="107" fontSize="14" fontWeight="800" fill="#3475bc">
          −
        </text>
        <text x="47" y="355" fontSize="14" fontWeight="800" fill="#d5453e">
          +
        </text>
        <text x="47" y="375" fontSize="14" fontWeight="800" fill="#3475bc">
          −
        </text>
        <line x1="63" y1="78" x2="666" y2="78" stroke="#df4a40" strokeWidth="2" />
        <line x1="63" y1="101" x2="666" y2="101" stroke="#4b83bd" strokeWidth="2" />
        <line x1="63" y1="351" x2="666" y2="351" stroke="#df4a40" strokeWidth="2" />
        <line x1="63" y1="371" x2="666" y2="371" stroke="#4b83bd" strokeWidth="2" />
        {columns.map((x, i) => (
          <g key={`rail-${i}`}>
            <circle cx={x} cy="78" r="3.1" fill="#525b5b" />
            <circle cx={x} cy="101" r="3.1" fill="#525b5b" />
            <circle cx={x} cy="351" r="3.1" fill="#525b5b" />
            <circle cx={x} cy="371" r="3.1" fill="#525b5b" />
          </g>
        ))}
        {columns.map((x, i) =>
          i % 5 === 4 ? (
            <g key={`col-${i}`}>
              <text x={x} y="121" textAnchor="middle" fontSize="9" fill="#616966">
                {i + 1}
              </text>
              <text x={x} y="340" textAnchor="middle" fontSize="9" fill="#616966">
                {i + 1}
              </text>
            </g>
          ) : null,
        )}

        {rows.map((row) => (
          <g key={row.name}>
            <text
              x="48"
              y={row.y + 3}
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill="#737a76"
            >
              {row.name}
            </text>
            {Array.from({ length: 6 }, (_, group) => (
              <line
                key={`strip-${group}`}
                x1={columns[group * 5]!}
                y1={row.y}
                x2={columns[group * 5 + 4]!}
                y2={row.y}
                stroke="#d5d8d4"
                strokeWidth="2"
              />
            ))}
            {columns.map((x, i) => (
              <circle
                key={i}
                cx={x}
                cy={row.y}
                r="4"
                fill="#4b5352"
                stroke="#d2d4d0"
                strokeWidth="1.4"
              />
            ))}
          </g>
        ))}
        <rect x="65" y="225" width="603" height="18" rx="8" fill="#d9dcd8" stroke="#c3c6c1" />
        <line
          x1="74"
          y1="234"
          x2="660"
          y2="234"
          stroke="#f7f7f3"
          strokeWidth="2"
          strokeDasharray="5 6"
        />
      </svg>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        <p className="rounded-xl bg-muted p-3 text-sm">
          <strong>Rows A–E:</strong> groups of five holes connect.
        </p>
        <p className="rounded-xl bg-muted p-3 text-sm">
          <strong>Centre gap:</strong> separates the two sides.
        </p>
        <p className="rounded-xl bg-muted p-3 text-sm">
          <strong>Red / blue rails:</strong> often used for power and ground; check for breaks.
        </p>
      </div>
      <LicensedPhoto
        src="/images/lessons/breadboard-400.jpg"
        alt="Photograph of a small solderless breadboard with numbered rows and power rails"
        creator="oomlout"
        sourceUrl="https://commons.wikimedia.org/wiki/File:400_points_breadboard.jpg"
        license="CC BY-SA 2.0"
        licenseUrl="https://creativecommons.org/licenses/by-sa/2.0/"
      />
      <p className="mt-2 text-xs text-muted-foreground">
        The internal strips and rail continuity vary by breadboard. This teaching drawing shows a
        common layout; check your board or its datasheet.
      </p>
    </section>
  );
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

  return (
    <section
      className="rounded-3xl border bg-card p-4 shadow-sm sm:p-5"
      aria-labelledby="ultrasonic-demo-title"
    >
      <p className="text-xs font-bold uppercase tracking-wide text-primary">
        Interactive teaching model · not a real sensor reading
      </p>
      <h2 id="ultrasonic-demo-title" className="mt-1 text-lg font-extrabold">
        What does an ultrasonic sensor see?
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Move the car to change the model distance. The echo time is estimated; no physical HC-SR04
        is connected.
      </p>
      <svg
        viewBox="0 0 620 250"
        role="img"
        aria-label={`Ultrasonic sensor model sends a pulse toward a car ${distance} centimetres away and receives an echo`}
        className="mt-4 w-full rounded-2xl bg-slate-950"
      >
        <defs>
          <linearGradient id="beam" x1="0" x2="1">
            <stop offset="0" stopColor="#29d6d2" stopOpacity=".6" />
            <stop offset="1" stopColor="#29d6d2" stopOpacity=".04" />
          </linearGradient>
        </defs>
        <rect x="0" y="190" width="620" height="60" fill="#263745" />
        <path d="M112 108 L460 48 L460 168 Z" fill="url(#beam)" />
        <rect
          x="28"
          y="88"
          width="86"
          height="82"
          rx="12"
          fill="#24578b"
          stroke="#8bd9ff"
          strokeWidth="3"
        />
        <circle cx="55" cy="115" r="20" fill="#aab7bf" stroke="#e6f3f8" strokeWidth="4" />
        <circle cx="88" cy="115" r="20" fill="#aab7bf" stroke="#e6f3f8" strokeWidth="4" />
        <text x="71" y="188" textAnchor="middle" fill="white" fontSize="14">
          HC-SR04
        </text>
        <g transform={`translate(${carX},0)`}>
          <path
            d="M0 166 L10 133 Q16 123 34 121 L58 94 L118 94 L146 125 L162 132 L168 166 Z"
            fill="#f2a13a"
            stroke="#ffe0a6"
            strokeWidth="3"
          />
          <path d="M48 119 L65 100 L111 100 L130 123 Z" fill="#b9e8f1" />
          <circle cx="37" cy="166" r="15" fill="#101820" stroke="#d5dce1" strokeWidth="4" />
          <circle cx="136" cy="166" r="15" fill="#101820" stroke="#d5dce1" strokeWidth="4" />
          <text x="80" y="205" textAnchor="middle" fill="white" fontSize="15">
            Car
          </text>
        </g>
        <path
          d="M130 88 Q190 58 260 88"
          stroke="#53fff5"
          strokeWidth="4"
          fill="none"
          strokeDasharray="10 8"
        />
        <path
          d="M260 103 Q200 132 130 103"
          stroke="#ffcf5c"
          strokeWidth="4"
          fill="none"
          strokeDasharray="7 8"
        />
        <text x="190" y="46" fill="#b5fff9" fontSize="15">
          sound pulse →
        </text>
        <text x="190" y="158" fill="#ffe6ad" fontSize="15">
          ← echo
        </text>
      </svg>
      <label htmlFor="car-distance" className="mt-4 block font-semibold">
        Car distance: {distance} cm
      </label>
      <input
        id="car-distance"
        type="range"
        min="2"
        max="400"
        value={distance}
        onChange={(event) => setDistance(Number(event.target.value))}
        className="mt-2 min-h-11 w-full accent-primary"
      />
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <p className="rounded-xl bg-muted p-3">
          <strong>Estimated echo time</strong>
          <br />
          {echo} microseconds
        </p>
        <p className="rounded-xl bg-muted p-3">
          <strong>Selected model distance</strong>
          <br />
          {distance} cm
        </p>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={playPing}
          disabled={!soundSupported}
          className="min-h-12 rounded-xl bg-primary px-4 font-bold text-primary-foreground disabled:opacity-50"
        >
          Send sound pulse
        </button>
        <span className="text-sm text-muted-foreground">Sound starts only after your tap.</span>
      </div>
      <LicensedPhoto
        src="/images/lessons/hc-sr04.jpg"
        alt="Photograph showing the rear circuit-board side of an HC-SR04 ultrasonic sensor module"
        creator="Suyash Dwivedi"
        sourceUrl="https://commons.wikimedia.org/wiki/File:HC-SR04_ultrasonic_distance_sensor_module_pcb.jpg"
        license="CC BY-SA 4.0"
        licenseUrl="https://creativecommons.org/licenses/by-sa/4.0/"
      />
      <p className="mt-2 text-xs text-muted-foreground">
        This photograph shows the module's rear circuit board; the interactive model above is a
        simplified explanation, not a live sensor reading.
      </p>
      <p role="note" className="mt-3 text-sm text-muted-foreground">
        Teaching formula: echo time ≈ distance × 58 µs/cm. This simplified visual assumes a clear,
        flat target and does not model sensor errors, temperature, soft surfaces, or real car
        safety. Never use it to control a real vehicle.
      </p>
    </section>
  );
}

function LedDiodeDemo() {
  const [reversed, setReversed] = useState(false);
  const [hasResistor, setHasResistor] = useState(true);
  const lit = !reversed && hasResistor;
  const status = lit
    ? "LED on: current can flow through the protected forward path."
    : reversed
      ? "LED off: the reversed diode blocks current."
      : "LED off: add a series resistor before powering the circuit.";

  return (
    <section className="rounded-3xl border bg-card p-4 shadow-sm sm:p-5" aria-labelledby="led-demo-title">
      <p className="text-xs font-bold uppercase tracking-wide text-primary">Interactive teaching model</p>
      <h2 id="led-demo-title" className="mt-1 text-lg font-extrabold">
        LED device and current path
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Explore how direction and a series resistor affect a simple low-voltage LED circuit.
      </p>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <figure className="min-w-0 rounded-2xl bg-muted p-3">
          <svg
            viewBox="0 0 360 150"
            role="img"
            aria-label="LED device drawing with a longer anode leg and shorter cathode leg"
            className="w-full"
          >
            <path d="M145 90v42M215 90v32" stroke="#64748b" strokeWidth="5" />
            <path d="M135 88h90a45 45 0 0 0-90 0Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="4" />
            <path d="M147 87h66" stroke="#fecaca" strokeWidth="3" />
            <path d="m166 35 25-18m-14 40 25-18" stroke="#eab308" strokeWidth="4" />
            <path d="m185 17 2 10-10-2m24 10 2 10-10-2" fill="none" stroke="#a16207" strokeWidth="3" />
            <text x="145" y="146" textAnchor="middle" fontSize="13" fill="currentColor">Anode (+), long leg</text>
            <text x="230" y="146" textAnchor="middle" fontSize="13" fill="currentColor">Cathode (−)</text>
          </svg>
          <figcaption className="text-center text-sm font-semibold">LED package · check the part markings</figcaption>
        </figure>
        <figure className="min-w-0 rounded-2xl bg-muted p-3">
          <svg
            viewBox="0 0 520 150"
            role="img"
            aria-label="LED block diagram: controller pin to series resistor to LED anode and cathode to ground"
            className="w-full"
          >
            <rect x="8" y="48" width="104" height="48" rx="10" fill="#0f766e" />
            <text x="60" y="68" textAnchor="middle" fill="white" fontSize="13">D7</text>
            <text x="60" y="85" textAnchor="middle" fill="white" fontSize="12">output</text>
            <path d="M112 72h36" stroke="#334155" strokeWidth="4" />
            <rect x="148" y="52" width="94" height="40" rx="5" fill="#fbbf24" stroke="#92400e" strokeWidth="2" />
            <text x="195" y="77" textAnchor="middle" fontSize="13" fill="#422006">220 Ω</text>
            <path d="M242 72h30" stroke="#334155" strokeWidth="4" />
            <path d="m272 52 38 20-38 20Z" fill={lit ? "#ef4444" : "#94a3b8"} stroke="#334155" strokeWidth="2" />
            <path d="M310 52v40M310 72h80v28" fill="none" stroke="#334155" strokeWidth="4" />
            <path d="M374 100h32m-26 8h20m-14 8h8" stroke="#334155" strokeWidth="3" />
            <text x="290" y="42" textAnchor="middle" fontSize="12" fill="currentColor">LED</text>
            <text x="390" y="132" textAnchor="middle" fontSize="13" fill="currentColor">GND</text>
            {lit && <path d="m326 52 12-15m-4 30 12-15" stroke="#eab308" strokeWidth="3" />}
          </svg>
          <figcaption className="text-center text-sm font-semibold">Block diagram · one current-limiting resistor in series</figcaption>
        </figure>
      </div>
      <div className="mt-4 flex flex-wrap gap-4">
        <label className="flex min-h-11 items-center gap-2 font-semibold">
          <input
            type="checkbox"
            checked={reversed}
            onChange={(event) => setReversed(event.target.checked)}
            className="size-5 accent-primary"
          />
          Reverse the LED
        </label>
        <label className="flex min-h-11 items-center gap-2 font-semibold">
          <input
            type="checkbox"
            checked={hasResistor}
            onChange={(event) => setHasResistor(event.target.checked)}
            className="size-5 accent-primary"
          />
          Series resistor fitted
        </label>
      </div>
      <p role="status" className="mt-3 rounded-xl bg-muted p-3 font-semibold">{status}</p>
      <p className="mt-2 text-xs text-muted-foreground">
        This is a learning model, not an electrical rating calculator. Choose a resistor for the actual LED and board.
      </p>
    </section>
  );
}

function CapacitorTransistorDemo() {
  const [transistorOn, setTransistorOn] = useState(false);
  const [charging, setCharging] = useState(true);
  const [chargeStart, setChargeStart] = useState(0);
  const [timeConstants, setTimeConstants] = useState(1);
  const charge = charging
    ? chargeStart + (1 - chargeStart) * (1 - Math.exp(-timeConstants))
    : chargeStart * Math.exp(-timeConstants);
  const capacitorVoltage = 5 * charge;

  return (
    <div className="space-y-4">
      <section
        className="rounded-3xl border bg-card p-4 shadow-sm sm:p-5"
        aria-labelledby="transistor-demo-title"
      >
        <p className="text-xs font-bold uppercase tracking-wide text-primary">Interactive teaching model</p>
        <h2 id="transistor-demo-title" className="mt-1 text-lg font-extrabold">
          Transistor device and switch block diagram
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          A small control signal at the base switches a separate load path; the GPIO does not supply the load current.
        </p>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <figure className="min-w-0 rounded-2xl bg-muted p-3">
            <svg
              viewBox="0 0 360 160"
              role="img"
              aria-label="NPN transistor device drawing with three labeled leads: base, collector and emitter"
              className="w-full"
            >
              <path d="M145 72v68M180 64V20M215 72v68" stroke="#64748b" strokeWidth="5" />
              <path d="M145 68a35 35 0 1 1 70 0v34a35 35 0 0 1-70 0Z" fill="#111827" stroke="#475569" strokeWidth="4" />
              <path d="M145 86h35m0-26 26-30m-26 58 26 28" fill="none" stroke="#e2e8f0" strokeWidth="4" />
              <path d="m194 112 4-13 9 10" fill="#e2e8f0" />
              <text x="145" y="157" textAnchor="middle" fontSize="12" fill="currentColor">Base</text>
              <text x="180" y="15" textAnchor="middle" fontSize="12" fill="currentColor">Collector</text>
              <text x="225" y="157" textAnchor="middle" fontSize="12" fill="currentColor">Emitter</text>
            </svg>
            <figcaption className="text-center text-sm font-semibold">NPN transistor · identify its pinout from its datasheet</figcaption>
          </figure>
          <figure className="min-w-0 rounded-2xl bg-muted p-3">
            <svg
              viewBox="0 0 540 190"
              role="img"
              aria-label="Block diagram: Arduino output through base resistor to NPN transistor controlling a separately powered motor load"
              className="w-full"
            >
              <rect x="8" y="66" width="100" height="48" rx="9" fill="#0f766e" />
              <text x="58" y="86" textAnchor="middle" fill="white" fontSize="12">Arduino</text>
              <text x="58" y="103" textAnchor="middle" fill="white" fontSize="11">D9 signal</text>
              <path d="M108 90h23" stroke="#334155" strokeWidth="4" />
              <rect x="131" y="73" width="72" height="34" rx="5" fill="#fbbf24" stroke="#92400e" strokeWidth="2" />
              <text x="167" y="94" textAnchor="middle" fontSize="12" fill="#422006">base R</text>
              <path d="M203 90h35" stroke="#334155" strokeWidth="4" />
              <rect x="238" y="62" width="92" height="56" rx="10" fill={transistorOn ? "#16a34a" : "#475569"} />
              <text x="284" y="85" textAnchor="middle" fill="white" fontSize="12">NPN</text>
              <text x="284" y="102" textAnchor="middle" fill="white" fontSize="11">{transistorOn ? "ON" : "OFF"}</text>
              <path d="M330 90h24v-45h62" fill="none" stroke="#334155" strokeWidth="4" />
              <rect x="416" y="24" width="108" height="42" rx="8" fill={transistorOn ? "#f59e0b" : "#94a3b8"} />
              <text x="470" y="50" textAnchor="middle" fontSize="12" fill="#172033">external load</text>
              <path d="M470 66v82h-186v-30M260 148h48m-40 8h32m-24 8h16" fill="none" stroke="#334155" strokeWidth="4" />
              <text x="392" y="176" textAnchor="middle" fontSize="12" fill="currentColor">separate supply · shared ground</text>
              {transistorOn && <path d="M118 90h106m110 0h32v-45h39" fill="none" stroke="#22c55e" strokeWidth="3" strokeDasharray="7 6" />}
            </svg>
            <figcaption className="text-center text-sm font-semibold">Signal path and separate load-current path</figcaption>
          </figure>
        </div>
        <label className="mt-3 flex min-h-11 items-center gap-2 font-semibold">
          <input
            type="checkbox"
            checked={transistorOn}
            onChange={(event) => setTransistorOn(event.target.checked)}
            className="size-5 accent-primary"
          />
          Apply a HIGH control signal
        </label>
        <p role="status" className="mt-2 rounded-xl bg-muted p-3 font-semibold">
          {transistorOn ? "Switch model ON: the separate load path is closed." : "Switch model OFF: the load path is open."}
        </p>
        <p className="mt-2 text-xs text-muted-foreground">
          Teaching model only. Use a correctly rated driver and protection diode for inductive loads; check the transistor pinout and ratings.
        </p>
      </section>

      <section
        className="rounded-3xl border bg-card p-4 shadow-sm sm:p-5"
        aria-labelledby="capacitor-demo-title"
      >
        <p className="text-xs font-bold uppercase tracking-wide text-primary">Interactive teaching model</p>
        <h2 id="capacitor-demo-title" className="mt-1 text-lg font-extrabold">
          Capacitor device and charge block diagram
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          A capacitor stores charge. This ideal RC model shows how its voltage changes over time.
        </p>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <figure className="min-w-0 rounded-2xl bg-muted p-3">
            <svg
              viewBox="0 0 360 160"
              role="img"
              aria-label="Polarized electrolytic capacitor device drawing with positive lead and negative stripe"
              className="w-full"
            >
              <path d="M155 106v42m50-42v42" stroke="#64748b" strokeWidth="5" />
              <rect x="139" y="26" width="82" height="82" rx="24" fill="#2563eb" stroke="#1e3a8a" strokeWidth="4" />
              <path d="M194 30v74" stroke="#bfdbfe" strokeWidth="14" />
              <text x="168" y="75" textAnchor="middle" fill="white" fontSize="24" fontWeight="700">+</text>
              <text x="155" y="157" textAnchor="middle" fontSize="13" fill="currentColor">Positive lead</text>
              <text x="220" y="157" textAnchor="middle" fontSize="13" fill="currentColor">Negative stripe</text>
              <text x="205" y="74" textAnchor="middle" fontSize="10" fill="#1e3a8a">−</text>
            </svg>
            <figcaption className="text-center text-sm font-semibold">Polarized capacitor · polarity markings vary</figcaption>
          </figure>
          <figure className="min-w-0 rounded-2xl bg-muted p-3">
            <svg
              viewBox="0 0 520 180"
              role="img"
              aria-label="RC block diagram: five volt supply through resistor to capacitor, with the other capacitor lead to ground"
              className="w-full"
            >
              <rect x="8" y="64" width="86" height="44" rx="8" fill="#0f766e" />
              <text x="51" y="91" textAnchor="middle" fill="white" fontSize="13">5 V</text>
              <path d="M94 86h28" stroke="#334155" strokeWidth="4" />
              <rect x="122" y="68" width="90" height="36" rx="5" fill="#fbbf24" stroke="#92400e" strokeWidth="2" />
              <text x="167" y="91" textAnchor="middle" fontSize="13" fill="#422006">resistor</text>
              <path d="M212 86h76m0-42v84m16-84v84m0-42h96" fill="none" stroke="#334155" strokeWidth="4" />
              <path d="M288 128v22h-16m16 0h16m-8 0v12" fill="none" stroke="#334155" strokeWidth="3" />
              <text x="296" y="36" textAnchor="middle" fontSize="13" fill="currentColor">capacitor</text>
              <path d="M396 86h38" stroke="#334155" strokeWidth="4" />
              <rect x="434" y="64" width="78" height="44" rx="8" fill="#475569" />
              <text x="473" y="91" textAnchor="middle" fill="white" fontSize="12">GND</text>
            </svg>
            <figcaption className="text-center text-sm font-semibold">Series resistor and capacitor (RC) model</figcaption>
          </figure>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
          <label className="block font-semibold">
            Elapsed time: {timeConstants} time constant{timeConstants === 1 ? "" : "s"}
            <input
              type="range"
              min="0"
              max="5"
              step="1"
              value={timeConstants}
              onChange={(event) => setTimeConstants(Number(event.target.value))}
              aria-label="Elapsed time in RC time constants"
              className="mt-2 min-h-11 w-full accent-primary"
            />
          </label>
          <button
            type="button"
            onClick={() => {
              setChargeStart(charge);
              setTimeConstants(0);
              setCharging((value) => !value);
            }}
            className="min-h-11 rounded-xl border px-4 font-semibold"
          >
            Switch to {charging ? "discharging" : "charging"}
          </button>
        </div>
        <p role="status" className="mt-2 rounded-xl bg-muted p-3 font-semibold">
          {charging ? "Charging" : "Discharging"} · capacitor voltage ≈ {capacitorVoltage.toFixed(2)} V of 5 V
        </p>
        <p className="mt-2 text-xs text-muted-foreground">
          Idealized model: actual charging time depends on the resistor and capacitor values. Safely discharge a capacitor before handling it.
        </p>
      </section>
    </div>
  );
}

function ActuatorDemo() {
  const [angle, setAngle] = useState(90);
  const [relayOn, setRelayOn] = useState(false);
  const [motorSpeed, setMotorSpeed] = useState(0);
  const [pumpOn, setPumpOn] = useState(false);

  return (
    <section className="rounded-3xl border bg-card p-4 shadow-sm sm:p-5" aria-labelledby="actuator-demo-title">
      <p className="text-xs font-bold uppercase tracking-wide text-primary">Interactive teaching model</p>
      <h2 id="actuator-demo-title" className="mt-1 text-lg font-extrabold">
        Servo, relay and motor
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Try each device control. The diagrams show what the signal asks a separate actuator or driver to do.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">
        <section className="min-w-0 rounded-2xl border bg-muted p-3" aria-labelledby="servo-model-title">
          <h3 id="servo-model-title" className="font-bold">Servo position</h3>
          <svg
            viewBox="0 0 280 170"
            role="img"
            aria-label={`Servo motor teaching model with horn at ${angle} degrees`}
            className="mt-2 w-full rounded-xl bg-card"
          >
            <path d="M38 130a102 102 0 0 1 204 0" fill="none" stroke="#94a3b8" strokeWidth="3" strokeDasharray="5 6" />
            <text x="34" y="151" fontSize="12" fill="currentColor">0°</text>
            <text x="140" y="24" textAnchor="middle" fontSize="12" fill="currentColor">90°</text>
            <text x="226" y="151" fontSize="12" fill="currentColor">180°</text>
            <rect x="98" y="112" width="84" height="42" rx="9" fill="#b45309" />
            <g transform={`rotate(${angle - 90} 140 126)`}>
              <rect x="135" y="34" width="10" height="92" rx="5" fill="#f59e0b" />
              <circle cx="140" cy="50" r="6" fill="#fffbeb" />
            </g>
            <circle cx="140" cy="126" r="10" fill="#0b1e30" />
          </svg>
          <label className="mt-2 block text-sm font-semibold">
            Position: {angle}°
            <input
              type="range"
              min="0"
              max="180"
              value={angle}
              onChange={(event) => setAngle(Number(event.target.value))}
              aria-label="Servo position in degrees"
              className="mt-1 min-h-11 w-full accent-primary"
            />
          </label>
        </section>

        <section className="min-w-0 rounded-2xl border bg-muted p-3" aria-labelledby="relay-model-title">
          <h3 id="relay-model-title" className="font-bold">Relay switch</h3>
          <svg
            viewBox="0 0 300 170"
            role="img"
            aria-label={`Relay block diagram: control input ${relayOn ? "closes" : "opens"} separate low-voltage load circuit`}
            className="mt-2 w-full rounded-xl bg-card"
          >
            <rect x="12" y="56" width="78" height="48" rx="9" fill="#0f766e" />
            <text x="51" y="76" textAnchor="middle" fill="white" fontSize="12">control</text>
            <text x="51" y="93" textAnchor="middle" fill="white" fontSize="11">{relayOn ? "ON" : "OFF"}</text>
            <path d="M90 80h34m28 0h32m24 0h76" stroke="#334155" strokeWidth="4" />
            <path d="M124 80l28-20" stroke="#334155" strokeWidth="4" />
            <circle cx="124" cy="80" r="5" fill="#0b1e30" />
            <circle cx="152" cy="80" r="5" fill="#0b1e30" />
            <circle cx="184" cy="80" r="5" fill="#0b1e30" />
            <path d={relayOn ? "M124 80h28" : "M124 80l28-20"} stroke={relayOn ? "#22c55e" : "#ef4444"} strokeWidth="4" />
            <rect x="218" y="48" width="72" height="64" rx="10" fill={relayOn ? "#fbbf24" : "#94a3b8"} />
            <text x="254" y="77" textAnchor="middle" fontSize="12" fill="#172033">low-voltage</text>
            <text x="254" y="94" textAnchor="middle" fontSize="12" fill="#172033">load</text>
            <text x="153" y="142" textAnchor="middle" fontSize="12" fill="currentColor">separate load power path</text>
          </svg>
          <button
            type="button"
            aria-pressed={relayOn}
            onClick={() => setRelayOn((value) => !value)}
            className="mt-2 min-h-11 w-full rounded-lg border bg-card px-3 font-semibold"
          >
            {relayOn ? "Open relay model" : "Close relay model"}
          </button>
        </section>

        <section className="min-w-0 rounded-2xl border bg-muted p-3" aria-labelledby="motor-model-title">
          <h3 id="motor-model-title" className="font-bold">DC motor driver</h3>
          <svg
            viewBox="0 0 280 170"
            role="img"
            aria-label={`Motor and driver model at ${motorSpeed} percent power`}
            className="mt-2 w-full rounded-xl bg-card"
          >
            <rect x="12" y="60" width="68" height="46" rx="8" fill="#0f766e" />
            <text x="46" y="80" textAnchor="middle" fill="white" fontSize="12">PWM</text>
            <text x="46" y="97" textAnchor="middle" fill="white" fontSize="12">{motorSpeed}%</text>
            <path d="M80 83h32" stroke="#334155" strokeWidth="4" />
            <rect x="112" y="49" width="70" height="68" rx="10" fill="#475569" />
            <text x="147" y="78" textAnchor="middle" fill="white" fontSize="12">motor</text>
            <text x="147" y="96" textAnchor="middle" fill="white" fontSize="11">driver</text>
            <path d="M182 83h20" stroke="#334155" strokeWidth="4" />
            <circle cx="230" cy="83" r="27" fill="#aab1b9" stroke="#59616b" strokeWidth="3" />
            <g transform={`rotate(${motorSpeed * 3.6} 230 83)`}>
              <path d="M230 59v48m-24-24h48m-41-17 34 34m0-34-34 34" stroke="#334155" strokeWidth="4" />
            </g>
            <text x="148" y="145" textAnchor="middle" fontSize="12" fill="currentColor">separate motor supply</text>
          </svg>
          <label className="mt-2 block text-sm font-semibold">
            Requested PWM: {motorSpeed}%
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={motorSpeed}
              onChange={(event) => setMotorSpeed(Number(event.target.value))}
              aria-label="Motor driver PWM percentage"
              className="mt-1 min-h-11 w-full accent-primary"
            />
          </label>
        </section>

        <section className="min-w-0 rounded-2xl border bg-muted p-3" aria-labelledby="pump-model-title">
          <h3 id="pump-model-title" className="font-bold">Water pump and relay</h3>
          <svg
            viewBox="0 0 300 170"
            role="img"
            aria-label={`Water pump model: relay ${pumpOn ? "on" : "off"}, water flow ${pumpOn ? "moving" : "stopped"}`}
            className="mt-2 w-full rounded-xl bg-sky-50"
          >
            <path d="M12 46v84q0 12 12 12h92q12 0 12-12V46" fill="#bae6fd" stroke="#0369a1" strokeWidth="4" />
            <path d="M16 82q20-8 40 0t40 0t28 0v46q0 10-10 10H26q-10 0-10-10Z" fill="#38bdf8" opacity=".7" />
            <rect x="48" y="106" width="48" height="25" rx="7" fill="#0f766e" stroke="#064e3b" strokeWidth="2" />
            <path d="M96 111V34h143v45" fill="none" stroke="#475569" strokeWidth="13" strokeLinejoin="round" />
            <path d="M96 111V34h143v45" fill="none" stroke="#0ea5e9" strokeWidth="5" strokeDasharray="9 7" opacity={pumpOn ? 1 : 0} />
            <path d="M231 77h16l-8 14Z" fill="#0ea5e9" opacity={pumpOn ? 1 : 0} />
            <rect x="178" y="112" width="96" height="36" rx="8" fill={pumpOn ? "#22c55e" : "#64748b"} />
            <text x="226" y="127" textAnchor="middle" fill="white" fontSize="11">relay</text>
            <text x="226" y="141" textAnchor="middle" fill="white" fontSize="11">{pumpOn ? "closed" : "open"}</text>
            <text x="62" y="158" textAnchor="middle" fontSize="11" fill="#0f2233">submerged pump</text>
          </svg>
          <button
            type="button"
            aria-pressed={pumpOn}
            onClick={() => setPumpOn((value) => !value)}
            className="mt-2 min-h-11 w-full rounded-lg border bg-card px-3 font-semibold"
          >
            {pumpOn ? "Stop pump model" : "Start pump model"}
          </button>
        </section>
      </div>
      <p role="status" className="mt-3 rounded-xl bg-muted p-3 text-sm font-semibold">
        Servo: {angle}° · relay: {relayOn ? "load path closed" : "load path open"} · motor driver:{" "}
        {motorSpeed}% PWM · water pump: {pumpOn ? "flowing" : "stopped"}
      </p>
      <p className="mt-2 text-xs text-muted-foreground">
        These visual models do not simulate motor current, physical movement, or a relay's electrical ratings. Use a correctly rated driver and separate supply where required; never connect motors directly to GPIO pins.
      </p>
    </section>
  );
}

function DisplayDemo() {
  const [firstRow, setFirstRow] = useState("Hello, Circuit!");
  const [secondRow, setSecondRow] = useState("16 x 2 display");
  const [backlight, setBacklight] = useState(true);
  const [contrast, setContrast] = useState(65);
  const [connection, setConnection] = useState<"I2C" | "Parallel">("I2C");
  const chars = (text: string) => Array.from({ length: 16 }, (_, index) => text[index] ?? " ");

  return (
    <section className="rounded-3xl border bg-card p-4 shadow-sm sm:p-5" aria-labelledby="display-demo-title">
      <p className="text-xs font-bold uppercase tracking-wide text-primary">Interactive teaching model</p>
      <h2 id="display-demo-title" className="mt-1 text-lg font-extrabold">
        LCD display and connection diagram
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Type two lines and adjust the screen settings. Choose a common connection style to compare its signal pins.
      </p>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <figure className="min-w-0 rounded-2xl border bg-slate-950 p-4">
          <svg
            viewBox="0 0 560 170"
            role="img"
            aria-label={`Interactive 16 by 2 character LCD, backlight ${backlight ? "on" : "off"}, contrast ${contrast} percent`}
            className="w-full"
          >
            <rect x="7" y="8" width="546" height="154" rx="14" fill="#166534" stroke="#94a3b8" strokeWidth="5" />
            <rect x="25" y="28" width="510" height="108" rx="8" fill={backlight ? "#bef264" : "#365314"} opacity={0.3 + (contrast / 100) * 0.7} />
            {chars(firstRow).map((char, index) => (
              <text key={`r1-${index}`} x={39 + index * 31.7} y="76" fontFamily="monospace" fontSize="27" fill={backlight ? "#1a2e05" : "#d9f99d"}>{char}</text>
            ))}
            {chars(secondRow).map((char, index) => (
              <text key={`r2-${index}`} x={39 + index * 31.7} y="119" fontFamily="monospace" fontSize="27" fill={backlight ? "#1a2e05" : "#d9f99d"}>{char}</text>
            ))}
          </svg>
          <figcaption className="mt-2 text-center text-sm font-semibold text-slate-100">16 columns × 2 rows · text is clipped after 16 characters</figcaption>
        </figure>
        <figure className="min-w-0 rounded-2xl bg-muted p-3">
          <svg
            viewBox="0 0 520 210"
            role="img"
            aria-label={`Block diagram connecting an Arduino to an LCD using ${connection === "I2C" ? "four power and I2C wires" : "six parallel data and control wires"}`}
            className="w-full"
          >
            <rect x="10" y="62" width="150" height="92" rx="12" fill="#0f766e" />
            <text x="85" y="101" textAnchor="middle" fill="white" fontSize="16">Arduino</text>
            <text x="85" y="126" textAnchor="middle" fill="white" fontSize="13">controller</text>
            <rect x="360" y="62" width="150" height="92" rx="12" fill="#1d4ed8" />
            <text x="435" y="101" textAnchor="middle" fill="white" fontSize="16">16×2 LCD</text>
            <text x="435" y="126" textAnchor="middle" fill="white" fontSize="13">{connection === "I2C" ? "I2C backpack" : "parallel pins"}</text>
            <path d={connection === "I2C" ? "M160 84h200m-200 22h200m-200 22h200" : "M160 74h200m-200 13h200m-200 13h200m-200 13h200m-200 13h200m-200 13h200"} stroke="#334155" strokeWidth="3" />
            <text x="260" y="54" textAnchor="middle" fontSize="13" fill="currentColor">{connection === "I2C" ? "SDA · SCL · 5 V · GND" : "RS · E · D4–D7 · power"}</text>
            <text x="260" y="188" textAnchor="middle" fontSize="12" fill="currentColor">Check exact module voltage and pin labels</text>
          </svg>
          <figcaption className="text-center text-sm font-semibold">{connection} connection · a block diagram, not a pinout</figcaption>
        </figure>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="block text-sm font-semibold">
          Row 1
          <input value={firstRow} maxLength={16} onChange={(event) => setFirstRow(event.target.value)} className="mt-1 h-11 w-full rounded-lg border bg-background px-3 font-mono" />
        </label>
        <label className="block text-sm font-semibold">
          Row 2
          <input value={secondRow} maxLength={16} onChange={(event) => setSecondRow(event.target.value)} className="mt-1 h-11 w-full rounded-lg border bg-background px-3 font-mono" />
        </label>
        <label className="block text-sm font-semibold">
          Connection style
          <select value={connection} onChange={(event) => setConnection(event.target.value as "I2C" | "Parallel")} className="mt-1 h-11 w-full rounded-lg border bg-background px-3">
            <option value="I2C">I2C backpack</option>
            <option value="Parallel">Parallel interface</option>
          </select>
        </label>
        <label className="block text-sm font-semibold">
          Contrast: {contrast}%
          <input type="range" min="0" max="100" value={contrast} onChange={(event) => setContrast(Number(event.target.value))} aria-label="LCD contrast" className="mt-1 min-h-11 w-full accent-primary" />
        </label>
      </div>
      <label className="mt-2 flex min-h-11 items-center gap-2 font-semibold">
        <input type="checkbox" checked={backlight} onChange={(event) => setBacklight(event.target.checked)} className="size-5 accent-primary" />
        Backlight on
      </label>
      <p className="mt-2 text-xs text-muted-foreground">
        This display is a visual teaching model; it does not run LCD libraries or I2C data. Actual modules vary in controller, address, voltage, and pin order.
      </p>
    </section>
  );
}

function TrafficLightDemo() {
  const stages = ["Red", "Green", "Yellow"] as const;
  const [stage, setStage] = useState<(typeof stages)[number]>("Red");
  const active = { Red: stage === "Red", Yellow: stage === "Yellow", Green: stage === "Green" };

  return (
    <section className="rounded-3xl border bg-card p-4 shadow-sm sm:p-5" aria-labelledby="traffic-demo-title">
      <p className="text-xs font-bold uppercase tracking-wide text-primary">Interactive sequence model</p>
      <h2 id="traffic-demo-title" className="mt-1 text-lg font-extrabold">
        Traffic light states
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Step through a simple single signal-head sequence and see its three outputs.
      </p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 sm:items-center">
        <figure className="mx-auto w-full max-w-xs rounded-2xl bg-muted p-3">
          <svg
            viewBox="0 0 220 310"
            role="img"
            aria-label={`Traffic light teaching model: ${stage} is on; other lamps are off`}
            className="mx-auto w-full max-w-[220px]"
          >
            <rect x="44" y="12" width="132" height="258" rx="28" fill="#1f2937" />
            {(["Red", "Yellow", "Green"] as const).map((color, index) => {
              const cy = 67 + index * 78;
              const fill = color === "Red" ? "#ef4444" : color === "Yellow" ? "#eab308" : "#22c55e";
              return (
                <g key={color}>
                  {active[color] && <circle cx="110" cy={cy} r="38" fill={fill} opacity=".35" />}
                  <circle cx="110" cy={cy} r="27" fill={active[color] ? fill : "#374151"} stroke={active[color] ? "#f8fafc" : "#64748b"} strokeWidth="3" />
                  <text x="110" y={cy + 5} textAnchor="middle" fontSize="12" fontWeight="700" fill={active[color] ? "#111827" : "#e2e8f0"}>{color}</text>
                </g>
              );
            })}
            <rect x="99" y="270" width="22" height="30" fill="#64748b" />
          </svg>
          <figcaption className="text-center text-sm font-semibold">One modeled signal head · one output active at a time</figcaption>
        </figure>
        <div className="space-y-3">
          <p role="status" className="rounded-xl bg-muted p-3 font-semibold">Current state: {stage}</p>
          <button
            type="button"
            onClick={() => setStage((current) => stages[(stages.indexOf(current) + 1) % stages.length]!)}
            className="min-h-12 w-full rounded-xl bg-primary px-4 font-bold text-primary-foreground"
          >
            Next state
          </button>
          <button
            type="button"
            onClick={() => setStage("Red")}
            className="min-h-11 w-full rounded-xl border bg-card px-4 font-semibold"
          >
            Reset to red
          </button>
          <p className="text-xs text-muted-foreground">
            A teaching sequence only—not for real traffic control. Real intersections need professionally engineered, safety-certified systems.
          </p>
        </div>
      </div>
    </section>
  );
}

export function LessonVisuals({ lessonId }: { lessonId: string }) {
  if (lessonId === "m2-breadboard") return <BreadboardIllustration />;
  if (lessonId === "m3-uno-programming") return <UnoProgrammingLab />;
  if (lessonId === "m2-led-diode") return <LedDiodeDemo />;
  if (lessonId === "m2-capacitor-transistor-safety") return <CapacitorTransistorDemo />;
  if (lessonId === "m3-uno-actuators" || lessonId === "m7-relay-servo-motors")
    return <ActuatorDemo />;
  if (lessonId === "m3-uno-displays-comms" || lessonId === "m7-lcd-oled") return <DisplayDemo />;
  if (lessonId === "m10-project-traffic-light") return <TrafficLightDemo />;
  if (lessonId === "m3-uno-board" || lessonId === "m3-uno-pins-power") return <UnoIllustration />;
  if (
    lessonId === "m3-uno-sensors-ultrasonic-water" ||
    lessonId === "m6-distance-motion" ||
    lessonId === "m10-project-obstacle-alarm"
  )
    return <CarDistanceDemo />;
  return null;
}
