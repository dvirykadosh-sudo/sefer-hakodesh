// עזרים טהורים לתוצאות החיפוש שנטענו: פילוח לפי ספר ומיון לפי סדר הספרייה. נבדקים ב-selftest.

import { BOOKS } from "./catalog";
import { parseUrlRef } from "./refs";
import type { SearchHit } from "./search";

const bookIndex = new Map(BOOKS.map((b, i) => [b.en, i]));

export function bookOfHit(h: Pick<SearchHit, "studyRef">): { en: string; he: string } | null {
  const b = h.studyRef ? parseUrlRef(h.studyRef)?.book : null;
  return b ? { en: b.en, he: b.he } : null;
}

/** כמה תוצאות בכל ספר — מהגדול לקטן (ובשוויון: לפי סדר הספרייה) */
export function hitsByBook(hits: Pick<SearchHit, "studyRef">[]): { en: string; he: string; n: number }[] {
  const m = new Map<string, { en: string; he: string; n: number }>();
  for (const h of hits) {
    const b = bookOfHit(h);
    if (!b) continue;
    const e = m.get(b.en) ?? { ...b, n: 0 };
    e.n++;
    m.set(b.en, e);
  }
  return [...m.values()].sort((a, b) => b.n - a.n || (bookIndex.get(a.en) ?? 0) - (bookIndex.get(b.en) ?? 0));
}

/** מיון לפי סדר הספרים בספרייה (תנ״ך → משנה → ... ), ובתוך ספר לפי מראה המקום */
export function sortHitsByBookOrder<T extends Pick<SearchHit, "studyRef" | "ref">>(hits: T[]): T[] {
  const key = (h: T) => {
    const b = bookOfHit(h);
    return b ? (bookIndex.get(b.en) ?? 99999) : 99999;
  };
  return [...hits].sort((a, b) => key(a) - key(b) || a.ref.localeCompare(b.ref, "en", { numeric: true }));
}

/** תעתיק לטיני נפוץ של שמות ספרי התנ״ך (bereshit → Genesis) */
const TRANSLIT: Record<string, string> = {
  bereshit: "Genesis", breshit: "Genesis", shemot: "Exodus", shmot: "Exodus", vayikra: "Leviticus", bamidbar: "Numbers", devarim: "Deuteronomy", dvarim: "Deuteronomy",
  yehoshua: "Joshua", shoftim: "Judges", shmuel: "I Samuel", shemuel: "I Samuel", melachim: "I Kings", yeshayahu: "Isaiah", yeshaya: "Isaiah", yirmiyahu: "Jeremiah", yechezkel: "Ezekiel",
  hoshea: "Hosea", yoel: "Joel", amos: "Amos", ovadia: "Obadiah", yona: "Jonah", micha: "Micah", nachum: "Nahum", chavakuk: "Habakkuk", tzefania: "Zephaniah", chagai: "Haggai", zecharia: "Zechariah", malachi: "Malachi",
  tehilim: "Psalms", mishle: "Proverbs", iyov: "Job", shirhashirim: "Song of Songs", rut: "Ruth", eicha: "Lamentations", kohelet: "Ecclesiastes", ester: "Esther", daniel: "Daniel", ezra: "Ezra", nechemia: "Nehemiah", divrehayamim: "I Chronicles",
  avot: "Pirkei Avot", pirkeavot: "Pirkei Avot",
};

/** נרמול תעתיק: אותיות בלבד, kh→ch, צמצום כפולים, בלי h/i/e שבסוף ובלי ei/ai ארוכים */
export function latinKey(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z]/g, "")
    .replace(/kh/g, "ch")
    .replace(/ei/g, "e")
    .replace(/ai/g, "a")
    .replace(/ii/g, "i")
    .replace(/(.)\1+/g, "$1")
    .replace(/(ah|h)$/, "a")
    .replace(/[ie]$/, "");
}

/** ספרים לפי שאילתה באותיות לטיניות: שם Sefaria או תעתיק עברי ("bereshit", "berachot", "bava metzia") */
export function latinBooks(q: string, limit = 4): (typeof BOOKS)[number][] {
  if (!/^[a-z\s'-]{3,40}$/i.test(q.trim())) return [];
  const k = latinKey(q);
  const tr = Object.entries(TRANSLIT).find(([t]) => latinKey(t) === k)?.[1];
  const out = tr ? BOOKS.filter((b) => b.en === tr) : [];
  for (const b of BOOKS) {
    if (out.length >= limit) break;
    const bk = latinKey(b.en.replace(/^(Mishnah|Tosefta|Jerusalem Talmud) /, ""));
    if (!out.includes(b) && (bk === k || (k.length >= 4 && bk.startsWith(k)))) out.push(b);
  }
  return out.slice(0, limit);
}

/** סינון פריטי התפריט לפי מילה (בלי ניקוד וגרשיים) — טהור, תפריט הטלפון; נבדק ב-selftest */
export function filterMenu<T extends { label: string }>(items: T[], q: string): T[] {
  const norm = (x: string) => x.replace(/[\u0591-\u05C7"'״׳]/g, "").trim();
  const words = norm(q).split(/\s+/).filter(Boolean);
  if (!words.length) return items;
  return items.filter((it) => words.every((w) => norm(it.label).includes(w)));
}
