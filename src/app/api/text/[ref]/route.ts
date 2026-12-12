import { NextResponse } from "next/server";
import { getStudyText, SefariaError } from "@/lib/sefaria";
import { parseUrlRef } from "@/lib/refs";

export async function GET(_req: Request, ctx: { params: Promise<{ ref: string }> }) {
  const { ref } = await ctx.params;
  const parsed = parseUrlRef(ref);
  if (!parsed) return NextResponse.json({ error: "מראה מקום לא תקין" }, { status: 400 });
  try {
    const text = await getStudyText(parsed.base);
    return NextResponse.json(text, { headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" } });
  } catch (e) {
    const status = e instanceof SefariaError && e.status ? e.status : 502;
    return NextResponse.json({ error: e instanceof Error ? e.message : "שגיאה" }, { status });
  }
}
