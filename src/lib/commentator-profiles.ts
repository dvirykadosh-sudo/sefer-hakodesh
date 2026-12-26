import "server-only";
// פרופיל מפרש = נתוני המסד (מחלוקות) + נתוני Sefaria (ביוגרפיה, שנים, מקומות).

import { within } from "./within";
import { unstable_cache } from "next/cache";
import { getAuthor as fetchAuthor, getAuthorWorks as fetchWorks, type AuthorProfile } from "./sefaria";
import { APPROX_YEARS, classifyCommentator, topicForCommentator, type Era } from "./commentators";
import { getAllDisputes, getCommentatorList } from "./disputes-server";
import type { DisputeDTO } from "./disputes";

// נשמר יממה. כישלון נזרק ולכן לא נשמר
const getAuthor = unstable_cache(fetchAuthor, ["author-v1"], { revalidate: 86_400 });
export const getAuthorWorks = unstable_cache(fetchWorks, ["author-works-v1"], { revalidate: 86_400 });

export interface CommentatorProfile {
  slug: string;
  nameHe: string;
  era: Era;
  disputes: number;
  profile: AuthorProfile | null;
  years: { from: number; to: number; approx: boolean } | null;
}

function yearsOf(slug: string, p: AuthorProfile | null): CommentatorProfile["years"] {
  if (p?.birthYear || p?.deathYear) {
    const from = p.birthYear ?? p.deathYear! - 60;
    const to = p.deathYear ?? p.birthYear! + 60;
    return { from, to, approx: !(p.birthYear && p.deathYear) };
  }
  const a = APPROX_YEARS[slug];
  return a ? { ...a, approx: true } : null;
}

async function mapLimit<T, R>(items: T[], limit: number, fn: (t: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (i < items.length) {
        const k = i++;
        out[k] = await fn(items[k]);
      }
    }),
  );
  return out;
}

export async function getCommentatorProfiles(): Promise<CommentatorProfile[]> {
  const list = await getCommentatorList();
  // תקרה לכל הרשימה יחד: מי שלא הגיע בזמן מוצג בלי פרופיל, ויופיע בטעינה הבאה
  const deadline = Date.now() + 10_000;
  return mapLimit(list, 4, async (c) => {
    const topic = topicForCommentator(c.slug);
    const profile = topic ? await within(getAuthor(topic), Math.max(50, deadline - Date.now())).catch(() => null) : null;
    return { ...c, profile, years: yearsOf(c.slug, profile) };
  });
}

/** שנות החיים של כל המפרשים, לציר בני הדור */
export const knownYears = unstable_cache(async () => (await getCommentatorProfiles()).flatMap((c) => (c.years ? [{ slug: c.slug, he: c.nameHe, from: c.years.from, to: c.years.to }] : [])), ["sage-years-v1"], { revalidate: 86_400 });

export interface Relation {
  slug: string;
  nameHe: string;
  agree: number;
  disagree: number;
}

export interface CommentatorPage extends CommentatorProfile {
  entries: { dispute: DisputeDTO; position: number }[];
  relations: Relation[];
}

export async function getCommentatorPage(slug: string): Promise<CommentatorPage | null> {
  const list = await getCommentatorList();
  const c = list.find((x) => x.slug === slug);
  const topic = topicForCommentator(slug);
  const profile = topic ? await within(getAuthor(topic), 5000).catch(() => null) : null;
  if (!c && !profile) return null;
  const all = await getAllDisputes();
  const entries: CommentatorPage["entries"] = [];
  const rel = new Map<string, Relation>();
  for (const d of all) {
    const mine = d.positions.findIndex((p) => p.holders.some((h) => h.slug === slug));
    if (mine < 0) continue;
    entries.push({ dispute: d, position: mine });
    d.positions.forEach((p, i) =>
      p.holders.forEach((h) => {
        if (h.slug === slug) return;
        const r = rel.get(h.slug) ?? { slug: h.slug, nameHe: h.nameHe, agree: 0, disagree: 0 };
        if (i === mine) r.agree++;
        else r.disagree++;
        rel.set(h.slug, r);
      }),
    );
  }
  const info = classifyCommentator(slug, undefined);
  return {
    slug,
    nameHe: c?.nameHe ?? profile?.nameHe ?? info.he,
    era: c?.era ?? info.era,
    disputes: entries.length,
    profile,
    years: yearsOf(slug, profile),
    entries,
    relations: [...rel.values()].sort((a, b) => b.agree + b.disagree - (a.agree + a.disagree)),
  };
}
