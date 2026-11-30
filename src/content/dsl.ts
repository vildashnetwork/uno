// Lessons are written as plain text with a few marks, so a teacher can write one without code.
// One mark starts each line:
//   # Heading            W: word = meaning        L: an everyday comparison
//   - list item          ! a note                 ?? a note for teacher review
//   | cell | cell |      (first table row is the heading row)
//   ``` ... ```          a block of code
//   Q: question   then   * the right answer   o a wrong answer   Y: why
// Any other line is a paragraph.
import type { Block, Challenge, Lesson, QuizQ } from "./types";

export function parseLesson(text: string): { blocks: Block[]; quiz: QuizQ[] } {
  const blocks: Block[] = [];
  const quiz: QuizQ[] = [];
  const lines = text.replace(/\r/g, "").split("\n");
  let q: QuizQ | null = null;
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i] ?? "";
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("```")) {
      const code: string[] = [];
      for (i++; i < lines.length && !(lines[i] ?? "").trim().startsWith("```"); i++) code.push(lines[i] ?? "");
      blocks.push({ t: "code", code: code.join("\n") });
      continue;
    }
    if (line.startsWith("Q:")) {
      q = { q: line.slice(2).trim(), options: [], answer: 0, why: "" };
      quiz.push(q);
      continue;
    }
    if (q && (line.startsWith("* ") || line.startsWith("o "))) {
      if (line.startsWith("* ")) q.answer = q.options.length;
      q.options.push(line.slice(2).trim());
      continue;
    }
    if (q && line.startsWith("Y:")) {
      q.why = line.slice(2).trim();
      continue;
    }
    if (line.startsWith("# ")) blocks.push({ t: "h", text: line.slice(2).trim() });
    else if (line.startsWith("W:")) {
      const k = line.indexOf("=");
      blocks.push({ t: "word", word: line.slice(2, k < 0 ? undefined : k).trim(), meaning: k < 0 ? "" : line.slice(k + 1).trim() });
    } else if (line.startsWith("L:")) blocks.push({ t: "like", text: line.slice(2).trim() });
    else if (line.startsWith("??")) blocks.push({ t: "review", text: line.slice(2).trim() });
    else if (line.startsWith("! ")) blocks.push({ t: "note", text: line.slice(2).trim() });
    else if (line.startsWith("- ")) {
      const last = blocks[blocks.length - 1];
      if (last && last.t === "list" && (lines[i - 1] ?? "").trim().startsWith("- ")) last.items.push(line.slice(2).trim());
      else blocks.push({ t: "list", items: [line.slice(2).trim()] });
    } else if (line.startsWith("|")) {
      const cells = line.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      const last = blocks[blocks.length - 1];
      if (last && last.t === "table" && (lines[i - 1] ?? "").trim().startsWith("|")) last.rows.push(cells);
      else blocks.push({ t: "table", head: cells, rows: [] });
    } else blocks.push({ t: "p", text: line });
  }
  return { blocks, quiz: quiz.filter((x) => x.options.length >= 2) };
}

export function lesson(id: string, text: string, challenge: Challenge | null = null): Lesson {
  return { id, ...parseLesson(text), challenge };
}
