import type { ComponentPropsWithoutRef, FC } from "react";

const WIRE = { power: "#e5352b", gnd: "#26292e", signal: "#27b34a" } as const;

function wire(x1: number, y1: number, x2: number, y2: number, color = WIRE.signal) {
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth="3.5" strokeLinecap="round" />;
}

function dot(x: number, y: number, color = "#26292e") {
  return <circle cx={x} cy={y} r={4.5} fill={color} stroke="#ffffff" strokeWidth="1.2" />;
}

function label(x: number, y: number, text: string, size = "11", anchor = "middle", fill = "#26292e") {
  return (
    <text x={x} y={y} fontSize={size} textAnchor={anchor} fill={fill} fontWeight="600">
      {text}
    </text>
  );
}

function partPin(x: number, y: number) {
  return <circle cx={x} cy={y} r={5} fill="#9aa0a6" stroke="#5b656e" strokeWidth="1.5" />;
}

type DiagramProps = ComponentPropsWithoutRef<FC<{}>>;

export const LedCircuit: FC<DiagramProps> = () => (
  <svg viewBox="0 0 520 220" role="img" aria-label="LED and resistor in series from Uno pin 13 to ground" className="w-full h-auto">
    <defs>
      <marker id="arrow" markerWidth="8" markerHeight="8" refX="7" refY="3.5" orient="auto">
        <polygon points="0 0, 8 3.5, 0 7" fill="#e5352b" />
      </marker>
    </defs>
    <rect x="24" y="74" width="64" height="34" rx="6" fill="#1c1c1e" stroke="#ffffff" strokeWidth="1.5" />
    <text x="56" y="92" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">D13</text>
    <text x="56" y="107" textAnchor="middle" fill="#94a3b8" fontSize="8">Uno output</text>
    {partPin(96, 88)}
    {wire(96, 88, 134, 88)}
    <rect x="134" y="64" width="72" height="48" rx="6" fill="#e3c9a0" stroke="#8a6d3b" strokeWidth="1.5" />
    <text x="170" y="93" textAnchor="middle" fill="#422006" fontSize="12" fontWeight="800">220 Ω</text>
    <text x="170" y="110" textAnchor="middle" fill="#6b5b3e" fontSize="8">current limit</text>
    {partPin(134, 88)}
    {partPin(206, 88)}
    {wire(206, 88, 244, 88)}
    <path d="m244 68 24 14-24 14Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="2" />
    <path d="M256 66h8M256 80h8" stroke="#fecaca" strokeWidth="2" />
    <text x="256" y="100" textAnchor="middle" fill="#26292e" fontSize="10" fontWeight="700">LED</text>
    <text x="268" y="60" textAnchor="start" fill="#26292e" fontSize="9" fontWeight="600">+ anode long leg</text>
    <text x="268" y="86" textAnchor="start" fill="#26292e" fontSize="9" fontWeight="600">− cathode short leg</text>
    {partPin(244, 88)}
    {wire(268, 76, 320, 76)}
    {wire(320, 76, 320, 124)}
    {wire(320, 124, 368, 124)}
    {dot(320, 76)}
    {dot(320, 124)}
    <rect x="352" y="110" width="48" height="28" rx="5" fill="#26292e" />
    <text x="376" y="128" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">GND</text>
    {partPin(368, 124)}
    <path d="M112 88 Q130 84 134 88" fill="none" stroke="#e5352b" strokeWidth="2" markerEnd="url(#arrow)" />
    {label(130, 72, "current flows from pin 13", 9, "middle", "#e5352b")}
  </svg>
);
export const ButtonCircuit: FC<DiagramProps> = () => (
  <svg viewBox="0 0 520 220" role="img" aria-label="Push button controlling an LED through a resistor" className="w-full h-auto">
    <rect x="24" y="74" width="64" height="34" rx="6" fill="#1c1c1e" stroke="#ffffff" strokeWidth="1.5" />
    <text x="56" y="92" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">D2</text>
    <text x="56" y="107" textAnchor="middle" fill="#94a3b8" fontSize="8">input pull-up</text>
    {partPin(96, 88)}
    {wire(96, 88, 134, 88)}
    <rect x="134" y="64" width="32" height="32" rx="5" fill="#4a4f57" stroke="#22252a" strokeWidth="1.5" />
    <circle cx="150" cy="80" r={10} fill="#e5352b" stroke="#22252a" strokeWidth="1.5" />
    <text x="150" y="99" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="700">press</text>
    {partPin(134, 88)}
    {partPin(166, 88)}
    {wire(166, 88, 204, 88)}
    <rect x="204" y="64" width="72" height="48" rx="6" fill="#e3c9a0" stroke="#8a6d3b" strokeWidth="1.5" />
    <text x="240" y="93" textAnchor="middle" fill="#422006" fontSize="12" fontWeight="800">220 Ω</text>
    {partPin(204, 88)}
    {partPin(276, 88)}
    {wire(276, 88, 314, 88)}
    <path d="m314 68 24 14-24 14Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="2" />
    <text x="326" y="80" textAnchor="middle" fill="#26292e" fontSize="10" fontWeight="700">LED</text>
    {partPin(314, 88)}
    {wire(338, 76, 390, 76)}
    {wire(390, 76, 390, 124)}
    {wire(390, 124, 438, 124)}
    {dot(390, 76)}
    {dot(390, 124)}
    <rect x="422" y="110" width="48" height="28" rx="5" fill="#26292e" />
    <text x="446" y="128" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">GND</text>
    {partPin(438, 124)}
    {label(70, 56, "Button to GND reads LOW when pressed (INPUT_PULLUP)", 9, "middle", "#26292e")}
  </svg>
);
export const PotCircuit: FC<DiagramProps> = () => (
  <svg viewBox="0 0 520 220" role="img" aria-label="Potentiometer wiper to A0 controlling LED brightness on PWM pin 9" className="w-full h-auto">
    <rect x="24" y="46" width="48" height="28" rx="5" fill="#e5352b" />
    <text x="48" y="64" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">5 V</text>
    {partPin(72, 60)}
    {wire(72, 60, 108, 60)}
    <rect x="108" y="40" width="40" height="40" rx="5" fill="#2f6fb5" stroke="#1d4a7c" strokeWidth="1.5" />
    <text x="128" y="64" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="700">POT</text>
    <text x="128" y="78" textAnchor="middle" fill="#c7d8ea" fontSize="8">wiper → A0</text>
    {partPin(108, 60)}
    {partPin(128, 80)}
    {partPin(148, 60)}
    {wire(148, 60, 186, 60)}
    <rect x="186" y="50" width="48" height="28" rx="5" fill="#26292e" />
    <text x="210" y="68" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">GND</text>
    {partPin(186, 60)}
    {wire(128, 80, 128, 106)}
    {wire(128, 106, 220, 106)}
    {dot(128, 106)}
    {partPin(220, 106)}
    {wire(220, 106, 258, 106)}
    <rect x="258" y="86" width="72" height="48" rx="6" fill="#e3c9a0" stroke="#8a6d3b" strokeWidth="1.5" />
    <text x="294" y="115" textAnchor="middle" fill="#422006" fontSize="12" fontWeight="800">220 Ω</text>
    {partPin(258, 106)}
    {partPin(330, 106)}
    {wire(330, 106, 368, 106)}
    <path d="m368 66 24 14-24 14Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="2" />
    <text x="380" y="80" textAnchor="middle" fill="#26292e" fontSize="10" fontWeight="700">LED</text>
    {partPin(368, 106)}
    {wire(392, 94, 444, 94)}
    {wire(444, 94, 444, 142)}
    {wire(444, 142, 492, 142)}
    {dot(444, 94)}
    {dot(444, 142)}
    <rect x="476" y="128" width="48" height="28" rx="5" fill="#26292e" />
    <text x="500" y="146" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">GND</text>
    {partPin(492, 142)}
    <rect x="24" y="142" width="64" height="34" rx="6" fill="#1c1c1e" stroke="#ffffff" strokeWidth="1.5" />
    <text x="56" y="160" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">D9 ~</text>
    <text x="56" y="175" textAnchor="middle" fill="#94a3b8" fontSize="8">PWM output</text>
    {partPin(88, 156)}
    {wire(88, 156, 200, 156)}
    {wire(200, 156, 200, 106)}
    {dot(200, 106)}
    {label(260, 196, "Turn the knob: A0 reading changes, PWM on D9 dims the LED", 9, "middle", "#26292e")}
  </svg>
);
export const LdrCircuit: FC<DiagramProps> = () => (
  <svg viewBox="0 0 520 220" role="img" aria-label="LDR and fixed resistor voltage divider read on analog pin A0" className="w-full h-auto">
    <rect x="24" y="46" width="48" height="28" rx="5" fill="#e5352b" />
    <text x="48" y="64" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">5 V</text>
    {partPin(72, 60)}
    {wire(72, 60, 110, 60)}
    <rect x="110" y="44" width="60" height="40" rx="6" fill="#e3c9a0" stroke="#8a6d3b" strokeWidth="1.5" />
    <text x="140" y="72" textAnchor="middle" fill="#422006" fontSize="11" fontWeight="800">10 kΩ</text>
    {partPin(110, 60)}
    {partPin(170, 60)}
    {wire(170, 60, 208, 60)}
    <circle cx="208" cy="84" r={10} fill="#d9843a" stroke="#7a4a21" strokeWidth="1.5" />
    <path d="M204 81h3v6h3v-6h3v6h3" fill="none" stroke="#3b2a12" strokeWidth="1.5" />
    <text x="208" y="102" textAnchor="middle" fill="#26292e" fontSize="10" fontWeight="700">LDR</text>
    {partPin(208, 84)}
    {wire(208, 104, 246, 104)}
    {dot(208, 104)}
    {wire(246, 104, 246, 130)}
    {wire(246, 130, 338, 130)}
    {dot(246, 130)}
    {partPin(338, 130)}
    <rect x="24" y="142" width="64" height="34" rx="6" fill="#1c1c1e" stroke="#ffffff" strokeWidth="1.5" />
    <text x="56" y="160" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">A0</text>
    <text x="56" y="175" textAnchor="middle" fill="#94a3b8" fontSize="8">analog in</text>
    {partPin(88, 146)}
    {wire(88, 146, 320, 146)}
    {wire(320, 146, 320, 130)}
    {dot(320, 130)}
    {label(260, 196, "Voltage divider midpoint goes to A0; bright light lowers LDR resistance", 9, "middle", "#26292e")}
  </svg>
);
export const Lm35Circuit: FC<DiagramProps> = () => (
  <svg viewBox="0 0 520 220" role="img" aria-label="LM35 temperature sensor powered by 5V with signal to analog pin A1" className="w-full h-auto">
    <rect x="24" y="46" width="48" height="28" rx="5" fill="#e5352b" />
    <text x="48" y="64" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">5 V</text>
    {partPin(72, 60)}
    {wire(72, 60, 110, 60)}
    <path d="M110 46v-8a16 14 0 0 1 32 0v8z" fill="#1c1c1e" stroke="#444444" strokeWidth="1.5" />
    <text x="126" y="48" textAnchor="middle" fill="#ffffff" fontSize="8">LM35</text>
    {partPin(110, 54)}
    {partPin(126, 62)}
    {partPin(142, 54)}
    {wire(142, 54, 180, 54)}
    <rect x="180" y="44" width="48" height="28" rx="5" fill="#26292e" />
    <text x="204" y="62" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">GND</text>
    {partPin(180, 54)}
    {wire(126, 78, 126, 116)}
    {wire(126, 116, 220, 116)}
    {dot(126, 116)}
    {partPin(220, 116)}
    <rect x="24" y="142" width="64" height="34" rx="6" fill="#1c1c1e" stroke="#ffffff" strokeWidth="1.5" />
    <text x="56" y="160" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">A1</text>
    <text x="56" y="175" textAnchor="middle" fill="#94a3b8" fontSize="8">analog in</text>
    {partPin(88, 146)}
    {wire(88, 146, 200, 146)}
    {wire(200, 146, 200, 116)}
    {dot(200, 116)}
    {label(260, 196, "LM35 outputs about 10 mV per °C; read the signal pin with analogRead", 9, "middle", "#26292e")}
  </svg>
);
export const ServoCircuit: FC<DiagramProps> = () => (
  <svg viewBox="0 0 520 220" role="img" aria-label="Servo signal to PWM pin 9 with separate 5V supply and shared ground" className="w-full h-auto">
    <rect x="24" y="46" width="64" height="34" rx="6" fill="#1c1c1e" stroke="#ffffff" strokeWidth="1.5" />
    <text x="56" y="64" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">D9 ~</text>
    <text x="56" y="79" textAnchor="middle" fill="#94a3b8" fontSize="8">control signal</text>
    {partPin(88, 60)}
    {wire(88, 60, 128, 60)}
    <rect x="128" y="44" width="72" height="48" rx="8" fill="#b45309" />
    <text x="164" y="64" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">SERVO</text>
    <text x="164" y="80" textAnchor="middle" fill="#fde68a" fontSize="8">signal</text>
    {partPin(128, 60)}
    {partPin(128, 92)}
    {wire(128, 92, 166, 92)}
    <rect x="166" y="82" width="48" height="28" rx="5" fill="#e5352b" />
    <text x="190" y="100" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">5 V</text>
    {partPin(166, 92)}
    {wire(128, 108, 166, 108)}
    <rect x="166" y="98" width="48" height="28" rx="5" fill="#26292e" />
    <text x="190" y="116" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">GND</text>
    {partPin(166, 108)}
    {wire(220, 108, 220, 60)}
    {dot(220, 108)}
    {dot(220, 60)}
    <rect x="220" y="46" width="48" height="28" rx="5" fill="#e5352b" />
    <text x="244" y="64" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">5 V</text>
    {partPin(220, 60)}
    {label(260, 196, "Never power a servo directly from an Uno pin — use a separate supply with shared ground", 9, "middle", "#e5352b")}
  </svg>
);
export const RelayCircuit: FC<DiagramProps> = () => (
  <svg viewBox="0 0 520 220" role="img" aria-label="Relay: Uno output switches a separate low-voltage load circuit" className="w-full h-auto">
    <rect x="24" y="94" width="64" height="34" rx="6" fill="#1c1c1e" stroke="#ffffff" strokeWidth="1.5" />
    <text x="56" y="112" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">D8</text>
    <text x="56" y="127" textAnchor="middle" fill="#94a3b8" fontSize="8">relay control</text>
    {partPin(88, 108)}
    {wire(88, 108, 128, 108)}
    <rect x="128" y="92" width="72" height="48" rx="8" fill="#0f766e" />
    <text x="164" y="112" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">RELAY</text>
    <text x="164" y="128" textAnchor="middle" fill="#a7f3d0" fontSize="8">coil</text>
    {partPin(128, 108)}
    {partPin(200, 108)}
    {wire(200, 108, 238, 108)}
    <rect x="238" y="98" width="48" height="28" rx="5" fill="#e5352b" />
    <text x="262" y="116" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">5 V</text>
    {partPin(238, 108)}
    {wire(200, 124, 238, 124)}
    <rect x="238" y="114" width="48" height="28" rx="5" fill="#26292e" />
    <text x="262" y="132" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">GND</text>
    {partPin(238, 124)}
    <rect x="330" y="46" width="64" height="34" rx="6" fill="#1c1c1e" stroke="#ffffff" strokeWidth="1.5" />
    <text x="362" y="64" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">9 V</text>
    <text x="362" y="79" textAnchor="middle" fill="#94a3b8" fontSize="8">load supply</text>
    {partPin(394, 60)}
    {wire(394, 60, 432, 60)}
    <rect x="432" y="50" width="40" height="40" rx="5" fill="#f59e0b" />
    <text x="452" y="75" textAnchor="middle" fill="#172033" fontSize="9" fontWeight="800">LAMP</text>
    {partPin(432, 60)}
    {partPin(472, 60)}
    {wire(472, 60, 472, 108)}
    {wire(472, 108, 432, 108)}
    {dot(472, 108)}
    {dot(432, 108)}
    <rect x="416" y="98" width="48" height="28" rx="5" fill="#26292e" />
    <text x="440" y="116" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">GND</text>
    {partPin(432, 108)}
    <path d="M200 108 Q230 120 270 108" fill="none" stroke="#22c55e" strokeWidth="3" strokeDasharray="6 5" />
    <path d="M270 108 Q300 130 340 108" fill="none" stroke="#22c55e" strokeWidth="3" strokeDasharray="6 5" />
    {label(260, 196, "Relay: the Uno only drives the coil; a separate supply powers the lamp", 9, "middle", "#26292e")}
  </svg>
);

