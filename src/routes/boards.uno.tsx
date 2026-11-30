import { createFileRoute, Link } from "@tanstack/react-router";
import { BOARDS } from "@/sim/boards";
import { ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/boards/uno")({
  head: () => ({ meta: [{ title: "Arduino Uno R3 pinout | Circuit Class" }] }),
  component: UnoPinout,
});

export function UnoPinout() {
  const board = BOARDS.uno;
  const pins = board.pins.filter((pin) => pin.kind === "io" || pin.kind === "power" || pin.kind === "gnd");
  return (
    <main className="mx-auto max-w-4xl px-4 py-6">
      <Link to="/learn" className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary"><ArrowLeft className="size-4" />Course map</Link>
      <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">Arduino Uno R3 pinout</h1>
      <p className="mt-2 text-muted-foreground">Use a pin by activating its button below. All facts marked here should be checked before teacher approval.</p>
      <div className="mt-5 grid gap-2 sm:grid-cols-2">
        {pins.map((pin) => <PinCard key={pin.id} pin={pin} />)}
      </div>
      <section className="mt-6 rounded-2xl border bg-card p-4" aria-labelledby="uno-facts"><h2 id="uno-facts" class="text-xl font-bold">Uno facts</h2><dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">{Object.entries(board.facts).map(([key, value]) => <div key={key} className="rounded-lg bg-muted px-3 py-2"><dt className="font-semibold">{key}</dt><dd>{value}</dd></div>)}</dl><p className="mt-3 text-sm"><strong>TEACHER REVIEW:</strong> ATmega328P, 5 V logic, 16 MHz and these listed PWM pins need confirmation against the exact Uno R3 board page.</p></section>
    </main>
  );
}

function PinCard({ pin }: { pin: (typeof BOARDS.uno.pins)[number] }) {
  return <details className="rounded-xl border bg-card"><summary className="min-h-12 cursor-pointer list-none px-4 py-3 font-bold">{pin.label}{pin.pwm ? " · PWM" : ""}{pin.analog ? " · Analog" : ""}</summary><p className="border-t px-4 py-3 text-sm">{pin.note || (pin.kind === "gnd" ? "Ground. The return path for current." : pin.kind === "power" ? `${pin.volts} volt power connection.` : "Digital input or output.")}</p></details>;
}
