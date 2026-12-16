import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/help/simulator")({
  head: () => ({
    meta: [
      { title: "Simulator support | Circuit Class" },
      {
        name: "description",
        content: "See exactly what the Circuit Class Uno simulator supports.",
      },
    ],
  }),
  component: SimulatorHelp,
});

function SimulatorHelp() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-6">
      <Link
        to="/build"
        className="inline-flex min-h-11 items-center gap-1 font-semibold text-primary"
      >
        <ArrowLeft className="size-4" />
        Back to Free Build
      </Link>
      <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">What this simulator supports</h1>
      <p className="mt-2">
        Free Build uses an Arduino Uno teaching model. It runs a limited subset of Arduino-style
        code and a simplified circuit model in your browser. Use it to explore cause and effect, not
        to certify a real circuit or predict exact component behaviour.
      </p>
      <section className="mt-5 rounded-xl border bg-card p-4" aria-labelledby="getting-started">
        <h2 id="getting-started" className="text-lg font-bold">
          A first run, step by step
        </h2>
        <ol className="mt-2 list-decimal space-y-2 pl-5">
          <li>
            Open the Code panel to read or edit the starter sketch. The built-in LED can blink even
            though the breadboard starts empty.
          </li>
          <li>
            In Circuit, add parts and connect pins and holes. The status text explains the first and
            second point for each wire.
          </li>
          <li>
            Press Run. Watch the built-in LED and simulated parts, then inspect pin states,
            variables, Serial output, and any circuit warnings.
          </li>
          <li>
            Use Pause to freeze the run, Step to advance to the next line, or Restart program to
            begin the current code again.
          </li>
          <li>
            If a result surprises you, check the wire path and the model limits below before
            changing several things at once.
          </li>
        </ol>
      </section>
      <section className="mt-4 rounded-xl border bg-card p-4">
        <h2 className="text-lg font-bold">Board</h2>
        <p>
          The model uses a typical Uno R3 profile: ATmega328P, 5 V logic, 16 MHz, 10-bit ADC
          (0–1023), and PWM on pins 3, 5, 6, 9, 10 and 11. Board revisions and clones may differ;
          compare these values with the documentation for your exact board.
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          The pin-state panel shows the simulated mode, digital or PWM value, and estimated pin
          voltage. A disconnected analog input is shown as 0 with a warning; a real floating input
          can fluctuate unpredictably.
        </p>
        <Link to="/boards/uno" className="mt-2 inline-block font-semibold text-primary underline">
          Open the Uno pinout guide
        </Link>
      </section>
      <section className="mt-4 rounded-xl border bg-card p-4">
        <h2 className="text-lg font-bold">Parts you can add and what each model means</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Select a part to see its terminal labels and controls. For wires, colour is only a visual
          aid and does not change the electrical connection.
        </p>
        <dl className="mt-3 space-y-3">
          <div>
            <dt className="font-semibold">LED and RGB LED</dt>
            <dd className="text-sm text-muted-foreground">
              The model checks direction and estimates current and brightness. An ordinary LED needs
              a series resistor. The RGB model is common-cathode and each colour channel needs its
              own resistor.
            </dd>
          </div>
          <div>
            <dt className="font-semibold">Resistor</dt>
            <dd className="text-sm text-muted-foreground">
              Choose a resistance from the part controls. It is treated as an ideal resistor; heat,
              tolerance, and power rating are not simulated.
            </dd>
          </div>
          <div>
            <dt className="font-semibold">Push button</dt>
            <dd className="text-sm text-muted-foreground">
              The two modeled terminals connect while you press the button, or while Keep it pressed
              is selected in its controls.
            </dd>
          </div>
          <div>
            <dt className="font-semibold">Potentiometer</dt>
            <dd className="text-sm text-muted-foreground">
              Its slider moves the modeled middle wiper between the two end-terminal voltages.
              Connect both ends to known voltages and the wiper to an analog input to observe
              analogRead().
            </dd>
          </div>
          <div>
            <dt className="font-semibold">Light sensor (LDR)</dt>
            <dd className="text-sm text-muted-foreground">
              The Light slider changes its modeled resistance. It is not connected to a camera or a
              real room-light sensor.
            </dd>
          </div>
          <div>
            <dt className="font-semibold">LM35 temperature sensor</dt>
            <dd className="text-sm text-muted-foreground">
              The Temperature slider sets a modeled temperature. When powered with at least 4 V, its
              output is approximated as 10 mV per °C; noise, calibration error, and response time
              are omitted.
            </dd>
          </div>
          <div>
            <dt className="font-semibold">Buzzer</dt>
            <dd className="text-sm text-muted-foreground">
              The model shows an electrical load and can display a requested tone frequency. It does
              not produce sound or model volume or pitch quality.
            </dd>
          </div>
          <div>
            <dt className="font-semibold">DC motor</dt>
            <dd className="text-sm text-muted-foreground">
              Only a simple electrical load is represented. Rotation, startup current, back-EMF,
              mechanical load, and a real motor driver are not modeled. Never connect a real motor
              directly to a GPIO pin.
            </dd>
          </div>
        </dl>
      </section>
      <section className="mt-4 rounded-xl border bg-card p-4">
        <h2 className="text-lg font-bold">Code supported</h2>
        <p className="mt-2">
          Every sketch needs setup() and loop(). The interpreter supports common numeric and boolean
          variables (including Uno-sized int), one-dimensional arrays, arithmetic and comparison
          operators, if/else, loops, break, continue, return, and user-defined functions.
        </p>
        <p className="mt-2">
          Supported calls include pinMode, digitalWrite, digitalRead, analogRead, analogWrite,
          delay, delayMicroseconds, millis, micros, map, constrain, common maths functions,
          tone/noTone, attachInterrupt/detachInterrupt, and basic Serial print/read functions. This
          is not a full C++ compiler: #include libraries, classes, pointers, and unsupported
          language features stop with an error and line number rather than being silently run.
        </p>
      </section>
      <section className="mt-4 rounded-xl border bg-card p-4">
        <h2 className="text-lg font-bold">Breadboard connections in this model</h2>
        <p className="mt-2">
          Holes a-e share a connection within each numbered column, and holes f-j share a separate
          connection in that same column. The centre trench separates the groups. Top +, top -,
          bottom +, and bottom - are four separate rails; this simulator models each rail as
          continuous end-to-end. Many physical breadboards split their rails, so check the real
          board before wiring.
        </p>
      </section>
      <section className="mt-4 rounded-xl border border-warning bg-warning/10 p-4">
        <h2 className="text-lg font-bold">What the model does not reproduce</h2>
        <p className="mt-2">
          This is not a physical Uno, full Arduino compiler, or exact electrical simulator. It does
          not model component tolerances, temperature, noise, wire resistance, real power-supply
          limits, audio, motor movement, or external sensors and displays. PWM brightness and analog
          readings are simplified estimates. WiFi, Bluetooth, and ESP32 are not simulated. A
          simulated pass cannot prove that a real circuit is safe or will work.
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          The code runs in a Web Worker using a small parser, not eval or new Function. Work is
          bounded so an endless loop cannot lock the lesson page. This safety boundary protects the
          browser; it does not make simulated wiring safe to copy to real hardware.
        </p>
      </section>
    </main>
  );
}