export const MotorCircuit: FC<DiagramProps> = () => (
  <svg viewBox="0 0 520 220" role="img" aria-label="DC motor driven through a driver board with separate motor power" className="w-full h-auto">
    <rect x="24" y="124" width="64" height="34" rx="6" fill="#1c1c1e" stroke="#ffffff" strokeWidth="1.5" />
    <text x="56" y="142" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">D5 ~</text>
    <text x="56" y="157" textAnchor="middle" fill="#94a3b8" fontSize="8">driver input</text>
    {partPin(88, 138)}
    {wire(88, 138, 126, 138)}
    <rect x="126" y="122" width="64" height="48" rx="8" fill="#475569" />
    <text x="158" y="142" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">DRIVER</text>
    <text x="158" y="158" textAnchor="middle" fill="#cbd5e1" fontSize="8">H-bridge</text>
    {partPin(126, 138)}
    {partPin(190, 138)}
    {wire(190, 138, 228, 138)}
    <rect x="228" y="128" width="48" height="28" rx="5" fill="#e5352b" />
    <text x="252" y="146" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">9 V</text>
    {partPin(228, 138)}
    {wire(190, 154, 228, 154)}
    <rect x="228" y="144" width="48" height="28" rx="5" fill="#26292e" />
    <text x="252" y="162" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">GND</text>
    {partPin(228, 154)}
    {wire(228, 154, 228, 138)}
    {dot(228, 154)}
    {dot(228, 138)}
    {wire(190, 154, 270, 154)}
    {wire(270, 154, 270, 60)}
    {dot(270, 154)}
    {dot(270, 60)}
    <rect x="270" y="46" width="48" height="28" rx="5" fill="#e5352b" />
    <text x="294" y="64" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">12 V</text>
    {partPin(270, 60)}
    {wire(270, 138, 308, 138)}
    <rect x="308" y="122" width="64" height="48" rx="8" fill="#aab1b9" stroke="#59616b" strokeWidth="1.5" />
    <text x="340" y="142" textAnchor="middle" fill="#22252a" fontSize="16" fontWeight="800">M</text>
    <text x="340" y="162" textAnchor="middle" fill="#59616b" fontSize="8">DC motor</text>
    {partPin(308, 138)}
    {partPin(372, 138)}
    {wire(372, 138, 410, 138)}
    {wire(410, 138, 410, 154)}
    {dot(410, 154)}
    <rect x="394" y="144" width="48" height="28" rx="5" fill="#26292e" />
    <text x="418" y="162" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">GND</text>
    {partPin(410, 154)}
    {label(260, 196, "Motors need a driver and their own supply — never connect a motor directly to a pin", 9, "middle", "#e5352b")}
  </svg>
);
export const RgbCircuit: FC<DiagramProps> = () => (
  <svg viewBox="0 0 520 220" role="img" aria-label="Common-cathode RGB LED with one resistor per colour channel" className="w-full h-auto">
    <rect x="24" y="46" width="48" height="28" rx="5" fill="#e5352b" />
    <text x="48" y="64" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">5 V</text>
    {partPin(72, 60)}
    {wire(72, 60, 110, 60)}
    <rect x="110" y="42" width="60" height="24" rx="4" fill="#e3c9a0" stroke="#8a6d3b" strokeWidth="1.5" />
    <text x="140" y="60" textAnchor="middle" fill="#422006" fontSize="10" fontWeight="800">220 Ω</text>
    {partPin(110, 52)}
    {partPin(170, 52)}
    <line x1={170} y1={52} x2={214} y2={52} stroke="#e5352b" strokeWidth="3.5" strokeLinecap="round" />
    <rect x="110" y="62" width="60" height="24" rx="4" fill="#e3c9a0" stroke="#8a6d3b" strokeWidth="1.5" />
    <text x="140" y="80" textAnchor="middle" fill="#422006" fontSize="10" fontWeight="800">220 Ω</text>
    {partPin(110, 72)}
    {partPin(170, 72)}
    <line x1={170} y1={72} x2={214} y2={72} stroke="#27b34a" strokeWidth="3.5" strokeLinecap="round" />
    <rect x="110" y="82" width="60" height="24" rx="4" fill="#e3c9a0" stroke="#8a6d3b" strokeWidth="1.5" />
    <text x="140" y="100" textAnchor="middle" fill="#422006" fontSize="10" fontWeight="800">220 Ω</text>
    {partPin(110, 92)}
    {partPin(170, 92)}
    <line x1={170} y1={92} x2={214} y2={92} stroke="#2f7df0" strokeWidth="3.5" strokeLinecap="round" />
    <rect x="24" y="62" width="56" height="24" rx="4" fill="#1c1c1e" stroke="#ffffff" strokeWidth="1.5" />
    <text x="52" y="76" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="800">D3 ~</text>
    <rect x="24" y="82" width="56" height="24" rx="4" fill="#1c1c1e" stroke="#ffffff" strokeWidth="1.5" />
    <text x="52" y="96" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="800">D5 ~</text>
    <rect x="24" y="102" width="56" height="24" rx="4" fill="#1c1c1e" stroke="#ffffff" strokeWidth="1.5" />
    <text x="52" y="116" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="800">D6 ~</text>
    {partPin(80, 72)}
    {partPin(80, 92)}
    {partPin(80, 112)}
    <circle cx="214" cy="72" r={20} fill="#e8e8e8" stroke="#333333" strokeWidth="1.5" />
    <text x="214" y="72" textAnchor="middle" fill="#26292e" fontSize="10" fontWeight="800">RGB</text>
    <text x="214" y="96" textAnchor="middle" fill="#6b7280" fontSize="8">common cathode</text>
    {partPin(214, 92)}
    {wire(214, 102, 252, 102)}
    {wire(252, 102, 252, 150)}
    {wire(252, 150, 492, 150)}
    {dot(252, 102)}
    {dot(252, 150)}
    <rect x="476" y="136" width="48" height="28" rx="5" fill="#26292e" />
    <text x="500" y="154" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">GND</text>
    {partPin(492, 150)}
    {label(260, 196, "One resistor per colour channel — a single shared resistor cannot limit each colour", 9, "middle", "#26292e")}
  </svg>
);
export const SevenSegmentCircuit: FC<DiagramProps> = () => (
  <svg viewBox="0 0 520 260" role="img" aria-label="Seven-segment display driven by a 74HC595 shift register" className="w-full h-auto">
    <rect x="24" y="46" width="56" height="34" rx="6" fill="#1c1c1e" stroke="#ffffff" strokeWidth="1.5" />
    <text x="52" y="64" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="800">D8</text>
    <text x="52" y="79" textAnchor="middle" fill="#94a3b8" fontSize="7">data</text>
    {partPin(80, 60)}
    {wire(80, 60, 116, 60)}
    <rect x="116" y="44" width="72" height="48" rx="6" fill="#475569" />
    <text x="152" y="64" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="800">74HC595</text>
    <text x="152" y="80" textAnchor="middle" fill="#cbd5e1" fontSize="7">shift register</text>
    {partPin(116, 60)}
    {partPin(188, 60)}
    {wire(188, 60, 226, 60)}
    <rect x="226" y="80" width="80" height="56" rx="6" fill="#e3c9a0" stroke="#8a6d3b" strokeWidth="1.5" />
    <text x="266" y="100" textAnchor="middle" fill="#422006" fontSize="10" fontWeight="800">7-segment</text>
    <text x="266" y="116" textAnchor="middle" fill="#6b5b3e" fontSize="7">common cathode</text>
    {partPin(226, 108)}
    {partPin(226, 128)}
    <rect x="240" y="78" width="14" height="6" rx="2" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1" />
    <rect x="276" y="94" width="6" height="14" rx="2" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1" />
    <rect x="276" y="118" width="6" height="14" rx="2" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1" />
    <rect x="240" y="130" width="14" height="6" rx="2" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1" />
    <rect x="234" y="118" width="6" height="14" rx="2" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1" />
    <rect x="234" y="94" width="6" height="14" rx="2" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1" />
    <rect x="240" y="102" width="14" height="6" rx="2" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1" />
    {wire(266, 146, 310, 146)}
    {wire(310, 146, 310, 184)}
    {wire(310, 184, 450, 184)}
    {dot(310, 146)}
    {dot(310, 184)}
    <rect x="434" y="170" width="48" height="28" rx="5" fill="#26292e" />
    <text x="458" y="188" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">GND</text>
    {partPin(450, 184)}
    {label(260, 240, "Shift register expands a few Uno pins into many segment outputs; add a resistor per segment", 9, "middle", "#26292e")}
  </svg>
);
export const LcdCircuit: FC<DiagramProps> = () => (
  <svg viewBox="0 0 520 220" role="img" aria-label="I2C LCD display sharing SDA and SCL with power and ground" className="w-full h-auto">
    <rect x="24" y="124" width="56" height="34" rx="6" fill="#1c1c1e" stroke="#ffffff" strokeWidth="1.5" />
    <text x="52" y="142" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="800">A5</text>
    <text x="52" y="157" textAnchor="middle" fill="#94a3b8" fontSize="7">SCL</text>
    {partPin(80, 138)}
    {wire(80, 138, 116, 138)}
    <rect x="24" y="84" width="56" height="34" rx="6" fill="#1c1c1e" stroke="#ffffff" strokeWidth="1.5" />
    <text x="52" y="102" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="800">A4</text>
    <text x="52" y="117" textAnchor="middle" fill="#94a3b8" fontSize="7">SDA</text>
    {partPin(80, 98)}
    {wire(80, 98, 116, 98)}
    <rect x="116" y="80" width="100" height="70" rx="8" fill="#1c1c1e" stroke="#ffffff" strokeWidth="1.5" />
    <text x="166" y="96" textAnchor="middle" fill="#0f0" fontSize="10" fontWeight="800">Circuit Class</text>
    <text x="166" y="116" textAnchor="middle" fill="#0f0" fontSize="9">I2C LCD · 16×2</text>
    {partPin(116, 96)}
    {partPin(116, 116)}
    {partPin(116, 136)}
    {wire(116, 136, 154, 136)}
    <rect x="154" y="126" width="48" height="28" rx="5" fill="#26292e" />
    <text x="178" y="144" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">GND</text>
    {partPin(154, 136)}
    {wire(116, 156, 220, 156)}
    {wire(220, 156, 220, 50)}
    {dot(220, 156)}
    {dot(220, 50)}
    <rect x="220" y="36" width="48" height="28" rx="5" fill="#e5352b" />
    <text x="244" y="54" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">5 V</text>
    {partPin(220, 50)}
    {label(260, 196, "I2C shares SDA/SCL; every device on the bus needs its own address", 9, "middle", "#26292e")}
  </svg>
);
export const UltrasonicCircuit: FC<DiagramProps> = () => (
  <svg viewBox="0 0 520 220" role="img" aria-label="HC-SR04 ultrasonic sensor trigger to D10 echo to D11 with 5V and GND" className="w-full h-auto">
    <rect x="24" y="46" width="48" height="28" rx="5" fill="#e5352b" />
    <text x="48" y="64" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">5 V</text>
    {partPin(72, 60)}
    {wire(72, 60, 110, 60)}
    <rect x="110" y="50" width="44" height="40" rx="8" fill="#24578b" stroke="#8bd9ff" strokeWidth="2" />
    <text x="132" y="74" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="800">HC-SR04</text>
    <text x="132" y="88" textAnchor="middle" fill="#c7d8ea" fontSize="7">trig echo</text>
    {partPin(110, 66)}
    {partPin(110, 82)}
    {partPin(154, 66)}
    {partPin(154, 82)}
    {wire(154, 66, 192, 66)}
    {wire(192, 66, 192, 146)}
    {wire(192, 146, 290, 146)}
    {dot(192, 66)}
    {dot(192, 146)}
    <rect x="24" y="162" width="56" height="34" rx="6" fill="#1c1c1e" stroke="#ffffff" strokeWidth="1.5" />
    <text x="52" y="180" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="800">D10</text>
    <text x="52" y="195" textAnchor="middle" fill="#94a3b8" fontSize="7">trigger</text>
    {partPin(80, 176)}
    {wire(80, 176, 272, 176)}
    {wire(272, 176, 272, 146)}
    {dot(272, 146)}
    <rect x="274" y="132" width="48" height="28" rx="5" fill="#26292e" />
    <text x="298" y="150" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">GND</text>
    {partPin(290, 146)}
    {wire(154, 82, 192, 82)}
    {wire(192, 82, 192, 106)}
    {wire(192, 106, 250, 106)}
    {dot(192, 106)}
    <rect x="24" y="106" width="56" height="34" rx="6" fill="#1c1c1e" stroke="#ffffff" strokeWidth="1.5" />
    <text x="52" y="124" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="800">D11</text>
    <text x="52" y="139" textAnchor="middle" fill="#94a3b8" fontSize="7">echo</text>
    {partPin(80, 120)}
    {wire(80, 120, 232, 120)}
    {wire(232, 120, 232, 106)}
    {dot(232, 106)}
    {label(260, 196, "Trig sends a pulse, echo returns it — time of flight estimates distance", 9, "middle", "#26292e")}
  </svg>
);
export const TrafficLightCircuit: FC<DiagramProps> = () => (
  <svg viewBox="0 0 520 260" role="img" aria-label="Three LEDs with individual resistors as a traffic-light sequence" className="w-full h-auto">
    <rect x="24" y="174" width="56" height="34" rx="6" fill="#1c1c1e" stroke="#ffffff" strokeWidth="1.5" />
    <text x="52" y="192" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="800">D13</text>
    {partPin(80, 188)}
    {wire(80, 188, 116, 188)}
    <rect x="24" y="134" width="56" height="34" rx="6" fill="#1c1c1e" stroke="#ffffff" strokeWidth="1.5" />
    <text x="52" y="152" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="800">D12</text>
    {partPin(80, 148)}
    {wire(80, 148, 116, 148)}
    <rect x="24" y="94" width="56" height="34" rx="6" fill="#1c1c1e" stroke="#ffffff" strokeWidth="1.5" />
    <text x="52" y="112" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="800">D11</text>
    {partPin(80, 108)}
    {wire(80, 108, 116, 108)}
    <rect x="116" y="98" width="60" height="24" rx="4" fill="#e3c9a0" stroke="#8a6d3b" strokeWidth="1.5" />
    <text x="146" y="116" textAnchor="middle" fill="#422006" fontSize="10" fontWeight="800">220 Ω</text>
    {partPin(116, 108)}
    {partPin(176, 108)}
    <line x1={176} y1={108} x2={216} y2={108} stroke="#e5352b" strokeWidth="3.5" strokeLinecap="round" />
    <path d="m216 100 l14 8 -14 8Z" fill="#e5352b" />
    <text x="232" y="108" textAnchor="middle" fill="#26292e" fontSize="9" fontWeight="700">red</text>
    {wire(80, 120, 176, 108)}
    <rect x="116" y="138" width="60" height="24" rx="4" fill="#e3c9a0" stroke="#8a6d3b" strokeWidth="1.5" />
    <text x="146" y="156" textAnchor="middle" fill="#422006" fontSize="10" fontWeight="800">220 Ω</text>
    {partPin(116, 148)}
    {partPin(176, 148)}
    <line x1={176} y1={148} x2={216} y2={148} stroke="#f2c21b" strokeWidth="3.5" strokeLinecap="round" />
    <path d="m216 140 l14 8 -14 8Z" fill="#f2c21b" />
    <text x="232" y="148" textAnchor="middle" fill="#26292e" fontSize="9" fontWeight="700">amber</text>
    {wire(80, 160, 176, 148)}
    <rect x="116" y="178" width="60" height="24" rx="4" fill="#e3c9a0" stroke="#8a6d3b" strokeWidth="1.5" />
    <text x="146" y="196" textAnchor="middle" fill="#422006" fontSize="10" fontWeight="800">220 Ω</text>
    {partPin(116, 188)}
    {partPin(176, 188)}
    <line x1={176} y1={188} x2={216} y2={188} stroke="#27b34a" strokeWidth="3.5" strokeLinecap="round" />
    <path d="m216 180 l14 8 -14 8Z" fill="#27b34a" />
    <text x="232" y="188" textAnchor="middle" fill="#26292e" fontSize="9" fontWeight="700">green</text>
    {wire(80, 200, 176, 188)}
    {wire(216, 108, 216, 214)}
    {wire(216, 214, 450, 214)}
    {dot(216, 214)}
    <rect x="434" y="200" width="48" height="28" rx="5" fill="#26292e" />
    <text x="458" y="218" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">GND</text>
    {partPin(450, 214)}
    {label(260, 244, "Each LED needs its own output pin and series resistor; never wire two LEDs to one pin", 9, "middle", "#26292e")}
  </svg>
);
export const BreadboardBasics: FC<DiagramProps> = () => (
  <svg viewBox="0 0 520 360" role="img" aria-label="Breadboard: rows A-E and F-J connect in groups of five, centre gap separates sides" className="w-full h-auto">
    <rect x="24" y="34" width="472" height="172" rx="10" fill="#ffffff" stroke="#c5c8c3" strokeWidth="2" />
    <rect x="30" y="40" width="460" height="160" fill="none" stroke="#f8f8f5" strokeWidth="2" />
    <text x="40" y="62" fill="#d5453e" fontSize="11" fontWeight="800">+</text>
    <text x="40" y="86" fill="#3475bc" fontSize="11" fontWeight="800">−</text>
    <line x1="54" y1="56" x2="490" y2="56" stroke="#df4a40" strokeWidth="2" />
    <line x1="54" y1="80" x2="490" y2="80" stroke="#4b83bd" strokeWidth="2" />
    <text x="52" y="120" fill="#737a76" fontSize="10" fontWeight="700" textAnchor="middle">A</text>
    <text x="52" y="140" fill="#737a76" fontSize="10" fontWeight="700" textAnchor="middle">B</text>
    <text x="52" y="160" fill="#737a76" fontSize="10" fontWeight="700" textAnchor="middle">C</text>
    <text x="52" y="180" fill="#737a76" fontSize="10" fontWeight="700" textAnchor="middle">D</text>
    <text x="52" y="200" fill="#737a76" fontSize="10" fontWeight="700" textAnchor="middle">E</text>
    <text x="52" y="238" fill="#737a76" fontSize="10" fontWeight="700" textAnchor="middle">F</text>
    <text x="52" y="258" fill="#737a76" fontSize="10" fontWeight="700" textAnchor="middle">G</text>
    <text x="52" y="278" fill="#737a76" fontSize="10" fontWeight="700" textAnchor="middle">H</text>
    <text x="52" y="298" fill="#737a76" fontSize="10" fontWeight="700" textAnchor="middle">I</text>
    <text x="52" y="318" fill="#737a76" fontSize="10" fontWeight="700" textAnchor="middle">J</text>
    <rect x="248" y="132" width="24" height="146" fill="#d5d8d4" />
    <line x1="78" y1="126" x2="242" y2="126" stroke="#d5d8d4" strokeWidth="2" />
    <line x1="78" y1="146" x2="242" y2="146" stroke="#d5d8d4" strokeWidth="2" />
    <line x1="78" y1="166" x2="242" y2="166" stroke="#d5d8d4" strokeWidth="2" />
    <line x1="78" y1="186" x2="242" y2="186" stroke="#d5d8d4" strokeWidth="2" />
    <line x1="78" y1="206" x2="242" y2="206" stroke="#d5d8d4" strokeWidth="2" />
    <line x1="278" y1="226" x2="442" y2="226" stroke="#d5d8d4" strokeWidth="2" />
    <line x1="278" y1="246" x2="442" y2="246" stroke="#d5d8d4" strokeWidth="2" />
    <line x1="278" y1="266" x2="442" y2="266" stroke="#d5d8d4" strokeWidth="2" />
    <line x1="278" y1="286" x2="442" y2="286" stroke="#d5d8d4" strokeWidth="2" />
    <line x1="278" y1="306" x2="442" y2="306" stroke="#d5d8d4" strokeWidth="2" />
    <rect x="250" y="208" width="20" height="12" rx="3" fill="#d5d8d4" />
    <circle cx="78" cy="126" r={3} fill="#4b5352" />
    <circle cx="78" cy="146" r={3} fill="#4b5352" />
    <circle cx="78" cy="166" r={3} fill="#4b5352" />
    <circle cx="78" cy="186" r={3} fill="#4b5352" />
    <circle cx="78" cy="206" r={3} fill="#4b5352" />
    <circle cx="116" cy="126" r={3} fill="#4b5352" />
    <circle cx="116" cy="146" r={3} fill="#4b5352" />
    <circle cx="116" cy="166" r={3} fill="#4b5352" />
    <circle cx="116" cy="186" r={3} fill="#4b5352" />
    <circle cx="116" cy="206" r={3} fill="#4b5352" />
    <circle cx="154" cy="126" r={3} fill="#4b5352" />
    <circle cx="154" cy="146" r={3} fill="#4b5352" />
    <circle cx="154" cy="166" r={3} fill="#4b5352" />
    <circle cx="154" cy="186" r={3} fill="#4b5352" />
    <circle cx="154" cy="206" r={3} fill="#4b5352" />
    <circle cx="192" cy="126" r={3} fill="#4b5352" />
    <circle cx="192" cy="146" r={3} fill="#4b5352" />
    <circle cx="192" cy="166" r={3} fill="#4b5352" />
    <circle cx="192" cy="186" r={3} fill="#4b5352" />
    <circle cx="192" cy="206" r={3} fill="#4b5352" />
    <circle cx="230" cy="126" r={3} fill="#4b5352" />
    <circle cx="230" cy="146" r={3} fill="#4b5352" />
    <circle cx="230" cy="166" r={3} fill="#4b5352" />
    <circle cx="230" cy="186" r={3} fill="#4b5352" />
    <circle cx="230" cy="206" r={3} fill="#4b5352" />
    <circle cx="278" cy="226" r={3} fill="#4b5352" />
    <circle cx="278" cy="246" r={3} fill="#4b5352" />
    <circle cx="278" cy="266" r={3} fill="#4b5352" />
    <circle cx="278" cy="286" r={3} fill="#4b5352" />
    <circle cx="278" cy="306" r={3} fill="#4b5352" />
    <circle cx="316" cy="226" r={3} fill="#4b5352" />
    <circle cx="316" cy="246" r={3} fill="#4b5352" />
    <circle cx="316" cy="266" r={3} fill="#4b5352" />
    <circle cx="316" cy="286" r={3} fill="#4b5352" />
    <circle cx="316" cy="306" r={3} fill="#4b5352" />
    <circle cx="354" cy="226" r={3} fill="#4b5352" />
    <circle cx="354" cy="246" r={3} fill="#4b5352" />
    <circle cx="354" cy="266" r={3} fill="#4b5352" />
    <circle cx="354" cy="286" r={3} fill="#4b5352" />
    <circle cx="354" cy="306" r={3} fill="#4b5352" />
    <circle cx="392" cy="226" r={3} fill="#4b5352" />
    <circle cx="392" cy="246" r={3} fill="#4b5352" />
    <circle cx="392" cy="266" r={3} fill="#4b5352" />
    <circle cx="392" cy="286" r={3} fill="#4b5352" />
    <circle cx="392" cy="306" r={3} fill="#4b5352" />
    <circle cx="430" cy="226" r={3} fill="#4b5352" />
    <circle cx="430" cy="246" r={3} fill="#4b5352" />
    <circle cx="430" cy="266" r={3} fill="#4b5352" />
    <circle cx="430" cy="286" r={3} fill="#4b5352" />
    <circle cx="430" cy="306" r={3} fill="#4b5352" />
    <text x="260" y="346" fill="#737a76" fontSize="10" textAnchor="middle">centre gap separates left and right</text>
    <text x="260" y="362" fill="#e5352b" fontSize="10" fontWeight="700" textAnchor="middle">red / blue rails = power and ground</text>
  </svg>
);
export const MountLed: FC<DiagramProps> = () => (
  <svg viewBox="0 0 520 300" role="img" aria-label="Step by step: mount an LED and resistor on a breadboard" className="w-full h-auto">
    <rect x="24" y="30" width="472" height="220" rx="10" fill="#ffffff" stroke="#c5c8c3" strokeWidth="2" />
    <text x="40" y="52" fill="#d5453e" fontSize="11" fontWeight="800">+</text>
    <text x="40" y="76" fill="#3475bc" fontSize="11" fontWeight="800">−</text>
    <line x1="54" y1="46" x2="496" y2="46" stroke="#df4a40" strokeWidth="2" />
    <line x1="54" y1="70" x2="496" y2="70" stroke="#4b83bd" strokeWidth="2" />
    <rect x="250" y="100" width="20" height="140" fill="#d5d8d4" />
    <line x1="112" y1="160" x2="150" y2="160" stroke="#8a6d3b" strokeWidth="5" strokeLinecap="round" />
    <line x1="370" y1="160" x2="408" y2="160" stroke="#8a6d3b" strokeWidth="5" strokeLinecap="round" />
    <rect x="122" y="152" width="24" height="16" rx="3" fill="#e3c9a0" stroke="#8a6d3b" strokeWidth="1.5" />
    <text x="134" y="165" textAnchor="middle" fill="#422006" fontSize="8" fontWeight="700">220 Ω</text>
    <path d="m156 148 8 6 -8 6Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="2" />
    <path d="m156 172 8 -6 -8 -6Z" fill="#94a3b8" stroke="#7f1d1d" strokeWidth="2" />
    <text x="164" y="158" textAnchor="start" fill="#26292e" fontSize="9" fontWeight="700">+ long leg</text>
    <text x="164" y="178" textAnchor="start" fill="#26292e" fontSize="9" fontWeight="700">− short leg</text>
    {wire(150, 160, 186, 160)}
    {dot(186, 160)}
    {wire(408, 160, 444, 160)}
    {dot(444, 160)}
    {wire(186, 160, 186, 46)}
    {wire(444, 160, 444, 70)}
    {dot(186, 46)}
    {dot(444, 70)}
    <text x="260" y="284" fill="#26292e" fontSize="10" fontWeight="700" textAnchor="middle">
      long leg (+) to pin 13 via resistor, short leg (−) to GND rail
    </text>
  </svg>
);

