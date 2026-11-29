import { CircleCheck, CircleX } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { QuizQ } from "@/content/types";

/** Score needed to pass: every answer for a quick check, 70% for a test. */
export function passMark(total: number, isTest: boolean): number {
  return isTest ? Math.ceil(total * 0.7) : total;
}

export function Quiz({ questions, isTest, onPass }: { questions: QuizQ[]; isTest: boolean; onPass: () => void }) {
  const [picked, setPicked] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState(false);
  const score = questions.filter((q, i) => picked[i] === q.answer).length;
  const need = passMark(questions.length, isTest);
  const allAnswered = questions.every((_, i) => picked[i] !== undefined);
  const passed = checked && score >= need;

  const check = () => {
    setChecked(true);
    if (score >= need) onPass();
  };
  const retry = () => {
    setChecked(false);
    setPicked({});
  };

  return (
    <section aria-label={isTest ? "Test questions" : "Quick check"} className="space-y-5">
      <h2 className="text-xl font-bold">{isTest ? "Questions" : "Quick check"}</h2>
      {questions.map((q, i) => {
        const right = picked[i] === q.answer;
        return (
          <fieldset key={i} className="rounded-xl border bg-card p-4">
            <legend className="px-1 font-semibold">
              {i + 1}. {q.q}
            </legend>
            <div className="mt-2 grid gap-2">
              {q.options.map((o, k) => {
                const sel = picked[i] === k;
                return (
                  <label
                    key={k}
                    className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 ${sel ? "border-primary bg-secondary" : "bg-background"} ${checked ? "cursor-default" : "hover:bg-secondary"}`}
                  >
                    <input
                      type="radio"
                      name={`q${i}`}
                      className="size-5 accent-primary"
                      checked={sel}
                      disabled={checked}
                      onChange={() => setPicked((p) => ({ ...p, [i]: k }))}
                    />
                    <span>{o}</span>
                  </label>
                );
              })}
            </div>
            {checked && (
              <p role="status" className={`mt-3 flex gap-2 text-sm font-medium ${right ? "text-success" : "text-destructive"}`}>
                {right ? <CircleCheck className="mt-0.5 size-5 shrink-0" aria-hidden="true" /> : <CircleX className="mt-0.5 size-5 shrink-0" aria-hidden="true" />}
                <span>
                  {right ? "Correct. " : "Not correct. "}
                  {(right || passed) && q.why}
                  {!right && !passed && "Read the lesson again and try once more."}
                </span>
              </p>
            )}
          </fieldset>
        );
      })}
      {!checked && (
        <Button size="lg" onClick={check} disabled={!allAnswered} className="h-12 w-full text-base sm:w-auto">
          Check my answers
        </Button>
      )}
      {checked && (
        <div role="status" className="rounded-xl border bg-card p-4">
          <p className="text-lg font-bold">
            You got {score} out of {questions.length}.
          </p>
          {passed ? (
            <p className="text-success">Well done. You passed.</p>
          ) : (
            <>
              <p>
                You need {need} correct {need === 1 ? "answer" : "answers"} to pass.
              </p>
              <Button size="lg" variant="outline" onClick={retry} className="mt-3 h-12 text-base">
                Try again
              </Button>
            </>
          )}
        </div>
      )}
    </section>
  );
}
