export class SimError extends Error {
  line: number;
  constructor(message: string, line: number) {
    super(message);
    this.name = "SimError";
    this.line = line;
  }
}

export interface Tok {
  t: "num" | "str" | "id" | "op" | "eof";
  v: string;
  n: number;
  f: boolean;
  line: number;
}

const OPS = ["<<=", ">>=", "==", "!=", "<=", ">=", "&&", "||", "++", "--", "+=", "-=", "*=", "/=", "%=", "&=", "|=", "^=", "<<", ">>", "->", "::"];
const SINGLE = "+-*/%=<>!&|^~?:;,.(){}[]";
const HEADERS = new Set(["Arduino.h"]);
const ESC: Record<string, string> = { n: "\n", t: "\t", r: "\r", "0": "\0", "\\": "\\", '"': '"', "'": "'" };

export function lex(src: string, startLine = 1, defines: Map<string, Tok[]> = new Map()): Tok[] {
  const out: Tok[] = [];
  const n = src.length;
  let i = 0;
  let line = startLine;
  const numRe = /0[xX][0-9a-fA-F]+|0[bB][01]+|\d+\.?\d*(?:[eE][+-]?\d+)?|\.\d+/y;
  const idRe = /[A-Za-z_]\w*/y;
  while (i < n) {
    const c = src.charAt(i);
    if (c === "\n") {
      line++;
      i++;
      continue;
    }
    if (c === " " || c === "\t" || c === "\r") {
      i++;
      continue;
    }
    if (c === "/" && src.charAt(i + 1) === "/") {
      while (i < n && src.charAt(i) !== "\n") i++;
      continue;
    }
    if (c === "/" && src.charAt(i + 1) === "*") {
      const end = src.indexOf("*/", i + 2);
      if (end < 0) throw new SimError("A comment that starts with /* is never closed with */.", line);
      for (let k = i; k < end; k++) if (src.charAt(k) === "\n") line++;
      i = end + 2;
      continue;
    }
    if (c === "#") {
      let j = src.indexOf("\n", i);
      if (j < 0) j = n;
      const text = src.slice(i + 1, j).trim();
      i = j;
      const inc = /^include\s*[<"]([^>"]+)[>"]/.exec(text);
      if (inc) {
        const name = inc[1] ?? "";
        if (!HEADERS.has(name)) {
          throw new SimError(`The library "${name}" is not supported in this simulator yet. See the "What the simulator supports" page.`, line);
        }
        continue;
      }
      const def = /^define\s+([A-Za-z_]\w*)\s+(.+)$/.exec(text);
      if (def) {
        const body = (def[2] ?? "").replace(/\/\/.*$/, "");
        defines.set(def[1] ?? "", lex(body, line, defines).filter((t) => t.t !== "eof"));
        continue;
      }
      throw new SimError(`The line "#${text}" is not supported in this simulator yet.`, line);
    }
    if ((c >= "0" && c <= "9") || (c === "." && /\d/.test(src.charAt(i + 1)))) {
      numRe.lastIndex = i;
      const m = numRe.exec(src);
      const text = m ? m[0] : c;
      i += text.length;
      const hex = /^0[xX]/.test(text);
      const bin = /^0[bB]/.test(text);
      let f = !hex && !bin && /[.eE]/.test(text);
      while (/[uUlLfF]/.test(src.charAt(i))) {
        if (/[fF]/.test(src.charAt(i))) f = true;
        i++;
      }
      const val = bin ? parseInt(text.slice(2), 2) : Number(text);
      out.push({ t: "num", v: text, n: val, f, line });
      continue;
    }
    if (/[A-Za-z_]/.test(c)) {
      idRe.lastIndex = i;
      const m = idRe.exec(src);
      const text = m ? m[0] : c;
      i += text.length;
      const sub = defines.get(text);
      if (sub) for (const t of sub) out.push({ ...t, line });
      else out.push({ t: "id", v: text, n: 0, f: false, line });
      continue;
    }
    if (c === '"') {
      let s = "";
      i++;
      for (;;) {
        if (i >= n || src.charAt(i) === "\n") throw new SimError('A text that starts with " is never closed. Add a second " at the end of the text.', line);
        const ch = src.charAt(i);
        if (ch === '"') break;
        if (ch === "\\") {
          s += ESC[src.charAt(i + 1)] ?? src.charAt(i + 1);
          i += 2;
        } else {
          s += ch;
          i++;
        }
      }
      i++;
      out.push({ t: "str", v: s, n: 0, f: false, line });
      continue;
    }
    if (c === "'") {
      let ch = src.charAt(i + 1);
      let len = 3;
      if (ch === "\\") {
        ch = ESC[src.charAt(i + 2)] ?? src.charAt(i + 2);
        len = 4;
      }
      if (src.charAt(i + len - 1) !== "'") throw new SimError("A single character must be written between two ' marks, like 'A'. Use \" \" for longer text.", line);
      i += len;
      out.push({ t: "num", v: ch, n: ch.charCodeAt(0), f: false, line });
      continue;
    }
    const three = src.substr(i, 3);
    const two = src.substr(i, 2);
    if (OPS.includes(three)) {
      out.push({ t: "op", v: three, n: 0, f: false, line });
      i += 3;
    } else if (OPS.includes(two)) {
      out.push({ t: "op", v: two, n: 0, f: false, line });
      i += 2;
    } else if (SINGLE.includes(c)) {
      out.push({ t: "op", v: c, n: 0, f: false, line });
      i += 1;
    } else {
      throw new SimError(`The character "${c}" is not allowed here.`, line);
    }
  }
  out.push({ t: "eof", v: "", n: 0, f: false, line });
  return out;
}
