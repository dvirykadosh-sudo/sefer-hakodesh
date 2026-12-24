import "server-only";
import { prisma } from "./db";
import type { DisputeDTO } from "./disputes";
import type { Era } from "./commentators";

const include = {
  positions: {
    orderBy: { order: "asc" as const },
    include: { holders: { include: { commentator: true }, orderBy: { id: "asc" as const } } },
  },
};

type Row = Awaited<ReturnType<typeof queryAll>>[number];

/** מה שמוצג לציבור: לא מוסתר, ופרסומו המתוזמן הגיע */
function publicWhere() {
  return { hidden: false, OR: [{ publishAt: null }, { publishAt: { lte: new Date() } }] };
}

function queryAll(where: { ref?: string } = {}) {
  return prisma.dispute.findMany({ where: { ...where, ...publicWhere() }, include, orderBy: [{ ref: "asc" }, { segment: "asc" }, { createdAt: "asc" }] });
}

function toDTO(d: Row): DisputeDTO {
  return {
    id: d.id,
    ref: d.ref,
    segment: d.segment,
    anchorText: d.anchorText,
    corpus: d.corpus,
    book: d.book,
    bookHe: d.bookHe,
    heRef: d.heRef,
    topic: d.topic,
    question: d.question,
    nafkaMina: d.nafkaMina,
    halakha: d.halakha,
    origin: d.origin,
    credit: d.credit,
    createdAt: d.createdAt.toISOString(),
    positions: d.positions.map((p) => ({
      id: p.id,
      order: p.order,
      label: p.label,
      summary: p.summary,
      holders: p.holders.map((h) => ({
        slug: h.commentator.slug,
        nameHe: h.commentator.nameHe,
        era: h.commentator.era as Era,
        quote: h.quote,
        sourceRef: h.sourceRef,
        dibur: h.dibur,
      })),
    })),
  };
}

export async function getDisputesForRef(ref: string): Promise<DisputeDTO[]> {
  try {
    return (await queryAll({ ref })).map(toDTO);
  } catch (e) {
    console.error("[disputes] DB error", e);
    return [];
  }
}

export async function getAllDisputes(): Promise<DisputeDTO[]> {
  try {
    return (await queryAll()).map(toDTO);
  } catch (e) {
    console.error("[disputes] DB error", e);
    return [];
  }
}

/** מחלוקת לפי מזהה. לציבור — רק מחלוקת גלויה; לעורך (admin) — גם מוסתרות ומתוזמנות */
export async function getDispute(id: string, opts: { admin?: boolean } = {}): Promise<DisputeDTO | null> {
  const d = await prisma.dispute.findUnique({ where: { id }, include });
  if (!d) return null;
  if (!opts.admin && (d.hidden || (d.publishAt && d.publishAt > new Date()))) return null;
  return toDTO(d);
}

/** מחלוקת עם המטא-נתונים העריכתיים (ללוח העורך בלבד) */
export interface AdminDispute extends DisputeDTO {
  hidden: boolean;
  internalNote: string | null;
  publishAt: string | null;
  featuredOn: string | null;
}

export async function getAllDisputesAdmin(): Promise<AdminDispute[]> {
  const rows = await prisma.dispute.findMany({ include, orderBy: [{ ref: "asc" }, { segment: "asc" }, { createdAt: "asc" }] });
  return rows.map((d) => ({ ...toDTO(d), hidden: d.hidden, internalNote: d.internalNote, publishAt: d.publishAt?.toISOString() ?? null, featuredOn: d.featuredOn }));
}

/** תאריך מקומי בפורמט YYYY-MM-DD */
export function localDateKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** "מחלוקת היום" שנקבעה ידנית על ידי עורך (אם יש) */
export async function getFeaturedDisputeId(): Promise<string | null> {
  try {
    const d = await prisma.dispute.findFirst({ where: { featuredOn: localDateKey(), ...publicWhere() }, select: { id: true } });
    return d?.id ?? null;
  } catch {
    return null;
  }
}

/** המרה חזרה לפורמט עריכה/ייבוא */
export function dtoToSeed(d: DisputeDTO): import("@/data/disputes-seed").SeedDispute {
  return {
    ref: d.ref,
    segment: d.segment,
    anchorText: d.anchorText ?? undefined,
    topic: d.topic,
    question: d.question,
    nafkaMina: d.nafkaMina,
    halakha: d.halakha ?? undefined,
    positions: d.positions.map((p) => ({
      label: p.label,
      summary: p.summary,
      holders: p.holders.map((h) => ({ slug: h.slug, quote: h.quote, sourceRef: h.sourceRef ?? undefined, dibur: h.dibur ?? undefined })),
    })),
  };
}

export async function getCommentatorList(): Promise<{ slug: string; nameHe: string; era: Era; disputes: number }[]> {
  try {
    const rows = await prisma.commentator.findMany({ include: { views: { select: { position: { select: { disputeId: true } } } } }, orderBy: { nameHe: "asc" } });
    return rows.map((c) => ({ slug: c.slug, nameHe: c.nameHe, era: c.era as Era, disputes: new Set(c.views.map((v) => v.position.disputeId)).size }));
  } catch (e) {
    console.error("[disputes] DB error", e);
    return [];
  }
}

/** שינויים במחלוקת לפי יומן העורך: תאריך וסוג בלבד (בלי הטקסט הפנימי של היומן) */
export async function disputeHistory(id: string): Promise<{ at: Date; action: string }[]> {
  return prisma.auditLog
    .findMany({ where: { targetId: id, action: { in: ["create", "edit", "approve", "restore"] } }, orderBy: { at: "desc" }, take: 30, select: { at: true, action: true } })
    .catch(() => []);
}
