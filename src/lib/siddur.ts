import "server-only";
import fs from "node:fs";
import path from "node:path";
import { condOf, type Cond } from "./siddur-day";

export interface SiddurPart { id: string; he: string; ref: string; x: string[] }
export interface SiddurGroup { id: string; he: string; parts: SiddurPart[] }
interface Siddur { title: string; version: string; license: string; source: string; groups: SiddurGroup[] }

let mem: Siddur | null = null;
/** סידור נוסח עדות המזרח, מהדורת Shaliehsaboo (CC0) מתוך Sefaria, שמור מקומית */
export function getSiddur(): Siddur {
  mem ??= JSON.parse(fs.readFileSync(path.join(process.cwd(), "content", "siddur", "edot-hamizrach.json"), "utf8")) as Siddur;
  return mem;
}
export const getService = (id: string) => getSiddur().groups.find((g) => g.id === id) ?? null;

const NIKUD = /[\u05b0-\u05bc\u05c1\u05c2\u05c7]/g;
export const bare = (s: string) => s.replace(/<br>/g, " ").replace(/<[^>]+>/g, "").replace(/[\u0591-\u05bd\u05bf-\u05c7]/g, "").replace(/[־׀]/g, " ").replace(/\s+/g, " ").trim();
const voweled = (s: string) => (s.match(NIKUD) ?? []).length > Math.max(2, s.replace(/<[^>]+>/g, "").length * 0.12);

interface Node { small: boolean; html: string; kids: Node[] }
/** עץ של תגי small בלבד; שאר התגים (b, big, br) נשארים כמחרוזת */
function tree(x: string): Node {
  const root: Node = { small: false, html: "", kids: [] };
  const st = [root];
  for (const tok of x.split(/(<\/?small>)/)) {
    if (tok === "<small>") { const n: Node = { small: true, html: "", kids: [] }; st[st.length - 1].kids.push(n); st.push(n); }
    else if (tok === "</small>") { if (st.length > 1) st.pop(); }
    else if (tok) st[st.length - 1].kids.push({ small: false, html: tok, kids: [] });
  }
  return root;
}
const raw = (n: Node): string => n.html + n.kids.map(raw).join("");
const tidy = (h: string) => h.replace(/<big>/g, "").replace(/<\/big>/g, "");

function render(n: Node): string {
  if (!n.small) return n.html ? tidy(n.html) : n.kids.map(render).join("");
  const text = raw(n);
  if (!voweled(text)) {
    const b = bare(text);
    if (/^\[?אמן\]?$/.test(b)) return `<span class="sd-amen">${b}</span>`;
    const c = condOf(b);
    return `<span class="sd-ins"${c ? ` data-label="${c}"` : ""}>${n.kids.map((k) => (k.small ? render({ ...k, small: false, html: "" }) : tidy(k.html))).join("")}</span>`;
  }
  const first = n.kids.find((k) => k.small || k.html.trim());
  const c = first?.small && !voweled(raw(first)) ? condOf(bare(raw(first))) : null;
  return `<span class="sd-sm"${c ? ` data-cond="${c}"` : ""}>${n.kids.map(render).join("")}</span>`;
}

export interface SdSeg { html: string; kind: "title" | "ins" | "text"; cond: Cond | null; small: boolean }

/** מעבד חלק מהסידור: הוראות מופרדות מהנוסח, ותוספות של ימים מיוחדים מקבלות סימון של היום שלהן */
export function segments(p: SiddurPart): SdSeg[] {
  let run: { c: Cond; open: boolean } | null = null;
  return p.x.filter(Boolean).map((x) => {
    const plain = bare(x);
    if (/^<big>/.test(x) && plain.length < 60) { run = null; return { html: plain, kind: "title", cond: null, small: false }; }
    const t = tree(x);
    const small = t.kids.every((k) => k.small || !k.html.replace(/<br>/g, "").trim());
    if (!voweled(x)) {
      let c = condOf(plain);
      // ברכת השנים מתחלפת בז׳ במרחשוון ולא בשמיני עצרת
      const next = p.x[p.x.indexOf(x) + 1];
      if ((c === "summer" || c === "winter") && next && /^(ברכנו|ברך עלינו)/.test(bare(next))) c = c === "summer" ? "dewSummer" : "dewWinter";
      run = c ? { c, open: true } : null;
      return { html: `<span class="sd-ins"${c ? ` data-label="${c}"` : ""}>${plain}</span>`, kind: "ins", cond: null, small };
    }
    let cond: Cond | null = null;
    if (run) {
      if (small) cond = run.c;
      else { cond = run.open ? run.c : null; run = null; }
      if (run) run.open = false;
    }
    let html = t.kids.map(render).join("");
    // "בקיץ: … בחורף: …" באותה שורה
    if (/data-label="summer"/.test(html) && /data-label="winter"/.test(html)) html = html.replace(/(<span class="sd-ins" data-label="(summer|winter)">[^<]*<\/span>)([^<]*)/g, '<span class="sd-sw" data-cond="$2">$1$3</span>');
    // מזמור ליום: הכותרת והמזמור עצמו (הקטע הבא)
    const dl = /data-label="(d\d)"/.exec(html);
    if (dl) { cond = dl[1] as Cond; run = { c: cond, open: true }; }
    return { html, kind: "text", cond, small };
  });
}

export function searchSiddur(q: string) {
  const n = bare(q);
  if (n.length < 2) return [];
  const out: { href: string; group: string; part: string; snippet: string }[] = [];
  for (const g of getSiddur().groups) for (const p of g.parts) {
    const name = bare(p.he).includes(n);
    const xs = p.x.map(bare);
    const i = xs.findIndex((x) => x.includes(n));
    if (i < 0 && !name) continue;
    const s = i >= 0 ? xs[i] : xs[1] ?? "";
    const at = Math.max(0, s.indexOf(n) - 50);
    out.push({ href: `/siddur/${g.id}#${p.id}`, group: g.he, part: p.he, snippet: (at ? "…" : "") + s.slice(at, at + 150) });
  }
  return out.slice(0, 60);
}
