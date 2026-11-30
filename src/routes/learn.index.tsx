import { createFileRoute, Link } from "@tanstack/react-router";
import { CircleCheck, CircleDashed, ClipboardCheck, Cpu, FileText, Hammer, LockKeyhole } from "lucide-react";
import { COURSE_TITLE, MODULES, allLessons } from "@/content";
import type { LessonKind } from "@/content/types";
import { Progress } from "@/components/ui/progress";
import { streak, useProgress } from "@/lib/progress";

export const Route = createFileRoute("/learn/")({
  head: () => ({
    meta: [
      { title: "Course map | Circuit Class" },
      { name: "description", content: "Explore the Circuit Class course map and see which lessons are ready." },
      { property: "og:title", content: "Course map | Circuit Class" },
      { property: "og:description", content: "Explore the Circuit Class course map and see which lessons are ready." },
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
    <div className="mx-auto max-w-3xl px-4 py-6 sm:py-9">
      <p className="text-sm font-bold uppercase tracking-wide text-primary">Your learning path</p>
      <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">{COURSE_TITLE}</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">Take one small step at a time. Only lessons marked ready can be opened. The other topics are a clear roadmap, not finished lessons.</p>
      <div className="mt-4 rounded-2xl border bg-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold">
          <span>{done} of {all.length} ready lessons finished</span>
          <span>{days > 0 ? `${days}-day streak` : "Start a learning streak today"}</span>
        </div>
        <Progress value={pct} aria-label="Course progress" className="mt-2 h-3" />
        <p className="mt-2 text-xs text-muted-foreground">Progress counts ready lessons only. More modules will open after their lessons are written and reviewed.</p>
      </div>

      <ol className="mt-6 space-y-4">
        {MODULES.map((m) => {
          const mDone = m.lessons.filter((l) => progress.done[l.id]).length;
          return (
            <li key={m.id} className="overflow-hidden rounded-2xl border bg-card">
              <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 p-4 sm:p-5">
                <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl font-display text-lg font-extrabold ${m.available ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>{m.num}</span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-bold leading-snug">{m.title}</h2>
                    {m.available ? (
                      <span className="rounded-full bg-success/10 px-2.5 py-0.5 text-xs font-bold text-success">Ready to learn</span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground"><LockKeyhole className="size-3" aria-hidden="true" />Not available yet</span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{m.summary}</p>
                  {m.available && <p className="mt-1 text-sm font-semibold">{mDone} of {m.lessons.length} lessons done</p>}
                </div>
              </div>
              {m.available && m.lessons.length > 0 && (
                <ul className="border-t">
                  {m.lessons.map((l) => {
                    const K = KIND[l.kind];
                    const isDone = Boolean(progress.done[l.id]);
                    return (
                      <li key={l.id} className="border-b last:border-b-0">
                        <Link to="/learn/$lessonId" params={{ lessonId: l.id }} className="grid min-h-14 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-2 hover:bg-secondary">
                          {isDone ? <CircleCheck className="size-6 text-success" aria-label="Finished" /> : <CircleDashed className="size-6 text-muted-foreground" aria-label="Not finished" />}
                          <span className="min-w-0">
                            <span className="block font-semibold leading-snug">{l.title}</span>
                            <span className="flex items-center gap-1 text-xs text-muted-foreground"><K.icon className="size-3.5" aria-hidden="true" />{K.label} · about {l.minutes} min</span>
                          </span>
                          {progress.last === l.id && !isDone && <span className="rounded-full bg-copper px-2 py-0.5 text-xs font-bold text-copper-foreground">Continue</span>}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
              {!m.available && m.planned.length > 0 && (
                <div className="border-t bg-muted/40 px-4 py-3 sm:px-5">
                  <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Planned topics · not lessons yet</p>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {m.planned.map((topic) => <li key={topic} className="rounded-lg border bg-background px-2.5 py-1 text-sm">{topic}</li>)}
                  </ul>
                </div>
              )}
              {m.available && m.planned.length > 0 && (
                <p className="border-t bg-muted/40 px-4 py-3 text-sm text-muted-foreground">Next: {m.planned.join(" ")}</p>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
