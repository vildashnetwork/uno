import { lex, SimError, type Tok } from "./lexer";

export type Expr =
  | { k: "num"; v: number; f: boolean }
  | { k: "str"; v: string }
  | { k: "id"; name: string; line: number }
  | { k: "un"; op: string; e: Expr }
  | { k: "inc"; op: string; pre: boolean; e: Expr; line: number }
  | { k: "bin"; op: string; l: Expr; r: Expr; line: number }
  | { k: "asg"; op: string; target: Expr; v: Expr; line: number }
  | { k: "cond"; c: Expr; a: Expr; b: Expr }
  | { k: "call"; name: string; args: Expr[]; line: number }
  | { k: "idx"; arr: string; i: Expr; line: number }
  | { k: "cast"; type: string; e: Expr };

export interface Decl {
  name: string;
  isArray: boolean;
  size: Expr | null;
  init: Expr | null;
  items: Expr[] | null;
}

export type Stmt =
  | { k: "var"; type: string; isConst: boolean; isStatic: boolean; decls: Decl[]; line: number }
  | { k: "expr"; e: Expr; line: number }
  | { k: "block"; body: Stmt[] }
  | { k: "if"; c: Expr; a: Stmt; b: Stmt | null; line: number }
  | { k: "while"; c: Expr; body: Stmt; line: number }
  | { k: "do"; c: Expr; body: Stmt; line: number }
  | { k: "for"; init: Stmt | null; c: Expr | null; step: Expr | null; body: Stmt; line: number }
  | { k: "ret"; e: Expr | null; line: number }
  | { k: "brk"; line: number }
  | { k: "cont"; line: number }
  | { k: "switch"; e: Expr; cases: { v: Expr | null; body: Stmt[] }[]; line: number }
  | { k: "empty" };

export interface Func {
  name: string;
  ret: string;
  params: { type: string; name: string }[];
  body: Stmt[];
  line: number;
}
export interface Program {
  funcs: Map<string, Func>;
  globals: Stmt[];
}

const TYPE_WORDS: Record<string, string> = {
  void: "void", int: "int", long: "i32", short: "i16", byte: "u8", char: "i8", bool: "bool", boolean: "bool",
  float: "float", double: "float", String: "String", word: "u16", uint8_t: "u8", int8_t: "i8", uint16_t: "u16",
  int16_t: "i16", uint32_t: "u32", int32_t: "i32", size_t: "u32",
};
const QUALS = new Set(["const", "static", "volatile", "unsigned", "signed"]);
const UNSIGNED: Record<string, string> = { int: "uint", i32: "u32", i16: "u16", i8: "u8" };
const NOT_YET = new Set(["class", "struct", "enum", "typedef", "template", "namespace", "using", "new", "delete", "goto", "union"]);
const PREC: Record<string, number> = {
  "||": 1, "&&": 2, "|": 3, "^": 4, "&": 5, "==": 6, "!=": 6, "<": 7, ">": 7, "<=": 7, ">=": 7,
  "<<": 8, ">>": 8, "+": 9, "-": 9, "*": 10, "/": 10, "%": 10,
};
const ASSIGN = new Set(["=", "+=", "-=", "*=", "/=", "%=", "&=", "|=", "^=", "<<=", ">>="]);

