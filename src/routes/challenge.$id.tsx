import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/challenge/$id")({
  component: ChallengePlaceholder,
});

function ChallengePlaceholder() {
  return <main className="mx-auto max-w-3xl px-4 py-8"><Link to="/learn" className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary"><ArrowLeft className="size-4" />Course map</Link><h1 className="mt-3 text-2xl font-extrabold">Challenge player</h1><p class="mt-3">No challenge is loaded. Module 1 currently uses the working lesson and multiple-choice player.</p></main>;
}
