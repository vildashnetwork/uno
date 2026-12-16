import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, CircleCheck, CircleX, RotateCcw } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Workbench } from "@/components/sim/Workbench";
import { useBench } from "@/components/sim/useBench";
import { findUnoChallenge, UNO_CHALLENGES } from "@/content/challenges/uno";
import { EMPTY_CIRCUIT } from "@/sim/circuit";
import {
  addTry,
  completeChallenge,
  resetChallengeWork,
  saveWork,
  setLast,
  useProgress,
} from "@/lib/progress";
import type { TestResult } from "@/sim/testSpec";

export const Route = createFileRoute("/challenge/$id")({
  loader: ({ params }) => {
    const challenge = findUnoChallenge(params.id);
    if (!challenge) throw notFound();
    return { title: challenge.title };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.title ?? "Challenge"} | Circuit Class` },
      { name: "description", content: "Practise one Arduino Uno idea at a time." },
    ],
  }),
  component: ChallengePage,
  notFoundComponent: () => (
    <main className="mx-auto max-w-xl px-4 py-12 text-center">
      <h1 className="text-2xl font-bold">Challenge not found</h1>
      <Link to="/learn" className="mt-4 inline-block min-h-11 text-primary underline">
        Back to the course map
      </Link>
    </main>
  ),
});

function ChallengePage() {
  const { id } = Route.useParams();
  const challenge = findUnoChallenge(id);
  const progress = useProgress();
  if (!challenge) return null;
  const code = progress.code[id] ?? challenge.starterCode;
  const circuit = progress.circuits[id] ?? challenge.starterCircuit ?? EMPTY_CIRCUIT;
  return (
    <ChallengePlayer
      key={id}
      challenge={challenge}
      initialCode={code}
      initialCircuit={circuit}
      tries={progress.tries[id] ?? 0}
      passed={Boolean(progress.passedChallenges[id])}
    />
  );
}

function ChallengePlayer({
  challenge,
  initialCode,
  initialCircuit,
  tries,
  passed,
}: {
  challenge: NonNullable<ReturnType<typeof findUnoChallenge>>;
  initialCode: string;
  initialCircuit: typeof EMPTY_CIRCUIT;
  tries: number;
  passed: boolean;
}) {
  const bench = useBench({ boardId: "uno", circuit: initialCircuit, code: initialCode });
  const [results, setResults] = useState<TestResult[] | null>(null);
  const [checking, setChecking] = useState(false);
  const [hintLevel, setHintLevel] = useState(0);
  const next = useMemo(
    () => UNO_CHALLENGES.find((item) => item.id === challenge.nextId),
    [challenge.nextId],
  );
  useEffect(() => {
    setLast(challenge.id);
  }, [challenge.id]);
  useEffect(() => {
    saveWork(challenge.id, bench.code, bench.circuit);
  }, [challenge.id, bench.code, bench.circuit]);

  const runTests = async () => {
    if (checking || !bench.ready) return;
    setChecking(true);
    setResults(null);
    const testResults = await bench.runTests(challenge.tests);
    setResults(testResults);
    const failures = testResults.filter((result) => !result.pass).map((result) => result.label);
    addTry(challenge.id, failures);
    if (testResults.length > 0 && failures.length === 0) completeChallenge(challenge.id);
    setChecking(false);
  };
  const reset = () => {
    if (
      !window.confirm(
        "Reset this challenge to the starter code and circuit? Your saved work will be replaced.",
      )
    )
      return;
    bench.load("uno", challenge.starterCircuit, challenge.starterCode);
    setResults(null);
    setHintLevel(0);
    resetChallengeWork(challenge.id);
  };
  const attemptCount = tries;
  const hintsShown = Math.min(3, Math.max(hintLevel, tries));

  const learn = (
    <section className="space-y-4 rounded-xl border bg-card p-4">
      <p className="text-sm font-bold uppercase tracking-wide text-primary">One idea</p>
      <h1 className="text-2xl font-extrabold">{challenge.title}</h1>
      <p className="rounded-lg bg-secondary px-3 py-2 text-sm font-semibold">{challenge.idea}</p>
      <p>{challenge.explanation}</p>
      <section>
        <h2 className="font-bold">Example</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          This is a short pattern to study, not always a complete sketch.
        </p>
        <pre className="mt-1 overflow-x-auto rounded-lg bg-muted p-3 font-mono text-sm">
          <code>{challenge.example}</code>
        </pre>
      </section>
      <section>
        <h2 className="font-bold">How it works</h2>
        <ol className="mt-1 list-decimal space-y-2 pl-5">
          {challenge.walkthrough.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>
      <section>
        <h2 className="font-bold">Your task</h2>
        <ol className="mt-1 list-decimal space-y-1 pl-5">
          {challenge.task.map((task) => (
            <li key={task}>{task}</li>
          ))}
        </ol>
      </section>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="min-h-11 rounded-lg border px-3 font-semibold"
          onClick={() => setHintLevel((level) => Math.min(3, level + 1))}
          disabled={hintsShown >= 3}
        >
          Show hint {Math.min(3, hintsShown + 1)}
        </button>
        <button
          type="button"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border px-3 font-semibold"
          onClick={reset}
        >
          <RotateCcw className="size-4" />
          Reset challenge work
        </button>
      </div>
      {hintsShown > 0 && (
        <ol className="space-y-2">
          {challenge.hints.slice(0, hintsShown).map((hint, index) => (
            <li key={index} className="rounded-lg bg-secondary px-3 py-2 text-sm">
              <strong>Hint {index + 1}:</strong> {hint}
            </li>
          ))}
        </ol>
      )}
      {attemptCount >= 3 && (
        <details className="rounded-lg border border-warning p-3">
          <summary className="min-h-10 cursor-pointer font-bold">
            Show one possible solution
          </summary>
          <p className="mt-2 text-sm">
            Try to understand each line. There can be other correct ways.
          </p>
          <pre className="mt-2 overflow-x-auto rounded-lg bg-muted p-3 font-mono text-sm">
            <code>{challenge.solutionCode}</code>
          </pre>
        </details>
      )}
      <p className="text-xs text-muted-foreground">
        This is a teaching simulator for Arduino Uno. It checks circuit behaviour, not the exact
        words in your code. Read each failed check as a clue: it tells you the expected behaviour
        and one place to investigate, but it does not replace checking the full circuit.
      </p>
    </section>
  );

  return (
    <main className="mx-auto max-w-[1500px] min-w-0 px-3 py-4 sm:px-5">
      <Link
        to="/learn"
        className="mb-3 inline-flex min-h-11 items-center gap-1 font-semibold text-primary"
      >
        <ArrowLeft className="size-4" />
        Course map
      </Link>
      <Workbench bench={bench} learn={learn} learnLabel="Learn" allowBoardChange={false} />
      <section className="mt-4 rounded-xl border bg-card p-4" aria-labelledby="automatic-checks">
        <div className="flex flex-wrap items-center gap-3">
          <h2 id="automatic-checks" className="mr-auto text-lg font-bold">
            Automatic checks
          </h2>
          <button
            type="button"
            onClick={() => void runTests()}
            disabled={checking || !bench.ready}
            className="min-h-12 rounded-lg bg-primary px-5 font-bold text-primary-foreground disabled:opacity-50"
          >
            {checking ? "Checking…" : "Run tests"}
          </button>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Each check runs against your code and actual circuit. Unsupported code stops with an
          error; it never counts as a pass.
        </p>
        {results && (
          <ul className="mt-3 space-y-2">
            {results.map((result, index) => (
              <li
                key={`${result.label}-${index}`}
                className={`flex gap-2 rounded-lg border p-3 ${result.pass ? "border-success/40 bg-success/5" : "border-destructive/40 bg-destructive/5"}`}
              >
                {result.pass ? (
                  <CircleCheck className="mt-0.5 size-5 shrink-0 text-success" aria-hidden="true" />
                ) : (
                  <CircleX className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden="true" />
                )}
                <div>
                  <p className="font-semibold">
                    {result.pass ? "Pass" : "Try again"}: {result.label}
                  </p>
                  {!result.pass && <p className="text-sm">{result.message}</p>}
                </div>
              </li>
            ))}
          </ul>
        )}
        {passed && (
          <p role="status" className="mt-3 font-semibold text-success">
            Challenge passed. Your work is saved on this device.
          </p>
        )}
        {passed && next && (
          <Link
            to="/challenge/$id"
            params={{ id: next.id }}
            className="mt-4 inline-flex min-h-12 items-center gap-2 rounded-lg bg-primary px-5 font-bold text-primary-foreground"
          >
            Next: {next.title}
            <ArrowRight className="size-4" />
          </Link>
        )}
        {passed && !next && (
          <p className="mt-4 font-semibold">
            You finished the available Uno challenges. Module project:{" "}
            {challenge.project ? "complete" : "see the project challenge in the course map"}.
          </p>
        )}
      </section>
    </main>
  );
}
