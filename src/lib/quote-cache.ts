"use client";

type Quote = { html?: string; error?: string };
const mem = new Map<string, Promise<Quote>>();

/** הלשון המלאה של מקור שמצוטט במפת המחלוקות; נשמרת לכל הביקור, וכישלון לא נשמר */
export function loadQuote(ref: string): Promise<Quote> {
  let p = mem.get(ref);
  if (!p) {
    p = fetch(`/api/quote?ref=${encodeURIComponent(ref)}`)
      .then(async (r) => {
        const d = (await r.json()) as Quote;
        return r.ok ? { html: d.html } : { error: d.error ?? "הטעינה נכשלה" };
      })
      .catch(() => ({ error: "הטעינה נכשלה" }))
      .then((q: Quote) => (q.error && mem.delete(ref), q));
    mem.set(ref, p);
  }
  return p;
}
