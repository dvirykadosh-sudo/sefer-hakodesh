import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { getAllDisputes } from "@/lib/disputes-server";
import { validateDisputeLive } from "@/lib/dispute-validate";
import { getStudyText } from "@/lib/sefaria";
import type { DisputeDTO } from "@/lib/disputes";
import type { SeedDispute } from "@/data/disputes-seed";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

export interface VerifyRow {
  id: string;
  topic: string;
  heRef: string;
  ok: boolean;
  errors: string[];
  warnings: string[];
  oks: number;
}

function toSeed(d: DisputeDTO): SeedDispute {
  return {
    ref: d.ref,
    segment: d.segment,
    anchorText: d.anchorText ?? undefined,
    topic: d.topic,
    question: d.question,
    nafkaMina: d.nafkaMina,
    halakha: d.halakha ?? undefined,
    positions: d.positions.map((p) => ({ label: p.label, summary: p.summary, holders: p.holders.map((h) => ({ slug: h.slug, quote: h.quote, sourceRef: h.sourceRef ?? undefined, dibur: h.dibur ?? undefined })) })),
  };
}

/** דוח אימות ציטוטים לכל המחלוקות (כמו npm run verify:seed -- --db) — מוצג בלוח העורך */
export async function GET(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "נדרשת הרשאת עורך" }, { status: 403 });
  const only = new URL(req.url).searchParams.get("id");
  const all = (await getAllDisputes()).filter((d) => !only || d.id === only);
  const rows: VerifyRow[] = [];
  // טוענים כל דף פעם אחת, עם כל המפרשים שמצוטטים בו
  const refs = [...new Set(all.map((d) => d.ref))];
  for (const ref of refs) {
    const ds = all.filter((d) => d.ref === ref);
    const cited = [...new Set(ds.flatMap((d) => d.positions.flatMap((p) => p.holders.map((h) => h.slug))))];
    const text = await getStudyText(ref, { alsoLoad: cited }).catch(() => undefined);
    for (const d of ds) {
      try {
        const r = await validateDisputeLive(toSeed(d), text);
        rows.push({
          id: d.id,
          topic: d.topic,
          heRef: d.heRef,
          ok: r.ok,
          errors: r.checks.filter((c) => c.level === "error").map((c) => c.message),
          warnings: r.checks.filter((c) => c.level === "warn").map((c) => c.message),
          oks: r.checks.filter((c) => c.level === "ok").length,
        });
      } catch (e) {
        rows.push({ id: d.id, topic: d.topic, heRef: d.heRef, ok: false, errors: [`הבדיקה נכשלה: ${e instanceof Error ? e.message : "שגיאה"} — Sefaria עמוסה? נסו שוב`], warnings: [], oks: 0 });
      }
    }
  }
  return NextResponse.json({ rows, at: new Date().toISOString() });
}
