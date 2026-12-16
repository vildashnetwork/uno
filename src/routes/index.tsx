import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, CircuitBoard, Flame, Sparkles, WifiOff } from "lucide-react";
import { allLessons, findLesson } from "@/content";
import { Progress } from "@/components/ui/progress";
import { streak, useProgress } from "@/lib/progress";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Circuit Class: learn Arduino and ESP32 from zero" },
      {
        name: "description",
        content:
          "Simple lessons, small challenges and a circuit simulator for Arduino Uno, Nano, Mega 2560 and ESP32. Made for students who have never programmed.",
      },
      { property: "og:title", content: "Circuit Class: learn Arduino and ESP32 from zero" },
      {
        property: "og:description",
        content:
          "Simple lessons, small challenges and a circuit simulator for Arduino Uno, Nano, Mega 2560 and ESP32.",
      },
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
  const next = all.find((lesson) => !progress.done[lesson.ref.id]);
  const target = next ?? (last ? { ref: last.ref } : null);
  const progressPercent = all.length ? Math.round((doneCount / all.length) * 100) : 0;
  const currentStreak = streak(progress.days);

  return (
    <div>
      <section className="relative overflow-hidden border-b bg-pcb text-primary-foreground dark:text-foreground">
        <div className="pcb-traces absolute inset-0 opacity-30" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 sm:py-16 lg:grid-cols-[minmax(0,1.3fr)_minmax(18rem,0.7fr)]">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-copper px-3 py-1 text-sm font-bold text-copper-foreground">
              <Sparkles className="size-4" aria-hidden="true" />
              For Upper Sixth Industrial Computing
            </p>
            <h1 className="mt-4 max-w-2xl text-3xl font-extrabold leading-tight sm:text-5xl">
              Build your circuit skills, one small win at a time.
            </h1>
            <p className="mt-4 max-w-xl text-lg">
              Bite-sized lessons, hands-on challenges, and a circuit simulator to help you learn by
              doing. No board or account needed to start.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              {target && (
                <Link
                  to="/learn/$lessonId"
                  params={{ lessonId: target.ref.id }}
                  className="inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-copper px-6 text-lg font-extrabold text-copper-foreground shadow-lg transition hover:-translate-y-0.5 hover:brightness-105"
                >
                  {next
                    ? doneCount
                      ? "Continue learning"
                      : "Start your first lesson"
                    : "Review a lesson"}
                  <ArrowRight className="size-5" aria-hidden="true" />
                </Link>
              )}
              <Link
                to="/learn"
                className="inline-flex h-14 items-center justify-center rounded-2xl border-2 border-current px-6 text-lg font-bold hover:bg-background/10"
              >
                Explore the path
              </Link>
            </div>
          </div>

          <div className="rounded-3xl border border-white/20 bg-black/10 p-5 backdrop-blur-sm sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <p className="font-extrabold">Your progress</p>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-copper px-3 py-1.5 text-sm font-extrabold text-copper-foreground">
                <Flame className="size-4" aria-hidden="true" />
                {currentStreak} day streak
              </span>
            </div>
            <p className="mt-5 text-4xl font-extrabold">
              {doneCount}
              <span className="ml-2 text-base font-semibold text-primary-foreground/75">
                of {all.length} lessons
              </span>
            </p>
            <Progress
              value={progressPercent}
              aria-label="Course progress"
              className="mt-3 h-3 bg-black/20 [&>div]:bg-copper"
            />
            <p className="mt-2 text-sm text-primary-foreground/80">
              {progressPercent === 100
                ? "Amazing work. You completed the path!"
                : "Keep showing up. Your next small win is waiting."}
            </p>
            {target && (
              <p className="mt-5 rounded-2xl bg-black/10 p-3 text-sm">
                <span className="block text-xs font-bold uppercase tracking-wide text-primary-foreground/70">
                  {next ? "Up next" : "Last lesson"}
                </span>
                <strong className="mt-1 block">{target.ref.title}</strong>
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-4 py-8 sm:grid-cols-3">
        {[
          {
            icon: BookOpen,
            title: "Short lessons, steady progress",
            text: "Learn one new idea at a time, then check what you know before moving on.",
          },
          {
            icon: CircuitBoard,
            title: "Learn by making",
            text: "Place parts on a breadboard, wire a circuit, and see what your code does.",
          },
          {
            icon: WifiOff,
            title: "Start where you are",
            text: "Practice in your browser with no physical board, account, or sign-up needed.",
          },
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