class Parser {
  toks: Tok[];
  p = 0;
  constructor(toks: Tok[]) {
    this.toks = toks;
  }
  peek(o = 0): Tok {
    return this.toks[Math.min(this.p + o, this.toks.length - 1)]!;
  }
  isOp(v: string, o = 0): boolean {
    const t = this.peek(o);
    return t.t === "op" && t.v === v;
  }
  isId(v: string): boolean {
    const t = this.peek();
    return t.t === "id" && t.v === v;
  }
  eat(v: string): boolean {
    if (this.isOp(v)) {
      this.p++;
      return true;
    }
    return false;
  }
  need(v: string): void {
    if (this.eat(v)) return;
    const prev = this.toks[this.p - 1];
    const cur = this.peek();
    const line = prev ? prev.line : cur.line;
    if (v === ";") throw new SimError(`A semicolon ; is missing. Add it at the end of line ${line}.`, line);
    if (cur.t === "eof" && v === "}") throw new SimError("A closing bracket } is missing. Every { needs its own }.", cur.line);
    const found = cur.t === "eof" ? "the end of the program" : `"${cur.v}"`;
    throw new SimError(`The simulator expected "${v}" here but found ${found}.`, cur.line);
  }
  ident(what: string): string {
    const t = this.peek();
    if (t.t !== "id") throw new SimError(`A ${what} is missing here. Found "${t.v}" instead.`, t.line);
    if (NOT_YET.has(t.v)) throw new SimError(`"${t.v}" is not supported in this simulator yet.`, t.line);
    this.p++;
    return t.v;
  }
  isTypeStart(o = 0): boolean {
    const t = this.peek(o);
    return t.t === "id" && (QUALS.has(t.v) || t.v in TYPE_WORDS);
  }
  parseType(): { type: string; isConst: boolean; isStatic: boolean } {
    let isConst = false;
    let isStatic = false;
    let uns = false;
    for (;;) {
      const t = this.peek();
      if (t.t !== "id" || !QUALS.has(t.v)) break;
      if (t.v === "const") isConst = true;
      if (t.v === "static") isStatic = true;
      if (t.v === "unsigned") uns = true;
      this.p++;
    }
    const t = this.peek();
    let type = "int";
    if (t.t === "id" && t.v in TYPE_WORDS) {
      type = TYPE_WORDS[t.v] ?? "int";
      this.p++;
      if (t.v === "long" || t.v === "short") {
        if (this.isId("long") || this.isId("int")) this.p++;
        if (this.isId("int")) this.p++;
      }
    } else if (!uns) {
      throw new SimError(`"${t.v}" is not a type this simulator knows. Use int, long, float, bool, char, byte or String.`, t.line);
    }
    if (this.isId("const")) {
      isConst = true;
      this.p++;
    }
    if (uns) type = UNSIGNED[type] ?? type;
    if (this.isOp("*") || this.isOp("&")) {
      throw new SimError("Pointers and references (* and &) are not supported in this simulator yet.", this.peek().line);
    }
    return { type, isConst, isStatic };
  }

  program(): Program {
    const funcs = new Map<string, Func>();
    const globals: Stmt[] = [];
    while (this.peek().t !== "eof") {
      const t = this.peek();
      if (t.t === "id" && NOT_YET.has(t.v)) throw new SimError(`"${t.v}" is not supported in this simulator yet.`, t.line);
      if (!this.isTypeStart()) {
        throw new SimError(`"${t.v}" cannot be here. Outside of functions you can only create variables and functions. Did you forget a type such as int or void?`, t.line);
      }
      const line = t.line;
      const ty = this.parseType();
      if (this.peek().t === "id" && this.isOp("(", 1)) {
        const name = this.ident("function name");
        this.need("(");
        const params: { type: string; name: string }[] = [];
        if (!this.isOp(")")) {
          if (this.isId("void") && this.isOp(")", 1)) this.p++;
          else {
            do {
              const pt = this.parseType();
              const pn = this.ident("parameter name");
              if (this.isOp("[")) throw new SimError("Passing an array to a function is not supported in this simulator yet.", this.peek().line);
              params.push({ type: pt.type, name: pn });
            } while (this.eat(","));
          }
        }
        this.need(")");
        if (!this.isOp("{")) {
          if (this.eat(";")) continue;
          this.need("{");
        }
        const body = this.block();
        if (funcs.has(name)) throw new SimError(`The function "${name}" is written two times. Each function must have its own name.`, line);
        funcs.set(name, { name, ret: ty.type, params, body, line });
      } else {
        globals.push(this.varRest(ty.type, ty.isConst, false, line));
      }
    }
    return { funcs, globals };
  }

  varRest(type: string, isConst: boolean, isStatic: boolean, line: number): Stmt {
    if (type === "void") throw new SimError("A variable cannot have the type void. Use int, float, bool or another type.", line);
    const decls: Decl[] = [];
    do {
      const name = this.ident("variable name");
      const d: Decl = { name, isArray: false, size: null, init: null, items: null };
      if (this.eat("[")) {
        d.isArray = true;
        if (!this.isOp("]")) d.size = this.expr();
        this.need("]");
        if (this.isOp("[")) throw new SimError("Arrays with two sets of [ ] are not supported in this simulator yet.", this.peek().line);
      }
      if (this.eat("=")) {
        if (this.eat("{")) {
          d.items = [];
          if (!this.isOp("}")) {
            do {
              if (this.isOp("}")) break;
              d.items.push(this.assign());
            } while (this.eat(","));
          }
          this.need("}");
        } else {
          if (d.isArray) throw new SimError("Give the values of an array inside { }, for example {1, 2, 3}.", this.peek().line);
          d.init = this.assign();
        }
      }
      decls.push(d);
    } while (this.eat(","));
    this.need(";");
    return { k: "var", type, isConst, isStatic, decls, line };
  }

