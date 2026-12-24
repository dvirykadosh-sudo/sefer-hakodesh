"use client";

import { useEffect } from "react";
import { NAME_VOWELS, PEOPLE, PLACES, vowelsOf } from "@/data/tanakh-names";

const BLOCK = "[data-seg]";
const bare = (s: string) => s.replace(/[֑-ׇ]/g, "");

/** כל המילים בתוך הקטעים, עם הטווח שלהן במסך (גם כשהאות הראשונה מעוטרת ונמצאת בצומת נפרד) */
export function wordsOf(el: Element): { w: string; range: Range }[] {
  const out: { w: string; range: Range }[] = [];
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let w = "";
  let s: [Node, number] | null = null;
  let e: [Node, number] | null = null;
  const push = () => {
    if (w && s && e) {
      const r = new Range();
      r.setStart(...s);
      r.setEnd(...e);
      out.push({ w, range: r });
    }
    w = "";
    s = null;
  };
  while (walk.nextNode()) {
    const n = walk.currentNode as Text;
    for (let i = 0; i < n.length; i++) {
      if (/[א-ת֑-ׇ]/.test(n.data[i]) && n.data[i] !== "־") {
        s ??= [n, i];
        e = [n, i + 1];
        w += n.data[i];
      } else push();
    }
  }
  push();
  return out;
}
const paint = (name: string, ranges: Range[]) => {
  if (typeof Highlight === "undefined" || !CSS.highlights) return;
  if (ranges.length) CSS.highlights.set(name, new Highlight(...ranges));
  else CSS.highlights.delete(name);
};
const inSet = (set: Set<string>, w: string) => {
  const b = bare(w);
  const name = set.has(b) ? b : b.length > 3 && /^[ובלכמהש]/.test(b) && set.has(b.slice(1)) ? b.slice(1) : null;
  return name !== null && (!NAME_VOWELS[name] || vowelsOf(w).endsWith(NAME_VOWELS[name]));
};

export const isName = (w: string) => inSet(PEOPLE, w) || inSet(PLACES, w);

/** צביעת שמות ומילים נדירות בלי לגעת בטקסט עצמו (CSS Custom Highlight API) */
export default function WordPaint({ names, rare, deps }: { names: boolean; rare: boolean; deps: string }) {
  useEffect(() => {
    let live = true;
    const run = async () => {
      const all = names || rare ? [...document.querySelectorAll(BLOCK)].flatMap(wordsOf) : [];
      paint("people", names ? all.filter((x) => inSet(PEOPLE, x.w)).map((x) => x.range) : []);
      paint("places", names ? all.filter((x) => inSet(PLACES, x.w)).map((x) => x.range) : []);
      if (!rare) return paint("rare", []);
      const r = await fetch("/api/lashon", { method: "POST", body: JSON.stringify({ op: "rare", text: all.map((x) => x.w).join(" ").slice(0, 38_000) }) }).then((x) => (x.ok ? x.json() : { words: [] })).catch(() => ({ words: [] }));
      const set = new Set<string>(r.words);
      if (live) paint("rare", all.filter((x) => set.has(bare(x.w))).map((x) => x.range));
    };
    const t = setTimeout(() => void run(), 250);
    return () => { live = false; clearTimeout(t); };
  }, [names, rare, deps]);
  useEffect(() => () => ["people", "places", "rare"].forEach((n) => paint(n, [])), []);
  return null;
}

/** המילה שנקראת עכשיו: charIndex בטקסט שנשלח להקראה ← המילה המתאימה בקטע */
export function paintSpoken(seg: number | null, text = "", charIndex = 0): void {
  const el = seg === null ? null : document.querySelector(`[data-seg="${seg}"]`);
  if (!el) return paint("spoken", []);
  const i = (text.slice(0, charIndex).match(/[א-ת][א-ת֑-ֽֿ-ׇ]*/g) ?? []).length;
  const w = wordsOf(el)[i];
  paint("spoken", w ? [w.range] : []);
}
