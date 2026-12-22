import { Lightbulb, MessageCircleQuestion } from "lucide-react";
import type { Block } from "@/content/types";
import { DIAGRAMS } from "@/components/lesson/CircuitDiagrams";

export function LessonBlocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="space-y-4 text-base leading-relaxed">
      {blocks.map((b, i) => {
        switch (b.t) {
          case "p":
            return <p key={i}>{b.text}</p>;
          case "h":
            return (
              <h2 key={i} className="pt-2 text-xl font-bold">
                {b.text}
              </h2>
            );
          case "word":
            return (
              <div key={i} className="rounded-lg border-l-4 border-primary bg-secondary px-4 py-3">
                <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                  New word
                </p>
                <p>
                  <strong>{b.word}:</strong> {b.meaning}
                </p>
              </div>
            );
          case "like":
            return (
              <div
                key={i}
                className="flex gap-3 rounded-lg bg-accent px-4 py-3 text-accent-foreground"
              >
                <Lightbulb className="mt-1 size-5 shrink-0" aria-hidden="true" />
                <p>
                  <strong>It is like this: </strong>
                  {b.text}
                </p>
              </div>
            );
          case "list":
            return (
              <ul key={i} className="list-disc space-y-1.5 pl-6">
                {b.items.map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
            );
          case "code":
            return (
              <pre
                key={i}
                className="overflow-x-auto rounded-lg border bg-muted p-3 font-mono text-sm leading-6"
              >
                <code>{b.code}</code>
              </pre>
            );
          case "table":
            return (
              <div key={i} className="overflow-x-auto rounded-lg border">
                <table className="w-full min-w-max text-left text-sm">
                  <thead className="bg-secondary">
                    <tr>
                      {b.head.map((h, k) => (
                        <th key={k} scope="col" className="px-3 py-2 font-bold">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.rows.map((r, k) => (
                      <tr key={k} className="border-t">
                        {r.map((c, j) => (
                          <td key={j} className={j === 0 ? "px-3 py-2 font-semibold" : "px-3 py-2"}>
                            {c}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case "note":
            return (
              <div key={i} className="flex gap-3 rounded-lg border px-4 py-3">
                <MessageCircleQuestion
                  className="mt-1 size-5 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                    Practical note
                  </p>
                  <p className="mt-1">{b.text}</p>
                </div>
              </div>
            );
          case "diagram": {
            const Diagram = DIAGRAMS[b.kind];
            if (!Diagram) return null;
            return (
              <section key={i} className="rounded-3xl border bg-card p-4 shadow-sm sm:p-5">
                <Diagram />
                {b.caption && (
                  <p className="mt-2 text-sm text-center text-muted-foreground">{b.caption}</p>
                )}
              </section>
            );
          }
        }
      })}
    </div>
  );
}
