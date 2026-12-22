import { LessonVisuals as OriginalVisuals } from "./LessonDemos";
import { LedBenchSim, ParkingSensorSim } from "./RealSimulations";

export { ultrasonicEchoMicroseconds } from "./LessonDemos";

const ULTRASONIC_LESSONS = [
  "m3-uno-sensors-ultrasonic-water",
  "m6-distance-motion",
  "m10-project-obstacle-alarm",
];

export function LessonVisuals({ lessonId }: { lessonId: string }) {
  if (lessonId === "m2-led-diode") return <LedBenchSim />;

  if (ULTRASONIC_LESSONS.includes(lessonId)) {
    return (
      <>
        <ParkingSensorSim />
        <figure className="mt-4 overflow-hidden rounded-2xl border bg-muted">
          <img
            src="/images/lessons/hc-sr04.jpg"
            alt="Rear circuit-board side of an HC-SR04 ultrasonic sensor module"
            loading="lazy"
            className="mx-auto max-h-96 w-full object-contain"
          />
          <figcaption className="p-3 text-xs text-muted-foreground">
            Photo by Suyash Dwivedi via{" "}
            <a className="underline" target="_blank" rel="noreferrer" href="https://commons.wikimedia.org/wiki/File:HC-SR04_ultrasonic_distance_sensor_module_pcb.jpg">
              Wikimedia Commons
            </a>
            , licensed under{" "}
            <a className="underline" target="_blank" rel="noreferrer" href="https://creativecommons.org/licenses/by-sa/4.0/">
              CC BY-SA 4.0
            </a>
            .
          </figcaption>
        </figure>
      </>
    );
  }

  return <OriginalVisuals lessonId={lessonId} />;
}