export const MountButton: FC<DiagramProps> = () => (
  <svg viewBox="0 0 520 300" role="img" aria-label="Step by step: mount a push button across the breadboard centre gap" className="w-full h-auto">
    <rect x="24" y="30" width="472" height="220" rx="10" fill="#ffffff" stroke="#c5c8c3" strokeWidth="2" />
    <text x="40" y="52" fill="#d5453e" fontSize="11" fontWeight="800">+</text>
    <text x="40" y="76" fill="#3475bc" fontSize="11" fontWeight="800">−</text>
    <line x1="54" y1="46" x2="496" y2="46" stroke="#df4a40" strokeWidth="2" />
    <line x1="54" y1="70" x2="496" y2="70" stroke="#4b83bd" strokeWidth="2" />
    <rect x="250" y="100" width="20" height="140" fill="#d5d8d4" />
    <rect x="142" y="148" width="24" height="24" rx="4" fill="#4a4f57" stroke="#22252a" strokeWidth="1.5" />
    <rect x="354" y="148" width="24" height="24" rx="4" fill="#4a4f57" stroke="#22252a" strokeWidth="1.5" />
    <circle cx="154" cy="160" r={8} fill="#e5352b" stroke="#22252a" strokeWidth="1.5" />
    <text x="154" y="164" textAnchor="middle" fill="#ffffff" fontSize="8" fontWeight="700">press</text>
    {wire(142, 160, 178, 160)}
    {dot(178, 160)}
    {wire(178, 160, 178, 46)}
    {dot(178, 46)}
    {wire(354, 160, 390, 160)}
    {dot(390, 160)}
    {wire(390, 160, 390, 100)}
    {wire(390, 100, 426, 100)}
    {wire(426, 100, 426, 176)}
    {dot(426, 176)}
    {dot(426, 176)}
    <text x="260" y="284" fill="#26292e" fontSize="10" fontWeight="700" textAnchor="middle">
      button legs across the centre gap: one side to 5V, other side to D2
    </text>
  </svg>
);
export const DIAGRAMS: Record<string, FC<DiagramProps>> = {
  "led-circuit": LedCircuit,
  "button-circuit": ButtonCircuit,
  "pot-circuit": PotCircuit,
  "ldr-circuit": LdrCircuit,
  "lm35-circuit": Lm35Circuit,
  "servo-circuit": ServoCircuit,
  "relay-circuit": RelayCircuit,
  "motor-circuit": MotorCircuit,
  "rgb-circuit": RgbCircuit,
  "seven-segment-circuit": SevenSegmentCircuit,
  "lcd-circuit": LcdCircuit,
  "ultrasonic-circuit": UltrasonicCircuit,
  "traffic-light-circuit": TrafficLightCircuit,
  "breadboard-basics": BreadboardBasics,
  "mount-led": MountLed,
  "mount-button": MountButton,
};

export const MOUNT_DIAGRAMS: Record<string, string> = {
  led: "mount-led",
  button: "mount-button",
};