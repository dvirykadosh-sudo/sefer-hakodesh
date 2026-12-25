import { NextResponse } from "next/server";
import { apiError } from "@/lib/api-utils";
import { getStudyText } from "@/lib/sefaria";
import { getDisputesForRef } from "@/lib/disputes-server";
import { parseUrlRef } from "@/lib/refs";

export async function GET(_req: Request, ctx: { params: Promise<{ ref: string }> }) {
  const { ref } = await ctx.params;
  const parsed = parseUrlRef(ref);
  if (!parsed) return NextResponse.json({ error: "מראה מקום לא תקין" }, { status: 400 });
  try {
    // גם המפרשים שמצוטטים במפת המחלוקות, כמו במסך הלימוד
    const disputes = await getDisputesForRef(parsed.base).catch(() => []);
    const cited = [...new Set(disputes.flatMap((d) => d.positions.flatMap((p) => p.holders.map((h) => h.slug))))];
    const text = await getStudyText(parsed.base, { alsoLoad: cited });
    return NextResponse.json(text, { headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" } });
  } catch (e) {
    return apiError(e);
  }
}
