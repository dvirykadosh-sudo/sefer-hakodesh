import { NextResponse } from "next/server";
import { bareDaf, heRefFromUrl, parseHebrewRef, parseUrlRef } from "@/lib/refs";
import { dafYomiMasechet } from "@/lib/ask";
import { resolveNameViaSefaria } from "@/lib/sefaria";

export const dynamic = "force-dynamic";

/** פענוח מראה מקום חופשי: קודם מקומית, ואם נכשל — דרך Sefaria */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.trim() ?? "";
  if (!q) return NextResponse.json({ error: "חסר מראה מקום" }, { status: 400 });
  if (q.length > 160) return NextResponse.json({ error: "מראה המקום ארוך מדי" }, { status: 400 });
  // "דף כא" בלי מסכת → מסכת הדף היומי
  const bd = bareDaf(q);
  if (bd) {
    const m = await dafYomiMasechet().catch(() => null);
    if (m) {
      const urlRef = `${m.en.replace(/ /g, "_")}.${bd.daf}${bd.amud ?? "a"}`;
      return NextResponse.json({ urlRef, heRef: heRefFromUrl(urlRef), source: "daf-yomi" });
    }
  }
  const local = parseHebrewRef(q) ?? (parseUrlRef(q)?.book ? { urlRef: parseUrlRef(q)!.base } : null);
  if (local) return NextResponse.json({ urlRef: local.urlRef, heRef: heRefFromUrl(local.urlRef), source: "local" });
  try {
    const urlRef = await resolveNameViaSefaria(q);
    if (urlRef) return NextResponse.json({ urlRef, heRef: heRefFromUrl(urlRef), source: "sefaria" });
  } catch {
    /* נופלים להודעת "לא נמצא" */
  }
  return NextResponse.json({ error: `לא הצלחנו לזהות את "${q}"` }, { status: 404 });
}
