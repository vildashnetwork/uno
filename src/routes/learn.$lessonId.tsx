import { ArrowLeft, ArrowRight, CircleCheck, Flame } from "lucide-react";
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { LessonBlocks } from "@/components/LessonBlocks";
import { LessonVisuals } from "@/components/lesson/LessonVisuals";
import { Quiz } from "@/components/Quiz";
import { findLesson, loadLesson } from "@/content";
import { completeLesson, setLast, streak, useProgress } from "@/lib/progress";
import { Progress } from "@/components/ui/progress";

export const Route = createFileRoute("/learn/$lessonId")({
  loader: ({ params }) => {
    const hit = findLesson(params.lessonId);
    if (!hit) throw notFound();
    return { title: hit.ref.title, moduleTitle: hit.module.title };
  },
  component: LessonPage,
  notFoundComponent: () => (
    <div className="mx-auto max-w-xl px-4 py-12 text-center">
      <h1 className="text-2xl font-bold">This lesson does not exist</h1>
      <Link to="/learn" className="mt-4 inline-block font-semibold text-primary underline">
        Back to the course map
      </Link>
    </div>
  ),
});

function LessonPage() {
  const { lessonId } = Route.useParams();
  const info = findLesson(lessonId);
  const progress = useProgress();
  const {
    data: lesson,
    isPending,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["lesson", lessonId],
    queryFn: () => loadLesson(lessonId),
    staleTime: Infinity,
  });
  useEffect(() => {
    setLast(lessonId);
  }, [lessonId]);
  if (!info) return null;
  const { ref, module, next } = info;
  const done = Boolean(progress.done[lessonId]);
  const hasKitComponents =
    lessonId.startsWith("m2-") ||
    lessonId.startsWith("m3-uno-") ||
    ["m5-", "m6-", "m7-", "m10-project-"].some((prefix) => lessonId.startsWith(prefix));
  const index = module.lessons.findIndex((l) => l.id === lessonId) + 1;
  const moduleDone = module.lessons.filter((lesson) => progress.done[lesson.id]).length;
  const moduleProgress = module.lessons.length
    ? Math.round((moduleDone / module.lessons.length) * 100)
    : 0;

  return (
    <article className="mx-auto max-w-3xl px-4 py-5 sm:py-8">
      <header className="rounded-3xl border bg-card p-4 shadow-sm sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <Link
            to="/learn"
            className="inline-flex min-h-11 items-center gap-1 rounded-full px-3 text-sm font-bold text-primary hover:bg-secondary"
          >
            <ArrowLeft className="size-4" />
            Learning path
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-copper/15 px-3 py-1.5 text-sm font-extrabold">
            <Flame className="size-4 text-copper" aria-hidden="true" />
            {streak(progress.days)} day streak
          </span>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm font-bold">
          <p className="text-muted-foreground">{module.title}</p>
          <p className="text-primary">
            {ref.kind === "test" ? "Checkpoint" : `Lesson ${index} of ${module.lessons.length}`}
          </p>
        </div>
        <Progress
          value={moduleProgress}
          aria-label={`Module progress: ${moduleProgress}%`}
          className="mt-2 h-2.5"
        />
        <h1 className="mt-4 text-2xl font-extrabold leading-tight sm:text-3xl">{ref.title}</h1>
        <p className="mt-1 text-sm font-semibold text-muted-foreground">
          About {ref.minutes} minutes · One small idea at a time
        </p>
      </header>
      <div className="mt-5">
        {isPending && <p role="status">Loading the lesson…</p>}
        {isError && (
          <div role="alert" className="rounded-xl border p-4">
            <p>The lesson did not load. Check your internet connection.</p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-3 min-h-11 rounded-lg border px-4 font-semibold"
            >
              Try again
            </button>
          </div>
        )}
        {lesson && (
          <div className="space-y-6">
            <section
              className="rounded-3xl border bg-card p-5 shadow-sm sm:p-7"
              aria-label="Lesson"
            >
              <LessonBlocks blocks={lesson.blocks} />
              {lessonId.startsWith("m3-uno") && (
                <Link
                  to="/boards/uno"
                  className="mt-5 inline-flex min-h-11 items-center rounded-lg border px-4 font-semibold text-primary underline"
                >
                  Open the interactive Uno pinout
                </Link>
              )}
              {hasKitComponents && (
                <Link
                  to="/build"
                  className="mt-3 inline-flex min-h-11 items-center rounded-lg bg-primary px-4 font-semibold text-primary-foreground"
                >
                  Open the interactive circuit workbench
                </Link>
              )}
            </section>
            <LessonVisuals lessonId={lessonId} />
            {lesson.quiz.length > 0 && (
              <section className="rounded-3xl border bg-secondary/40 p-4 sm:p-6">
                <Quiz
                  key={lessonId}
                  questions={lesson.quiz}
                  isTest={ref.kind === "test"}
                  onPass={() => completeLesson(lessonId)}
                />
              </section>
            )}
          </div>
        )}
      </div>
      <footer className="mt-8 flex flex-col gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p
          className={`flex items-center gap-2 font-semibold ${done ? "text-success" : "text-muted-foreground"}`}
        >
          {done && <CircleCheck className="size-5" />}
          {done ? "Finished" : "Answer the quick check to finish this lesson."}
        </p>
        {next ? (
          <Link
            to="/learn/$lessonId"
            params={{ lessonId: next.id }}
            className={`inline-flex h-12 items-center justify-center gap-2 rounded-xl px-5 font-bold ${done ? "bg-primary text-primary-foreground" : "border bg-card"}`}
          >
            Next: {next.title}
            <ArrowRight className="size-5" />
          </Link>
        ) : (
          <Link
            to="/learn"
            className="inline-flex h-12 items-center justify-center rounded-xl border bg-card px-5 font-bold"
          >
            Back to the course map
          </Link>
        )}
      </footer>
    </article>
  );
}
