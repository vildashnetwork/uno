import { createFileRoute, Link } from "@tanstack/react-router";
import { CircleCheck, CircleDashed, ClipboardCheck, Cpu, FileText, Hammer } from "lucide-react";
import { COURSE_TITLE, MODULES, allLessons } from "@/content";
import type { LessonKind } from "@/content/types";
import { Progress } from "@/components/ui/progress";
import { streak, useProgress } from "@/lib/progress";

export const Route = createFileRoute("/learn/")({
  head: () => ({
    meta: [
      { title: "Course map | Circuit Class" },
      { name: "description", content: "All modules and lessons of Circuit Class, with your progress." },
      { property: "og:title", content: "Course map | Circuit Class" },
      { property: "og:description", content: "All modules and lessons of Circuit Class, with your progress." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CourseMap,
});

const KIND: Record<LessonKind, { label: string; icon: typeof FileText }> = {
  read: { label: "Lesson", icon: FileText },
  challenge: { label: "Challenge", icon: Cpu },
  project: { label: "Project", icon: Hammer },
  test: { label: "Test", icon: ClipboardCheck },
};

function CourseMap() {
  const progress = useProgress();
  const all = allLessons();
  const done = all.filter((l) => progress.done[l.ref.id]).length;
  const pct = all.length ? Math.round((done / all.length) * 100) : 0;
  const days = streak(progress.days);

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <h1 className="text-2xl font-extrabold sm:text-3xl">{COURSE_TITLE}</h1>
      <div className="mt-4 rounded-2xl border bg-card p-4">
        <div className="flex items-center justify-between gap-3 text-sm font-semibold">
          <span>
            {done} of {all.length} lessons finished
          </span>
          <span>{days > 0 ? `${days}-day streak` : "No streak yet"}</span>
        </div>
        <Progress value={pct} aria-label="Course progress" className="mt-2 h-3" />
      </div>

      <ol className="mt-6 space-y-5">
        {MODULES.map((m) => {
          const mDone = m.lessons.filter((l) => progress.done[l.id]).length;
          return (
            <li key={m.id} className="rounded-2xl border bg-card">
              <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 p-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary font-display text-lg font-extrabold text-primary-foreground">{m.num}</span>
                <div className="min-w-0">
                  <h2 className="text-lg font-bold leading-snug">{m.title}</h2>
                  <p className="text-sm text-muted-foreground">{m.summary}</p>
                  {m.lessons.length > 0 && (
                    <p className="mt-1 text-sm font-semibold">
                      {mDone} of {m.lessons.length} done
                    </p>
                  )}
                </div>
              </div>
              {m.lessons.length > 0 && (
                <ul className="border-t">
                  {m.lessons.map((l) => {
                    const K = KIND[l.kind];
                    const isDone = Boolean(progress.done[l.id]);
                    return (
                      <li key={l.id} className="border-b last:border-b-0">
                        <Link
                          to="/learn/$lessonId"
                          params={{ lessonId: l.id }}
                          className="grid min-h-14 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-2 hover:bg-secondary"
                        >
                          {isDone ? <CircleCheck className="size-6 text-success" aria-label="Finished" /> : <CircleDashed className="size-6 text-muted-foreground" aria-label="Not finished" />}
                          <span className="min-w-0">
                            <span className="block font-semibold leading-snug">{l.title}</span>
                            <span className="flex items-center gap-1 text-xs text-muted-foreground">
                              <K.icon className="size-3.5" aria-hidden="true" />
                              {K.label} · about {l.minutes} min
                            </span>
                          </span>
                          {progress.last === l.id && !isDone && <span className="rounded-full bg-copper px-2 py-0.5 text-xs font-bold text-copper-foreground">Continue</span>}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
              {m.planned.length > 0 && (
                <div className="border-t bg-muted/60 px-4 py-3 text-sm">
                  <p className="font-semibold">Not written yet:</p>
                  <p className="text-muted-foreground">{m.planned.join(" · ")}</p>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
