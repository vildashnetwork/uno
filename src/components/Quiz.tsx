import { CircleCheck, CircleX, Sparkles } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import type { QuizQ } from "@/content/types";

/** Score needed to pass: every answer for a quick check, 70% for a test. */
export function passMark(total: number, isTest: boolean): number {
  return isTest ? Math.ceil(total * 0.7) : total;
}

export function Quiz({
  questions,
  isTest,
  onPass,
}: {
  questions: QuizQ[];
  isTest: boolean;
  onPass: () => void;
}) {
  return isTest ? (
    <TestQuiz questions={questions} onPass={onPass} />
  ) : (
    <PracticeQuiz questions={questions} onPass={onPass} />
  );
}

function PracticeQuiz({ questions, onPass }: { questions: QuizQ[]; onPass: () => void }) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [finished, setFinished] = useState(false);
  const question = questions[index];
  if (!question) return null;

  const right = picked === question.answer;
  const check = () => setChecked(true);
  const retry = () => {
    setPicked(null);
    setChecked(false);
  };
  const advance = () => {
    if (index === questions.length - 1) {
      setFinished(true);
      onPass();
      return;
    }
    setIndex((current) => current + 1);
    setPicked(null);
    setChecked(false);
  };

  if (finished) {
    return (
      <section
        role="status"
        className="rounded-2xl border border-success/30 bg-success/10 p-5 text-center"
      >
        <Sparkles className="mx-auto size-9 text-success" aria-hidden="true" />
        <h2 className="mt-2 text-xl font-extrabold">Quick check complete!</h2>
        <p className="mt-1 text-muted-foreground">
          You got every answer right. Keep that momentum going.
        </p>
      </section>
    );
  }

  return (
    <section aria-label="Quick check" className="space-y-4">
      <div>
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold">Quick check</h2>
          <span className="text-sm font-bold text-muted-foreground">
            Question {index + 1} of {questions.length}
          </span>
        </div>
        <Progress
          value={((index + (checked && right ? 1 : 0)) / questions.length) * 100}
          aria-label={`Question ${index + 1} of ${questions.length}`}
          className="mt-2 h-2.5"
        />
      </div>

      <fieldset className="rounded-2xl border bg-card p-4 sm:p-5">
        <legend className="px-1 text-lg font-extrabold">{question.q}</legend>
        <div className="mt-3 grid gap-2">
          {question.options.map((option, optionIndex) => {
            const selected = picked === optionIndex;
            return (
              <label
                key={option}
                className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border-2 px-4 py-3 font-semibold transition ${selected ? "border-primary bg-secondary" : "border-border bg-background hover:bg-secondary/60"} ${checked ? "cursor-default" : ""}`}
              >
                <input
                  type="radio"
                  name="quick-check-answer"
                  className="size-5 accent-primary"
                  checked={selected}
                  disabled={checked}
                  onChange={() => setPicked(optionIndex)}
                />
                <span>{option}</span>
              </label>
            );
          })}
        </div>
        {checked && (
          <p
            role="status"
            className={`mt-4 flex gap-2 rounded-xl p-3 text-sm font-semibold ${right ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive"}`}
          >
            {right ? (
              <CircleCheck className="size-5 shrink-0" aria-hidden="true" />
            ) : (
              <CircleX className="size-5 shrink-0" aria-hidden="true" />
            )}
            <span>
              {right
                ? `That's right! ${question.why}`
                : `Not quite. ${question.why} Try again when you're ready.`}
            </span>
          </p>
        )}
      </fieldset>

      {!checked && (
        <Button
          size="lg"
          onClick={check}
          disabled={picked === null}
          className="h-12 w-full text-base sm:w-auto"
        >
          Check answer
        </Button>
      )}
      {checked && right && (
        <Button size="lg" onClick={advance} className="h-12 w-full text-base sm:w-auto">
          {index === questions.length - 1 ? "Finish quick check" : "Next question"}
        </Button>
      )}
      {checked && !right && (
        <Button
          size="lg"
          variant="outline"
          onClick={retry}
          className="h-12 w-full text-base sm:w-auto"
        >
          Try again
        </Button>
      )}
    </section>
  );
}

function TestQuiz({ questions, onPass }: { questions: QuizQ[]; onPass: () => void }) {
  const [picked, setPicked] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState(false);
  const score = questions.filter((question, index) => picked[index] === question.answer).length;
  const need = passMark(questions.length, true);
  const allAnswered = questions.every((_, index) => picked[index] !== undefined);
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
    <section aria-label="Test questions" className="space-y-5">
      <div>
        <h2 className="text-xl font-extrabold">Checkpoint</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Take your time. You need {need} correct {need === 1 ? "answer" : "answers"} to pass.
        </p>
      </div>
      {questions.map((question, index) => {
        const right = picked[index] === question.answer;
        return (
          <fieldset key={index} className="rounded-2xl border bg-card p-4">
            <legend className="px-1 font-bold">
              {index + 1}. {question.q}
            </legend>
            <div className="mt-2 grid gap-2">
              {question.options.map((option, optionIndex) => {
                const selected = picked[index] === optionIndex;
                return (
                  <label
                    key={option}
                    className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border px-3 py-2 ${selected ? "border-primary bg-secondary" : "bg-background"} ${checked ? "cursor-default" : "hover:bg-secondary"}`}
                  >
                    <input
                      type="radio"
                      name={`q${index}`}
                      className="size-5 accent-primary"
                      checked={selected}
                      disabled={checked}
                      onChange={() =>
                        setPicked((current) => ({ ...current, [index]: optionIndex }))
                      }
                    />
                    <span>{option}</span>
                  </label>
                );
              })}
            </div>
            {checked && (
              <p
                role="status"
                className={`mt-3 flex gap-2 text-sm font-medium ${right ? "text-success" : "text-destructive"}`}
              >
                {right ? (
                  <CircleCheck className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
                ) : (
                  <CircleX className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
                )}
                <span>
                  {right ? "Correct. " : "Not correct. "}
                  {question.why}
                </span>
              </p>
            )}
          </fieldset>
        );
      })}
      {!checked && (
        <Button
          size="lg"
          onClick={check}
          disabled={!allAnswered}
          className="h-12 w-full text-base sm:w-auto"
        >
          Check my answers
        </Button>
      )}
      {checked && (
        <div role="status" className="rounded-2xl border bg-card p-4">
          <p className="text-lg font-extrabold">
            You got {score} out of {questions.length}.
          </p>
          {passed ? (
            <p className="text-success">Checkpoint passed. Well done!</p>
          ) : (
            <Button size="lg" variant="outline" onClick={retry} className="mt-3 h-12 text-base">
              Try again
            </Button>
          )}
        </div>
      )}
    </section>
  );
}
