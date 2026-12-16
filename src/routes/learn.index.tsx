import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Check,
  Circle,
  ClipboardCheck,
  Cpu,
  FileText,
  Flame,
  Hammer,
  LockKeyhole,
  Sparkles,
  Trophy,
} from "lucide-react";
import { COURSE_TITLE, MODULES, allLessons } from "@/content";
import { UNO_CHALLENGES } from "@/content/challenges/uno";
import type { LessonKind } from "@/content/types";
import { Progress } from "@/components/ui/progress";
import { streak, useProgress } from "@/lib/progress";

export const Route = createFileRoute("/learn/")({
  head: () => ({
    meta: [
      { title: "Your learning path | Circuit Class" },
      { name: "description", content: "Build your electronics skills one short lesson at a time." },
    ],
  }),
  component: CourseMap,
});

const KIND: Record<LessonKind, { label: string; icon: typeof FileText }> = {
  read: { label: "Lesson", icon: FileText },
  challenge: { label: "Challenge", icon: Cpu },
  project: { label: "Project", icon: Hammer },
  test: { label: "Checkpoint", icon: ClipboardCheck },
};

function CourseMap() {
  const progress = useProgress();
  const all = allLessons();
  const done = all.filter((lesson) => progress.done[lesson.ref.id]).length;
  const pct = all.length ? Math.round((done / all.length) * 100) : 0;
  const nextLesson = all.find(({ ref }) => !progress.done[ref.id])?.ref;

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:py-10">
      <section className="overflow-hidden rounded-3xl bg-primary text-primary-foreground shadow-sm">
        <div className="relative p-5 sm:p-8">
          <div
            className="absolute -right-7 -top-8 size-36 rounded-full border-[18px] border-white/10"
            aria-hidden="true"
          />
          <p className="text-sm font-bold uppercase tracking-[0.14em] text-primary-foreground/75">
            Your workshop
          </p>
          <h1 className="mt-2 max-w-2xl text-2xl font-extrabold leading-tight sm:text-4xl">
            {COURSE_TITLE}
          </h1>
          <p className="mt-2 max-w-xl text-primary-foreground/85">
            A little practice each day turns curiosity into real circuit skills.
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
            <div className="rounded-2xl bg-black/10 p-4">
              <div className="flex items-center justify-between gap-3 text-sm font-bold">
                <span>Your learning progress</span>
                <span>
                  {done}/{all.length} lessons
                </span>
              </div>
              <Progress
                value={pct}
                aria-label="Course progress"
                className="mt-2 h-3 bg-black/20 [&>div]:bg-copper"
              />
              <p className="mt-2 text-sm text-primary-foreground/80">
                {pct === 100
                  ? "Path complete. Brilliant work!"
                  : `${pct}% complete — keep your momentum going.`}
              </p>
            </div>
            <div
              className="flex items-center gap-2 rounded-2xl bg-black/10 px-4 py-3 font-bold"
              aria-label={`${streak(progress.days)} day learning streak`}
            >
              <Flame className="size-6 text-copper" aria-hidden="true" />
              <span>
                <span className="block text-xl leading-none">
                  {streak(progress.days)} day{streak(progress.days) === 1 ? "" : "s"}
                </span>
                <span className="mt-1 block text-xs font-semibold text-primary-foreground/75">
                  learning streak
                </span>
              </span>
            </div>
          </div>
          {nextLesson && (
            <Link
              to="/learn/$lessonId"
              params={{ lessonId: nextLesson.id }}
              className="mt-4 inline-flex min-h-12 items-center gap-2 rounded-xl bg-copper px-5 font-extrabold text-copper-foreground shadow-sm transition hover:brightness-105"
            >
              {done ? "Continue learning" : "Start learning"}{" "}
              <ArrowRight className="size-5" aria-hidden="true" />
            </Link>
          )}
        </div>
      </section>

      <section className="mt-8" aria-labelledby="path-title">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-primary">Your path</p>
            <h2 id="path-title" className="mt-1 text-2xl font-extrabold">
              Small steps. Real skills.
            </h2>
          </div>
          <span className="hidden items-center gap-1 text-sm font-semibold text-muted-foreground sm:flex">
            <Sparkles className="size-4 text-copper" />
            Every lesson gets you closer
          </span>
        </div>

        <ol
          className="relative mt-5 space-y-3 before:absolute before:bottom-8 before:left-6 before:top-8 before:w-1 before:rounded-full before:bg-secondary md:before:left-1/2"
          aria-label="Course lessons"
        >
          {MODULES.map((module) => {
            const moduleDone = module.lessons.filter((lesson) => progress.done[lesson.id]).length;
            return (
              <li key={module.id} className="relative">
                <div className="mb-3 rounded-2xl border bg-card p-4 shadow-sm md:mx-auto md:max-w-xl">
                  <div className="flex items-start gap-3">
                    <span
                      className={`flex size-11 shrink-0 items-center justify-center rounded-2xl font-extrabold ${module.available ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
                    >
                      {module.available ? (
                        <span>{module.num}</span>
                      ) : (
                        <LockKeyhole className="size-5" aria-label="Locked" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-extrabold">{module.title}</h3>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${module.available ? "bg-secondary text-secondary-foreground" : "bg-muted text-muted-foreground"}`}
                        >
                          {module.available
                            ? `${moduleDone}/${module.lessons.length} complete`
                            : "Coming soon"}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">{module.summary}</p>
                    </div>
                  </div>
                </div>

                {module.available ? (
                  <ol className="relative space-y-3 pb-3">
                    {module.lessons.map((lesson, index) => {
                      const KindIcon = KIND[lesson.kind].icon;
                      const complete = Boolean(progress.done[lesson.id]);
                      const isNext =
                        !complete &&
                        all.find(({ ref }) => !progress.done[ref.id])?.ref.id === lesson.id;
                      return (
                        <li key={lesson.id} className="relative min-h-20">
                          <span
                            className="absolute left-[0.4rem] top-3 z-10 flex size-11 items-center justify-center rounded-full border-4 border-background bg-card shadow-sm md:left-[calc(50%-1.35rem)]"
                            aria-hidden="true"
                          >
                            {complete ? (
                              <Check className="size-5 text-success" strokeWidth={3} />
                            ) : isNext ? (
                              <span className="size-3 rounded-full bg-copper ring-4 ring-copper/20" />
                            ) : (
                              <Circle className="size-4 text-muted-foreground/50" />
                            )}
                          </span>
                          <Link
                            to="/learn/$lessonId"
                            params={{ lessonId: lesson.id }}
                            className={`ml-14 flex min-h-16 items-center gap-3 rounded-2xl border bg-card p-3 shadow-sm transition hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md md:ml-0 md:w-[calc(50%-2.5rem)] ${index % 2 === 0 ? "md:mr-auto" : "md:ml-auto"}`}
                          >
                            <span
                              className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${complete ? "bg-success/10 text-success" : isNext ? "bg-copper/20 text-foreground" : "bg-secondary text-secondary-foreground"}`}
                            >
                              {complete ? (
                                <Check className="size-5" aria-hidden="true" />
                              ) : (
                                <KindIcon className="size-5" aria-hidden="true" />
                              )}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block font-bold leading-snug">{lesson.title}</span>
                              <span className="mt-0.5 block text-xs font-semibold text-muted-foreground">
                                {KIND[lesson.kind].label} · {lesson.minutes} min
                                {isNext ? " · Up next" : ""}
                              </span>
                            </span>
                            <ArrowRight
                              className="size-4 shrink-0 text-muted-foreground"
                              aria-hidden="true"
                            />
                          </Link>
                        </li>
                      );
                    })}
                  </ol>
                ) : (
                  <div className="ml-14 mb-5 rounded-xl border border-dashed bg-muted/40 p-3 md:mx-auto md:max-w-xl">
                    <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                      Topics on the way
                    </p>
                    <ul className="mt-2 flex flex-wrap gap-2">
                      {module.planned.map((topic) => (
                        <li
                          key={topic}
                          className="rounded-lg border bg-background px-2 py-1 text-sm"
                        >
                          {topic}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      <section
        className="mt-8 rounded-3xl border bg-card p-5 sm:p-6"
        aria-labelledby="uno-challenges"
      >
        <div className="flex items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-copper/20 text-foreground">
            <Trophy className="size-6" aria-hidden="true" />
          </span>
          <div>
            <h2 id="uno-challenges" className="text-xl font-extrabold">
              Workshop challenges
            </h2>
            <p className="text-sm text-muted-foreground">
              Put your new skills to work on the Arduino Uno.
            </p>
          </div>
        </div>
        <ol className="mt-4 grid gap-2 sm:grid-cols-2">
          {UNO_CHALLENGES.map((challenge, index) => {
            const complete = Boolean(progress.passedChallenges[challenge.id]);
            return (
              <li key={challenge.id}>
                <Link
                  to="/challenge/$id"
                  params={{ id: challenge.id }}
                  className="flex min-h-16 items-center gap-3 rounded-xl border p-3 transition hover:border-primary/50 hover:bg-secondary/50"
                >
                  <span
                    className={`flex size-9 shrink-0 items-center justify-center rounded-full ${complete ? "bg-success/10 text-success" : "bg-secondary text-secondary-foreground"}`}
                  >
                    {complete ? (
                      <Check className="size-5" aria-label="Passed" />
                    ) : (
                      <span className="font-extrabold">{index + 1}</span>
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold">
                      {challenge.title}
                      {challenge.project ? " · Project" : ""}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {complete ? "Challenge complete" : "Hands-on practice"}
                    </span>
                  </span>
                  <ArrowRight
                    className="size-4 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
