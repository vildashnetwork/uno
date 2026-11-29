// Board profiles: the single source of pin rules for the simulator, pinout pages and lessons.
export type BoardId = "uno" | "nano" | "mega" | "esp32";

export interface BoardPin {
  id: string;
  label: string;
  kind: "io" | "power" | "gnd";
  num: number;
  volts: number;
  pwm: boolean;
  analog: boolean;
  analogOnly: boolean;
  inputOnly: boolean;
  reserved: boolean;
  strapping: boolean;
  note: string;
}

export interface BoardProfile {
  id: BoardId;
  name: string;
  mcu: string;
  logicVolts: number;
  adcBits: number;
  adcMax: number;
  intBits: 16 | 32;
  ledBuiltin: number;
  interruptPins: number[];
  pins: BoardPin[];
  facts: Record<string, string>;
  review: string[];
}

function io(num: number, label: string, o: Partial<BoardPin> = {}): BoardPin {
  return {
    id: label,
    label,
    kind: "io",
    num,
    volts: 0,
    pwm: false,
    analog: false,
    analogOnly: false,
    inputOnly: false,
    reserved: false,
    strapping: false,
    note: "",
    ...o,
  };
}
function pw(id: string, label: string, volts: number, note: string): BoardPin {
  return { ...io(-1, label), id, kind: volts === 0 && id.startsWith("GND") ? "gnd" : "power", volts, note };
}

function avrPins(
  digital: number,
  analog: number,
  pwm: number[],
  notes: Record<number, string>,
  analogOnly: number[],
): BoardPin[] {
  const pins: BoardPin[] = [];
  for (let d = 0; d < digital; d++) {
    pins.push(io(d, String(d), { pwm: pwm.includes(d), note: notes[d] ?? "" }));
  }
  for (let a = 0; a < analog; a++) {
    const only = analogOnly.includes(a);
    pins.push(
      io(digital + a, `A${a}`, {
        analog: true,
        analogOnly: only,
        note: only ? "Analog input only. It cannot be a digital pin." : (notes[digital + a] ?? "Analog input. Can also be a digital pin."),
      }),
    );
  }
  pins.push(pw("5V", "5V", 5, "5 volt power out."));
  pins.push(pw("3V3", "3.3V", 3.3, "3.3 volt power out."));
  pins.push(pw("GND", "GND", 0, "Ground. The return path for current."));
  pins.push(pw("GND2", "GND", 0, "Ground. The return path for current."));
  pins.push(pw("VIN", "VIN", 0, "Power in (7 to 12 V). Not simulated as a power source."));
  return pins;
}

const unoNotes: Record<number, string> = {
  0: "RX: serial receive. Avoid when using Serial.",
  1: "TX: serial transmit. Avoid when using Serial.",
  2: "External interrupt 0.",
  3: "PWM. External interrupt 1.",
  5: "PWM.",
  6: "PWM.",
  9: "PWM.",
  10: "PWM. SPI SS.",
  11: "PWM. SPI MOSI.",
  12: "SPI MISO.",
  13: "SPI SCK. Built-in LED.",
  18: "Analog input. Also I2C SDA.",
  19: "Analog input. Also I2C SCL.",
};

const megaNotes: Record<number, string> = {
  0: "RX0: serial receive.",
  1: "TX0: serial transmit.",
  13: "PWM. Built-in LED.",
  14: "TX3 (Serial3).",
  15: "RX3 (Serial3).",
  16: "TX2 (Serial2).",
  17: "RX2 (Serial2).",
  18: "TX1 (Serial1). External interrupt.",
  19: "RX1 (Serial1). External interrupt.",
  20: "I2C SDA. External interrupt.",
  21: "I2C SCL. External interrupt.",
  50: "SPI MISO.",
  51: "SPI MOSI.",
  52: "SPI SCK.",
  53: "SPI SS.",
};
for (const p of [2, 3]) megaNotes[p] = "PWM. External interrupt.";
for (const p of [4, 5, 6, 7, 8, 9, 10, 11, 12, 44, 45, 46]) megaNotes[p] = "PWM.";

const espAdc1 = [32, 33, 34, 35, 36, 39];
const espAdc2 = [0, 2, 4, 12, 13, 14, 15, 25, 26, 27];
const espStrap = [0, 2, 5, 12, 15];
const espNotes: Record<number, string> = {
  1: "TX0: serial transmit (USB). Avoid.",
  3: "RX0: serial receive (USB). Avoid.",
  5: "SPI SS.",
  18: "SPI SCK.",
  19: "SPI MISO.",
  21: "I2C SDA.",
  22: "I2C SCL.",
  23: "SPI MOSI.",
  25: "DAC1.",
  26: "DAC2.",
};
function espPins(): BoardPin[] {
  const nums = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 23, 25, 26, 27, 32, 33, 34, 35, 36, 39];
  const pins: BoardPin[] = nums.map((n) => {
    const reserved = n >= 6 && n <= 11;
    const inputOnly = n >= 34;
    const strapping = espStrap.includes(n);
    const analog = espAdc1.includes(n) || espAdc2.includes(n);
    const parts: string[] = [];
    if (reserved) parts.push("Reserved for the flash memory chip. Do not use.");
    if (inputOnly) parts.push("Input only. It cannot be an output.");
    if (strapping) parts.push("Boot (strapping) pin. The wrong level at power-on can stop the board from starting.");
    if (espAdc1.includes(n)) parts.push("Analog input (ADC1).");
    if (espAdc2.includes(n)) parts.push("Analog input (ADC2). ADC2 does not work while WiFi is on.");
    const extra = espNotes[n];
    if (extra) parts.push(extra);
    return io(n, String(n), {
      pwm: !reserved && !inputOnly,
      analog,
      inputOnly,
      reserved,
      strapping,
      note: parts.join(" "),
    });
  });
  pins.push(pw("3V3", "3.3V", 3.3, "3.3 volt power out. ESP32 pins work at 3.3 V."));
  pins.push(pw("5V", "5V", 5, "5 volt from USB (VIN). Never connect it to a GPIO pin."));
  pins.push(pw("GND", "GND", 0, "Ground. The return path for current."));
  pins.push(pw("GND2", "GND", 0, "Ground. The return path for current."));
  return pins;
}

