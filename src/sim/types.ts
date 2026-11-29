export interface PartState {
  on: boolean;
  level: number;
  mA: number;
  burnt: boolean;
  freq: number;
  rgb: [number, number, number];
  volts: number;
}
export interface Warning {
  code: string;
  level: "error" | "warn" | "info";
  message: string;
  partId: string;
}
export interface PinDrive {
  mode: "unset" | "input" | "pullup" | "output";
  level: number;
  pwm: number;
  tone: number;
}
export interface PinView {
  id: string;
  mode: string;
  value: string;
  volts: string;
}
export interface VarView {
  name: string;
  type: string;
  value: string;
  scope: "global" | "local";
}
export type SimStatus = "idle" | "running" | "paused" | "finished" | "error";
export interface SimState {
  status: SimStatus;
  timeMs: number;
  line: number;
  pins: PinView[];
  parts: Record<string, PartState>;
  serial: string;
  vars: VarView[];
  warnings: Warning[];
  error: { message: string; line: number } | null;
  boardLed: number;
}
export const EMPTY_STATE: SimState = {
  status: "idle",
  timeMs: 0,
  line: 0,
  pins: [],
  parts: {},
  serial: "",
  vars: [],
  warnings: [],
  error: null,
  boardLed: 0,
};
