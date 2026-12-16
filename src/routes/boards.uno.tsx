import { createFileRoute, Link } from "@tanstack/react-router";
import { BOARDS } from "@/sim/boards";
import { ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/boards/uno")({
  head: () => ({ meta: [{ title: "Arduino Uno R3 pinout | Circuit Class" }] }),
  component: UnoPinout,
});

export function UnoPinout() {
  const board = BOARDS.uno;
  const pins = board.pins.filter(
    (pin) => pin.kind === "io" || pin.kind === "power" || pin.kind === "gnd",
  );
  return (
    <main className="mx-auto max-w-4xl px-4 py-6">
      <Link
        to="/learn"
        className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary"
      >
        <ArrowLeft className="size-4" />
        Course map
      </Link>
      <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">Arduino Uno R3 pinout</h1>
      <p className="mt-2 text-muted-foreground">
        Open a pin below to read its main job and any shared functions. Pin labels and electrical
        limits can vary between board versions, so match them to the exact board in your hands.
      </p>
      <div className="mt-5 grid gap-2 sm:grid-cols-2">
        {pins.map((pin) => (
          <PinCard key={pin.id} pin={pin} />
        ))}
      </div>
      <section className="mt-6 rounded-2xl border bg-card p-4" aria-labelledby="uno-facts">
        <h2 id="uno-facts" className="text-xl font-bold">
          Uno facts
        </h2>
        <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
          {Object.entries(board.facts).map(([key, value]) => (
            <div key={key} className="rounded-lg bg-muted px-3 py-2">
              <dt className="font-semibold">{key}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-sm">
          These are typical Arduino Uno R3 values. Check the silkscreen and official documentation
          for your exact revision before wiring.
        </p>
      </section>
      <section className="mt-4 rounded-2xl border bg-card p-4" aria-labelledby="pin-groups">
        <h2 id="pin-groups" className="text-xl font-bold">
          How to choose a pin
        </h2>
        <dl className="mt-3 space-y-3 text-sm">
          <div>
            <dt className="font-bold">Digital pins 0–13</dt>
            <dd className="text-muted-foreground">
              Read or output LOW/HIGH signals. Pins 0 and 1 are also used by USB Serial, so using
              them for parts can interfere with uploading or serial messages.
            </dd>
          </div>
          <div>
            <dt className="font-bold">Analog inputs A0–A5</dt>
            <dd className="text-muted-foreground">
              Measure a changing voltage through the ADC. On an Uno these pins can also be used as
              digital I/O when the program uses their digital pin numbers.
            </dd>
          </div>
          <div>
            <dt className="font-bold">PWM pins marked ~</dt>
            <dd className="text-muted-foreground">
              Support pulse-width modulation with analogWrite(). PWM switches digitally; it is not a
              steady analog voltage and should not be used as a power source.
            </dd>
          </div>
          <div>
            <dt className="font-bold">Shared communication functions</dt>
            <dd className="text-muted-foreground">
              SPI uses pins 10–13; I2C uses A4 (SDA) and A5 (SCL). A pin used by a communication bus
              may not be available for an unrelated part at the same time.
            </dd>
          </div>
          <div>
            <dt className="font-bold">Power and ground</dt>
            <dd className="text-muted-foreground">
              5V and 3.3V provide power within the board's limits. GND is the circuit return
              reference. VIN is a power input, not a GPIO signal; follow the exact board's
              input-voltage guidance.
            </dd>
          </div>
        </dl>
        <p className="mt-3 text-sm">
          A GPIO pin is for a control signal, not for directly powering a motor, relay coil, or
          other high-current load. Use a correctly rated driver and power supply for those parts.
        </p>
        <a
          href="https://docs.arduino.cc/hardware/uno-rev3/"
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-block font-semibold text-primary underline"
        >
          Arduino Uno Rev3 official documentation
        </a>
      </section>
    </main>
  );
}

function PinCard({ pin }: { pin: (typeof BOARDS.uno.pins)[number] }) {
  return (
    <details className="rounded-xl border bg-card">
      <summary className="min-h-12 cursor-pointer list-none px-4 py-3 font-bold">
        {pin.label}
        {pin.pwm ? " · PWM" : ""}
        {pin.analog ? " · Analog" : ""}
      </summary>
      <p className="border-t px-4 py-3 text-sm">
        {pin.note ||
          (pin.kind === "gnd"
            ? "Ground. The return path for current."
            : pin.kind === "power"
              ? `${pin.volts} volt power connection.`
              : "Digital input or output.")}
      </p>
    </details>
  );
}