export const BOARDS: Record<BoardId, BoardProfile> = {
  uno: {
    id: "uno",
    name: "Arduino Uno R3",
    mcu: "ATmega328P",
    logicVolts: 5,
    adcBits: 10,
    adcMax: 1023,
    intBits: 16,
    ledBuiltin: 13,
    interruptPins: [2, 3],
    pins: avrPins(14, 6, [3, 5, 6, 9, 10, 11], unoNotes, []),
    facts: {
      Microcontroller: "ATmega328P",
      "Logic voltage": "5 V",
      Clock: "16 MHz",
      "Digital pins": "14 (0 to 13)",
      "PWM pins": "6 (3, 5, 6, 9, 10, 11)",
      "Analog inputs": "6 (A0 to A5)",
      ADC: "10-bit (0 to 1023)",
      "Flash (program memory)": "32 KB",
      SRAM: "2 KB",
      EEPROM: "1 KB",
      "Serial ports": "1",
      "WiFi / Bluetooth": "No",
    },
    review: [],
  },
  nano: {
    id: "nano",
    name: "Arduino Nano",
    mcu: "ATmega328P",
    logicVolts: 5,
    adcBits: 10,
    adcMax: 1023,
    intBits: 16,
    ledBuiltin: 13,
    interruptPins: [2, 3],
    pins: avrPins(14, 8, [3, 5, 6, 9, 10, 11], unoNotes, [6, 7]),
    facts: {
      Microcontroller: "ATmega328P",
      "Logic voltage": "5 V",
      Clock: "16 MHz",
      "Digital pins": "14 (0 to 13)",
      "PWM pins": "6 (3, 5, 6, 9, 10, 11)",
      "Analog inputs": "8 (A0 to A7). A6 and A7 are analog only.",
      ADC: "10-bit (0 to 1023)",
      "Flash (program memory)": "32 KB",
      SRAM: "2 KB",
      EEPROM: "1 KB",
      "Serial ports": "1",
      "WiFi / Bluetooth": "No",
    },
    review: [],
  },
  mega: {
    id: "mega",
    name: "Arduino Mega 2560",
    mcu: "ATmega2560",
    logicVolts: 5,
    adcBits: 10,
    adcMax: 1023,
    intBits: 16,
    ledBuiltin: 13,
    interruptPins: [2, 3, 18, 19, 20, 21],
    pins: avrPins(54, 16, [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 44, 45, 46], megaNotes, []),
    facts: {
      Microcontroller: "ATmega2560",
      "Logic voltage": "5 V",
      Clock: "16 MHz",
      "Digital pins": "54 (0 to 53)",
      "PWM pins": "15 (2 to 13, 44, 45, 46)",
      "Analog inputs": "16 (A0 to A15)",
      ADC: "10-bit (0 to 1023)",
      "Flash (program memory)": "256 KB",
      SRAM: "8 KB",
      EEPROM: "4 KB",
      "Serial ports": "4",
      "WiFi / Bluetooth": "No",
    },
    review: [],
  },
  esp32: {
    id: "esp32",
    name: "ESP32 DevKit",
    mcu: "ESP32 (ESP32-WROOM-32 module)",
    logicVolts: 3.3,
    adcBits: 12,
    adcMax: 4095,
    intBits: 32,
    ledBuiltin: 2,
    interruptPins: [0, 2, 4, 5, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 23, 25, 26, 27, 32, 33, 34, 35, 36, 39],
    pins: espPins(),
    facts: {
      Microcontroller: "ESP32 (dual core)",
      "Logic voltage": "3.3 V",
      Clock: "up to 240 MHz",
      "Digital pins": "About 25 usable GPIO pins (depends on the board)",
      "PWM pins": "Most output pins",
      "Analog inputs": "Up to 16 (ADC1 and ADC2)",
      ADC: "12-bit (0 to 4095)",
      "Flash (program memory)": "4 MB on most DevKit boards",
      SRAM: "520 KB",
      EEPROM: "None. A part of flash is used instead.",
      "Serial ports": "3",
      "WiFi / Bluetooth": "Yes, both",
    },
    review: [
      "The built-in LED is on GPIO2 on most DevKit boards, but not on all of them.",
      "The number of pins and the flash size depend on the exact DevKit board.",
      "The ESP32 ADC is not perfectly straight (not linear) near 0 V and 3.3 V. The simulator uses an ideal ADC.",
    ],
  },
};

export const BOARD_IDS: BoardId[] = ["uno", "nano", "mega", "esp32"];

export function pinById(board: BoardProfile, id: string): BoardPin | undefined {
  return board.pins.find((p) => p.id === id);
}
export function pinByNum(board: BoardProfile, num: number): BoardPin | undefined {
  return board.pins.find((p) => p.kind === "io" && p.num === num);
}
