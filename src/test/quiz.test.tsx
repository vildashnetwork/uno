import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { passMark, Quiz } from "@/components/Quiz";
import type { QuizQ } from "@/content/types";

const questions: QuizQ[] = [
  {
    q: "Which part gives light?",
    options: ["LED", "Resistor"],
    answer: 0,
    why: "An LED gives light.",
  },
  {
    q: "What limits current?",
    options: ["Battery", "Resistor"],
    answer: 1,
    why: "A resistor limits current.",
  },
];

describe("lesson quick check", () => {
  it("gives immediate retry feedback and completes one question at a time", () => {
    const onPass = vi.fn();
    render(<Quiz questions={questions} isTest={false} onPass={onPass} />);

    fireEvent.click(screen.getByRole("radio", { name: "Resistor" }));
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    expect(screen.getByText(/Not quite\. An LED gives light\./)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    fireEvent.click(screen.getByRole("radio", { name: "LED" }));
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    expect(screen.getByText(/An LED gives light/)).toBeInTheDocument();
    expect(onPass).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Next question" }));
    expect(screen.getByText("Question 2 of 2")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: "Resistor" }));
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    fireEvent.click(screen.getByRole("button", { name: "Finish quick check" }));

    expect(onPass).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("heading", { name: "Quick check complete!" })).toBeInTheDocument();
  });

  it("keeps the existing test pass threshold", () => {
    expect(passMark(4, true)).toBe(3);
    expect(passMark(4, false)).toBe(4);
  });
});
