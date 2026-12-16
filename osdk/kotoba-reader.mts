// Minimal reader for Pure Kotoba S-form (kotoba/oac/v1): lists, vectors, maps, sets,
// strings, keywords, symbols, numbers and booleans. EDN reader tags are rejected.

export type Form =
  | { t: "list"; items: Form[] }
  | { t: "vec"; items: Form[] }
  | { t: "set"; items: Form[] }
  | { t: "map"; entries: Array<[Form, Form]> }
  | { t: "str"; v: string }
  | { t: "kw"; v: string }
  | { t: "sym"; v: string }
  | { t: "num"; v: number }
  | { t: "bool"; v: boolean }
  | { t: "nil" };

export function readForms(src: string): Form[] {
  let i = 0;
  const fail = (msg: string): never => {
    const line = src.slice(0, i).split("\n").length;
    throw new Error(`kotoba-reader: ${msg} at line ${line}`);
  };
  const skip = () => {
    for (;;) {
      const c = src[i];
      if (c === undefined) return;
      if (c === ";") { while (i < src.length && src[i] !== "\n") i++; continue; }
      if (/\s|,/.test(c)) { i++; continue; }
      return;
    }
  };
  const readSeq = (close: string): Form[] => {
    const out: Form[] = [];
    for (;;) {
      skip();
      if (i >= src.length) fail(`missing ${close}`);
      if (src[i] === close) { i++; return out; }
      out.push(read());
    }
  };
  const read = (): Form => {
    skip();
    const c = src[i];
    if (c === undefined) fail("unexpected end of input");
    if (c === "(") { i++; return { t: "list", items: readSeq(")") }; }
    if (c === "[") { i++; return { t: "vec", items: readSeq("]") }; }
    if (c === "{") {
      i++;
      const items = readSeq("}");
      if (items.length % 2 !== 0) fail("map with odd number of forms");
      const entries: Array<[Form, Form]> = [];
      for (let k = 0; k < items.length; k += 2) entries.push([items[k], items[k + 1]]);
      return { t: "map", entries };
    }
    if (c === "#") {
      if (src[i + 1] === "{") { i += 2; return { t: "set", items: readSeq("}") }; }
      fail("EDN reader tags are not allowed in Pure Kotoba S-form");
    }
    if (c === ")" || c === "]" || c === "}") fail(`unexpected ${c}`);
    if (c === '"') {
      i++;
      let s = "";
      for (;;) {
        const d = src[i++];
        if (d === undefined) fail("unterminated string");
        if (d === '"') break;
        if (d === "\\") {
          const e = src[i++];
          s += e === "n" ? "\n" : e === "t" ? "\t" : e;
        } else s += d;
      }
      return { t: "str", v: s };
    }
    const start = i;
    while (i < src.length && !/[\s,()[\]{}";]/.test(src[i])) i++;
    const tok = src.slice(start, i);
    if (tok.startsWith(":")) return { t: "kw", v: tok.slice(1) };
    if (tok === "true" || tok === "false") return { t: "bool", v: tok === "true" };
    if (tok === "nil") return { t: "nil" };
    if (/^-?\d+(\.\d+)?$/.test(tok)) return { t: "num", v: Number(tok) };
    return { t: "sym", v: tok };
  };
  const forms: Form[] = [];
  for (;;) {
    skip();
    if (i >= src.length) return forms;
    forms.push(read());
  }
}

export const kw = (f: Form | undefined) => (f?.t === "kw" ? f.v : undefined);
export const str = (f: Form | undefined) => (f?.t === "str" ? f.v : undefined);
export const items = (f: Form | undefined): Form[] =>
  f && (f.t === "list" || f.t === "vec" || f.t === "set") ? f.items : [];

/** Clauses of a declaration: `(head id (:k v...) ...)` -> Map(k -> first value). */
export function clauses(decl: Form[]): Map<string, Form> {
  const out = new Map<string, Form>();
  for (const c of decl) {
    if (c.t !== "list" || c.items[0]?.t !== "kw") continue;
    const key = c.items[0].v;
    if (out.has(key)) throw new Error(`kotoba-reader: duplicate clause :${key}`);
    out.set(key, c.items.length === 2 ? c.items[1] : { t: "vec", items: c.items.slice(1) });
  }
  return out;
}
