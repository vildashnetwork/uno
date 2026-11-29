import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, CircuitBoard, WifiOff } from "lucide-react";
import { allLessons, findLesson } from "@/content";
import { useProgress } from "@/lib/progress";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Circuit Class: learn Arduino and ESP32 from zero" },
      { name: "description", content: "Simple lessons, small challenges and a circuit simulator for Arduino Uno, Nano, Mega 2560 and ESP32. Made for students who have never programmed." },
      { property: "og:title", content: "Circuit Class: learn Arduino and ESP32 from zero" },
      { property: "og:description", content: "Simple lessons, small challenges and a circuit simulator for Arduino Uno, Nano, Mega 2560 and ESP32." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Index() {
  const progress = useProgress();
  const all = allLessons();
  const doneCount = all.filter((l) => progress.done[l.ref.id]).length;
  const last = progress.last ? findLesson(progress.last) : null;
  const first = all[0];
  const target = last ?? (first ? { ref: first.ref } : null);

  return (
    <div>
      <section className="relative overflow-hidden border-b bg-pcb text-primary-foreground dark:text-foreground">
        <div className="pcb-traces absolute inset-0 opacity-40" aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl px-4 py-10 sm:py-16">
          <p className="inline-block rounded-full bg-copper px-3 py-1 text-sm font-bold text-copper-foreground">For Upper Sixth Industrial Computing</p>
          <h1 className="mt-4 max-w-2xl text-3xl font-extrabold leading-tight sm:text-5xl">Learn to build and program real circuits, step by step.</h1>
          <p className="mt-4 max-w-xl text-lg">
            Short lessons in simple English. Small challenges. A circuit simulator in your browser. No board needed to start, and no account needed.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            {target && (
              <Link
                to="/learn/$lessonId"
                params={{ lessonId: target.ref.id }}
                className="inline-flex h-14 items-center justify-center rounded-xl bg-copper px-6 text-lg font-bold text-copper-foreground shadow-lg hover:brightness-105"
              >
                {last ? "Continue where you stopped" : "Start the first lesson"}
              </Link>
            )}
            <Link to="/learn" className="inline-flex h-14 items-center justify-center rounded-xl border-2 border-current px-6 text-lg font-bold hover:bg-background/10">
              See the course map
            </Link>
          </div>
          {last && (
            <p className="mt-3 text-sm">
              Next up: <strong>{last.ref.title}</strong>. You have finished {doneCount} of {all.length} lessons.
            </p>
          )}
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-4 py-8 sm:grid-cols-3">
        {[
          { icon: BookOpen, title: "One idea at a time", text: "Each lesson teaches one thing. Every new word is explained the first time you see it." },
          { icon: CircuitBoard, title: "Try it without a board", text: "Wire parts on a breadboard on screen and run your code. The simulator follows your real wiring." },
          { icon: WifiOff, title: "Light on data", text: "Pages are small and load only when you open them, to save your mobile data." },
        ].map((f) => (
          <div key={f.title} className="rounded-2xl border bg-card p-5">
            <f.icon className="size-8 text-primary" aria-hidden="true" />
            <h2 className="mt-3 text-lg font-bold">{f.title}</h2>
            <p className="mt-1 text-muted-foreground">{f.text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
