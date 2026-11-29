import { cpp } from "@codemirror/lang-cpp";
import { HighlightStyle, indentUnit, syntaxHighlighting } from "@codemirror/language";
import { StateEffect, StateField, type Range } from "@codemirror/state";
import { Decoration, EditorView, type DecorationSet } from "@codemirror/view";
import { tags as t } from "@lezer/highlight";
import { basicSetup } from "codemirror";
import { useEffect, useRef } from "react";

const setLines = StateEffect.define<{ active: number; error: number }>();
const lineField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(deco, tr) {
    let next = deco.map(tr.changes);
    for (const e of tr.effects) {
      if (!e.is(setLines)) continue;
      const marks: Range<Decoration>[] = [];
      const add = (n: number, cls: string) => {
        if (n >= 1 && n <= tr.state.doc.lines) marks.push(Decoration.line({ class: cls }).range(tr.state.doc.line(n).from));
      };
      if (e.value.error > 0) add(e.value.error, "cm-error-line");
      if (e.value.active > 0 && e.value.active !== e.value.error) add(e.value.active, "cm-run-line");
      marks.sort((a, b) => a.from - b.from);
      next = Decoration.set(marks);
    }
    return next;
  },
  provide: (f) => EditorView.decorations.from(f),
});

const theme = EditorView.theme({
  "&": { backgroundColor: "var(--card)", color: "var(--foreground)", fontSize: "15px", height: "100%" },
  ".cm-content": { fontFamily: "var(--font-mono)", caretColor: "var(--foreground)" },
  ".cm-cursor": { borderLeftColor: "var(--foreground)" },
  ".cm-gutters": { backgroundColor: "var(--muted)", color: "var(--muted-foreground)", border: "none" },
  ".cm-activeLine": { backgroundColor: "color-mix(in oklab, var(--secondary) 60%, transparent)" },
  ".cm-activeLineGutter": { backgroundColor: "var(--secondary)" },
  ".cm-run-line": { backgroundColor: "color-mix(in oklab, var(--warning) 45%, transparent)" },
  ".cm-error-line": { backgroundColor: "color-mix(in oklab, var(--destructive) 28%, transparent)" },
  "&.cm-focused .cm-selectionBackground, .cm-selectionBackground": { backgroundColor: "color-mix(in oklab, var(--primary) 30%, transparent)" },
});
const colors = HighlightStyle.define([
  { tag: [t.keyword, t.typeName, t.modifier], color: "var(--primary)", fontWeight: "600" },
  { tag: [t.string, t.character], color: "var(--chart-2)" },
  { tag: [t.number, t.bool], color: "var(--chart-3)" },
  { tag: t.comment, color: "var(--muted-foreground)", fontStyle: "italic" },
  { tag: t.processingInstruction, color: "var(--chart-5)" },
]);

interface Props {
  value: string;
  onChange: (v: string) => void;
  activeLine: number;
  errorLine: number;
}

export default function CodeEditor({ value, onChange, activeLine, errorLine }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    if (!host.current) return;
    const v = new EditorView({
      doc: value,
      parent: host.current,
      extensions: [
        basicSetup,
        cpp(),
        indentUnit.of("  "),
        lineField,
        theme,
        syntaxHighlighting(colors),
        EditorView.contentAttributes.of({ "aria-label": "Code editor", autocapitalize: "off", autocorrect: "off", spellcheck: "false" }),
        EditorView.updateListener.of((u) => {
          if (u.docChanged) onChangeRef.current(u.state.doc.toString());
        }),
      ],
    });
    view.current = v;
    return () => {
      v.destroy();
      view.current = null;
    };
    // The editor is created once; later value changes are synced below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const v = view.current;
    if (v && v.state.doc.toString() !== value) v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: value } });
  }, [value]);

  useEffect(() => {
    const v = view.current;
    if (!v) return;
    v.dispatch({ effects: setLines.of({ active: activeLine, error: errorLine }) });
    const n = errorLine > 0 ? errorLine : activeLine;
    if (n >= 1 && n <= v.state.doc.lines) v.dispatch({ effects: EditorView.scrollIntoView(v.state.doc.line(n).from, { y: "nearest" }) });
  }, [activeLine, errorLine]);

  return <div ref={host} className="h-full min-h-64 overflow-hidden rounded-lg border" />;
}