  block(): Stmt[] {
    this.need("{");
    const body: Stmt[] = [];
    while (!this.isOp("}")) {
      if (this.peek().t === "eof") this.need("}");
      body.push(this.stmt());
    }
    this.need("}");
    return body;
  }

  stmt(): Stmt {
    const t = this.peek();
    const line = t.line;
    if (t.t === "op" && t.v === "{") return { k: "block", body: this.block() };
    if (t.t === "op" && t.v === ";") {
      this.p++;
      return { k: "empty" };
    }
    if (t.t === "id") {
      if (NOT_YET.has(t.v)) throw new SimError(`"${t.v}" is not supported in this simulator yet.`, line);
      switch (t.v) {
        case "if": {
          this.p++;
          this.need("(");
          const c = this.expr();
          this.need(")");
          if (this.isOp(";")) throw new SimError("There is a semicolon ; right after if (...). Remove it, or the if will do nothing.", line);
          const a = this.stmt();
          let b: Stmt | null = null;
          if (this.isId("else")) {
            this.p++;
            b = this.stmt();
          }
          return { k: "if", c, a, b, line };
        }
        case "else":
          throw new SimError('This "else" has no "if" before it. Check your { } brackets.', line);
        case "while": {
          this.p++;
          this.need("(");
          const c = this.expr();
          this.need(")");
          return { k: "while", c, body: this.stmt(), line };
        }
        case "do": {
          this.p++;
          const body = this.stmt();
          if (!this.isId("while")) throw new SimError('A "do" block must end with while (...);', this.peek().line);
          this.p++;
          this.need("(");
          const c = this.expr();
          this.need(")");
          this.need(";");
          return { k: "do", c, body, line };
        }
        case "for": {
          this.p++;
          this.need("(");
          let init: Stmt | null = null;
          if (!this.eat(";")) {
            if (this.isTypeStart()) {
              const ty = this.parseType();
              init = this.varRest(ty.type, ty.isConst, false, line);
            } else {
              init = { k: "expr", e: this.expr(), line };
              this.need(";");
            }
          }
          const c = this.isOp(";") ? null : this.expr();
          this.need(";");
          const step = this.isOp(")") ? null : this.expr();
          this.need(")");
          return { k: "for", init, c, step, body: this.stmt(), line };
        }
        case "return": {
          this.p++;
          const e = this.isOp(";") ? null : this.expr();
          this.need(";");
          return { k: "ret", e, line };
        }
        case "break":
          this.p++;
          this.need(";");
          return { k: "brk", line };
        case "continue":
          this.p++;
          this.need(";");
          return { k: "cont", line };
        case "switch": {
          this.p++;
          this.need("(");
          const e = this.expr();
          this.need(")");
          this.need("{");
          const cases: { v: Expr | null; body: Stmt[] }[] = [];
          while (!this.isOp("}")) {
            let v: Expr | null = null;
            if (this.isId("case")) {
              this.p++;
              v = this.ternary();
            } else if (this.isId("default")) this.p++;
            else throw new SimError('Inside switch { } each part must start with "case value:" or "default:".', this.peek().line);
            this.need(":");
            const body: Stmt[] = [];
            while (!this.isId("case") && !this.isId("default") && !this.isOp("}")) {
              if (this.peek().t === "eof") this.need("}");
              body.push(this.stmt());
            }
            cases.push({ v, body });
          }
          this.need("}");
          return { k: "switch", e, cases, line };
        }
        default:
      }
      if (this.isTypeStart()) {
        const ty = this.parseType();
        return this.varRest(ty.type, ty.isConst, ty.isStatic, line);
      }
    }
    const e = this.expr();
    this.need(";");
    return { k: "expr", e, line };
  }

