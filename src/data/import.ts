// ייבוא מחלוקות למסד הנתונים — משמש את ה-seed ואת סקריפט ההרחבה.
import type { PrismaClient } from "@prisma/client";
import { parseUrlRef, heRefFromUrl, toHebrewNumeral } from "@/lib/refs";
import { classifyCommentator, knownHeName } from "@/lib/commentators";
import type { SeedCommentator, SeedDispute } from "./disputes-seed";

export function positionLabel(i: number): string {
  return `שיטה ${toHebrewNumeral(i + 1)}`;
}

/** בדיקת תקינות; מחזיר רשימת שגיאות (ריקה = תקין) */
export function validateDispute(d: SeedDispute, i = 0): string[] {
  const errs: string[] = [];
  const at = `מחלוקת #${i + 1} (${d.ref ?? "?"})`;
  const p = typeof d.ref === "string" ? parseUrlRef(d.ref) : null;
  if (!p?.book) errs.push(`${at}: ref לא תקין`);
  if (!Number.isInteger(d.segment) || d.segment < 1) errs.push(`${at}: segment חייב להיות מספר שלם חיובי`);
  for (const k of ["topic", "question", "nafkaMina"] as const) if (!d[k]?.trim()) errs.push(`${at}: השדה ${k} ריק`);
  if (!Array.isArray(d.positions) || d.positions.length < 2) errs.push(`${at}: נדרשות לפחות שתי שיטות`);
  d.positions?.forEach((pos, j) => {
    if (!pos.summary?.trim()) errs.push(`${at}: שיטה ${j + 1} ללא סיכום`);
    if (!pos.holders?.length) errs.push(`${at}: שיטה ${j + 1} ללא מפרשים`);
    pos.holders?.forEach((h) => {
      if (!h.slug?.trim()) errs.push(`${at}: מפרש ללא slug`);
      if (!h.quote?.trim()) errs.push(`${at}: למפרש ${h.slug} אין ציטוט/תמצית`);
    });
  });
  if ((d.topic?.length ?? 0) > 200 || (d.question?.length ?? 0) > 1000 || (d.nafkaMina?.length ?? 0) > 1500) errs.push(`${at}: טקסט ארוך מדי`);
  if ((d.positions?.length ?? 0) > 6) errs.push(`${at}: לכל היותר שש שיטות`);
  return errs;
}

export async function upsertCommentators(prisma: PrismaClient, list: SeedCommentator[]): Promise<void> {
  for (const c of list) {
    await prisma.commentator.upsert({
      where: { slug: c.slug },
      update: { nameHe: c.nameHe, nameEn: c.nameEn, era: c.era },
      create: { slug: c.slug, nameHe: c.nameHe, nameEn: c.nameEn, era: c.era },
    });
  }
}

async function ensureCommentator(prisma: PrismaClient, slug: string): Promise<string> {
  const existing = await prisma.commentator.findUnique({ where: { slug } });
  if (existing) return existing.id;
  const info = classifyCommentator(slug, knownHeName(slug));
  const created = await prisma.commentator.create({ data: { slug, nameHe: info.he, nameEn: slug, era: info.era } });
  return created.id;
}

export interface ImportOptions {
  /** עריכה: מחליפים את המחלוקת בעלת המזהה הזה */
  replaceId?: string;
  origin?: "EDITORIAL" | "COMMUNITY";
  credit?: string | null;
}

/** יוצר/מחליף מחלוקת (מפתח: ref + topic, או replaceId בעריכה). מחזיר את המזהה החדש. */
export async function importDispute(prisma: PrismaClient, d: SeedDispute, opts: ImportOptions = {}): Promise<{ result: "created" | "updated"; id: string }> {
  const p = parseUrlRef(d.ref);
  if (!p?.book) throw new Error(`ref לא תקין: ${d.ref}`);
  const ref = p.base;
  // מזהים מחלוקת לפי מראה מקום + נושא (לא לפי קטע), כדי שתיקון מספר קטע יעדכן ולא ישכפל
  const ids = new Set((await prisma.dispute.findMany({ where: { ref, topic: d.topic }, select: { id: true } })).map((e) => e.id));
  if (opts.replaceId) ids.add(opts.replaceId);
  const existing = [...ids];
  // המטא-נתונים העריכתיים (הערה פנימית, פרסום מתוזמן, "מחלוקת היום", הסתרה) עוברים לגרסה החדשה
  const prevMeta = existing.length ? await prisma.dispute.findFirst({ where: { id: { in: existing } }, select: { hidden: true, internalNote: true, publishAt: true, featuredOn: true } }) : null;
  if (existing.length) await prisma.dispute.deleteMany({ where: { id: { in: existing } } });

  const positions = [];
  for (const [i, pos] of d.positions.entries()) {
    const holders = [];
    for (const h of pos.holders) {
      holders.push({ commentatorId: await ensureCommentator(prisma, h.slug), quote: h.quote, sourceRef: h.sourceRef ?? null, dibur: h.dibur ?? null });
    }
    positions.push({ order: i, label: pos.label ?? positionLabel(i), summary: pos.summary, holders: { create: holders } });
  }

  const created = await prisma.dispute.create({
    data: {
      ref,
      segment: d.segment,
      anchorText: d.anchorText ?? null,
      corpus: p.book.corpus,
      book: p.book.en,
      bookHe: p.book.he,
      heRef: heRefFromUrl(ref),
      topic: d.topic,
      question: d.question,
      nafkaMina: d.nafkaMina,
      halakha: d.halakha?.trim() || null,
      origin: opts.origin ?? "EDITORIAL",
      credit: opts.credit ?? null,
      ...(prevMeta ?? {}),
      positions: { create: positions },
    },
    select: { id: true },
  });
  return { result: existing.length ? "updated" : "created", id: created.id };
}
