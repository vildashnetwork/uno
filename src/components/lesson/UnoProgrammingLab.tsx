import { useRef } from "react";
import { Workbench } from "@/components/sim/Workbench";
import { useBench } from "@/components/sim/useBench";
import { EMPTY_CIRCUIT } from "@/sim/circuit";

const BLINK_SKETCH = `const int LED_PIN = 13;

void setup() {
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  digitalWrite(LED_PIN, HIGH);
  delay(500);
  digitalWrite(LED_PIN, LOW);
  delay(500);
}`;

export function UnoProgrammingLab() {
  const bench = useBench({ boardId: "uno", circuit: EMPTY_CIRCUIT, code: BLINK_SKETCH });
  const svgRef = useRef<SVGSVGElement | null>(null);

  return (
    <section
      className="rounded-3xl border bg-card p-4 shadow-sm sm:p-5"
      aria-labelledby="uno-lab-title"
    >
      <p className="text-xs font-bold uppercase tracking-wide text-primary">
        Circuit Class Uno simulator
      </p>
      <h2 id="uno-lab-title" className="mt-1 text-lg font-extrabold">
        Write and run your first Uno sketch
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Open Code to edit the Blink sketch, then press Run. Watch the simulated Uno's built-in LED
        and step through the instructions. This does not upload code to a physical board.
      </p>
      <details className="mt-3 rounded-xl border bg-muted px-3 py-2">
        <summary className="min-h-11 cursor-pointer font-semibold">
          Open the interactive programming lab
        </summary>
        <div className="mt-3">
          <Workbench
            bench={bench}
            learn={
              <div className="space-y-2 rounded-xl border bg-card p-4 text-sm">
                <h3 className="font-bold">How to try Blink</h3>
                <ol className="list-decimal space-y-1 pl-5">
                  <li>Open Code and read the sketch from top to bottom.</li>
                  <li>Run the simulation and watch LED 13 on the Uno drawing.</li>
                  <li>Pause, use Step, or change a delay to see how the program responds.</li>
                  <li>
                    Open Circuit to inspect the simulated board and its available connections.
                  </li>
                </ol>
                <p className="text-muted-foreground">
                  The simulator supports a teaching subset of Arduino-style C++; it is not the
                  Arduino IDE compiler and cannot upload sketches to hardware.
                </p>
              </div>
            }
            learnLabel="Guide"
            allowBoardChange={false}
            svgRef={svgRef}
          />
        </div>
      </details>
    </section>
  );
}
