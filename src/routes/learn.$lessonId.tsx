import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, CircleCheck } from "lucide-react";
import { useEffect } from "react";
import { LessonBlocks } from "@/components/LessonBlocks";
import { Quiz } from "@/components/Quiz";
import { findLesson, loadLesson } from "@/content";
import { completeLesson, setLast, useProgress } from "@/lib/progress";

export const Route = createFileRoute("/learn/$lessonId")({
  loader: ({ params }) => {
    const hit = findLesson(params.lessonId);
    if (!hit) throw notFound();
    return { title: hit.ref.title, moduleTitle: hit.module.title };
  },
  head: ({ loaderData }) => {
    const title = loaderData ? `${loaderData.title} | Circuit Class` : "Lesson | Circuit Class";
    const description = loaderData ? `${loaderData.title}: a short lesson from the module "${loaderData.moduleTitle}".` : "A Circuit Class lesson.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary" },
      ],
    };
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
  errorComponent: () => (
    <div className="mx-auto max-w-xl px-4 py-12 text-center">
      <h1 className="text-2xl font-bold">The lesson did not load</h1>
      <p className="mt-2 text-muted-foreground">Check your internet connection and open the lesson again.</p>
    </div>
  ),
});

function LessonPage() {
  const { lessonId } = Route.useParams();
  const info = findLesson(lessonId);
  const progress = useProgress();
  const { data: lesson, isPending, isError, refetch } = useQuery({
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
  const index = module.lessons.findIndex((l) => l.id === lessonId) + 1;

  return (
    <article className="mx-auto max-w-2xl px-4 py-5">
      <Link to="/learn" className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Course map
      </Link>
      <p className="mt-1 text-sm font-semibold text-muted-foreground">
        Module {module.num} · {ref.kind === "test" ? "Test" : `Lesson ${index} of ${module.lessons.length}`}
      </p>
      <h1 className="mt-1 text-2xl font-extrabold leading-tight sm:text-3xl">{ref.title}</h1>

      <div className="mt-5">
        {isPending && <p role="status">Loading the lesson…</p>}
        {(isError || lesson === null) && (
          <div role="alert" className="rounded-xl border p-4">
            <p>The lesson did not load. Check your internet connection.</p>
            <button type="button" onClick={() => void refetch()} className="mt-2 font-semibold text-primary underline">
              Try again
            </button>
          </div>
        )}
        {lesson && (
          <div className="space-y-8">
            <LessonBlocks blocks={lesson.blocks} />
            {lesson.quiz.length > 0 && <Quiz key={lessonId} questions={lesson.quiz} isTest={ref.kind === "test"} onPass={() => completeLesson(lessonId)} />}
          </div>
        )}
      </div>

      <footer className="mt-8 flex flex-col gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className={`flex items-center gap-2 font-semibold ${done ? "text-success" : "text-muted-foreground"}`}>
          {done && <CircleCheck className="size-5" aria-hidden="true" />}
          {done ? "Finished" : "Answer the questions to finish this lesson."}
        </p>
        {next ? (
          <Link
            to="/learn/$lessonId"
            params={{ lessonId: next.id }}
            className={`inline-flex h-12 items-center justify-center gap-2 rounded-xl px-5 font-bold ${done ? "bg-primary text-primary-foreground" : "border bg-card"}`}
          >
            Next: {next.title}
            <ArrowRight className="size-5 shrink-0" aria-hidden="true" />
          </Link>
        ) : (
          <Link to="/learn" className="inline-flex h-12 items-center justify-center rounded-xl border bg-card px-5 font-bold">
            Back to the course map
          </Link>
        )}
      </footer>
    </article>
  );
}