  expr(): Expr {
    return this.assign();
  }
  assign(): Expr {
    const left = this.ternary();
    const t = this.peek();
    if (t.t === "op" && ASSIGN.has(t.v)) {
      this.p++;
      if (left.k !== "id" && left.k !== "idx") {
        throw new SimError("The left side of = must be a variable. To compare two values use == (two equal signs).", t.line);
      }
      return { k: "asg", op: t.v, target: left, v: this.assign(), line: t.line };
    }
    return left;
  }
  ternary(): Expr {
    const c = this.binary(1);
    if (this.eat("?")) {
      const a = this.assign();
      this.need(":");
      const b = this.assign();
      return { k: "cond", c, a, b };
    }
    return c;
  }
  binary(min: number): Expr {
    let left = this.unary();
    for (;;) {
      const t = this.peek();
      const pr = t.t === "op" ? PREC[t.v] : undefined;
      if (pr === undefined || pr < min) return left;
      this.p++;
      const right = this.binary(pr + 1);
      left = { k: "bin", op: t.v, l: left, r: right, line: t.line };
    }
  }
  unary(): Expr {
    const t = this.peek();
    if (t.t === "op") {
      if (t.v === "!" || t.v === "-" || t.v === "+" || t.v === "~") {
        this.p++;
        return { k: "un", op: t.v, e: this.unary() };
      }
      if (t.v === "++" || t.v === "--") {
        this.p++;
        const e = this.unary();
        if (e.k !== "id" && e.k !== "idx") throw new SimError(`${t.v} can only be used on a variable.`, t.line);
        return { k: "inc", op: t.v, pre: true, e, line: t.line };
      }
      if (t.v === "*" || t.v === "&") throw new SimError("Pointers and references (* and &) are not supported in this simulator yet.", t.line);
      if (t.v === "(" && this.isTypeStart(1)) {
        this.p++;
        const ty = this.parseType();
        this.need(")");
        return { k: "cast", type: ty.type, e: this.unary() };
      }
    }
    return this.postfix();
  }
  postfix(): Expr {
    let e = this.primary();
    for (;;) {
      const t = this.peek();
      if (t.t !== "op") return e;
      if (t.v === "++" || t.v === "--") {
        if (e.k !== "id" && e.k !== "idx") throw new SimError(`${t.v} can only be used on a variable.`, t.line);
        this.p++;
        e = { k: "inc", op: t.v, pre: false, e, line: t.line };
      } else if (t.v === "->" || t.v === "::") {
        throw new SimError(`"${t.v}" is not supported in this simulator yet.`, t.line);
      } else return e;
    }
  }
  args(): Expr[] {
    const args: Expr[] = [];
    this.need("(");
    if (!this.isOp(")")) {
      do args.push(this.assign());
      while (this.eat(","));
    }
    this.need(")");
    return args;
  }
  primary(): Expr {
    const t = this.peek();
    if (t.t === "num") {
      this.p++;
      return { k: "num", v: t.n, f: t.f };
    }
    if (t.t === "str") {
      this.p++;
      return { k: "str", v: t.v };
    }
    if (t.t === "id") {
      if (NOT_YET.has(t.v)) throw new SimError(`"${t.v}" is not supported in this simulator yet.`, t.line);
      if (t.v in TYPE_WORDS && this.isOp("(", 1)) {
        this.p += 2;
        const e = this.expr();
        this.need(")");
        return { k: "cast", type: TYPE_WORDS[t.v] ?? "int", e };
      }
      this.p++;
      if (this.isOp("(")) return { k: "call", name: t.v, args: this.args(), line: t.line };
      if (this.isOp(".")) {
        this.p++;
        const m = this.ident("function name after the dot");
        if (!this.isOp("(")) throw new SimError(`After "${t.v}.${m}" the simulator expected ( ).`, t.line);
        return { k: "call", name: `${t.v}.${m}`, args: this.args(), line: t.line };
      }
      if (this.isOp("[")) {
        this.p++;
        const i = this.expr();
        this.need("]");
        if (this.isOp("[")) throw new SimError("Arrays with two sets of [ ] are not supported in this simulator yet.", t.line);
        return { k: "idx", arr: t.v, i, line: t.line };
      }
      return { k: "id", name: t.v, line: t.line };
    }
    if (t.t === "op" && t.v === "(") {
      this.p++;
      const e = this.expr();
      this.need(")");
      return e;
    }
    if (t.t === "eof") throw new SimError("The program ends too early. A closing bracket } or a value is missing.", t.line);
    throw new SimError(`"${t.v}" cannot be here. A value or a variable name was expected.`, t.line);
  }
}

export function parse(src: string): Program {
  return new Parser(lex(src)).program();
}
