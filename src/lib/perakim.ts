// פרקי המשנה בכל מסכת בבלי: שם הפרק והמקום שבו הוא מתחיל (מ-Sefaria: alt_structs.Chapters, scripts/gen-catalog-more.ts)

import data from "../data/perakim.json";
import { parseAmud } from "./catalog";

export interface Perek {
  n: number;
  he: string;
  /** העמוד שבו הפרק מתחיל, "13a" */
  section: string;
  /** הקטע בעמוד, אם הפרק לא מתחיל בראשו */
  segment: number;
}

const DATA = data as Record<string, { he: string; from: string }[]>;

export function perakimOf(bookEn: string): Perek[] {
  return (DATA[bookEn] ?? []).map((p, i) => {
    const [section, seg] = p.from.split(".");
    return { n: i + 1, he: p.he, section, segment: Number(seg ?? 1) };
  });
}

const order = (section: string, segment: number): number => {
  const a = parseAmud(section);
  return a ? (a.daf * 2 + (a.amud === "b" ? 1 : 0)) * 1000 + segment : -1;
};

/** הפרק שבו נמצא קטע מסוים בעמוד (ברירת מחדל: ראש העמוד) */
export function perekAt(bookEn: string, section: string, segment = 1): Perek | null {
  const at = order(section, segment);
  if (at < 0) return null;
  return perakimOf(bookEn).findLast((p) => order(p.section, p.segment) <= at) ?? null;
}

/** פרקים שמתחילים באמצע העמוד הזה */
export function perakimStartingIn(bookEn: string, section: string): Perek[] {
  return perakimOf(bookEn).filter((p) => p.section === section);
}
