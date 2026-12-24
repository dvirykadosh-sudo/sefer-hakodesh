import { NextResponse } from "next/server";
import { inRange, parseIso, todayIso } from "@/lib/halacha-days";
import { readableHalachaRef } from "@/lib/ref-text";
import { buildSegments, getDailyLearning, getRawText } from "@/lib/sefaria";
import { within } from "@/lib/within";

export const dynamic = "force-dynamic";
/** ההלכה היומית המלאה, לשילוב בסידור */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("date");
  const iso = q && parseIso(q) && inRange(q) ? q : todayIso();
  try {
    const item = (await within(getDailyLearning(parseIso(iso)!), 12_000)).items.find((i) => i.titleEn === "Halakhah Yomit");
    if (!item?.url) return NextResponse.json({ error: "אין הלכה ליום זה" }, { status: 404 });
    const { segments } = buildSegments(await within(getRawText(item.url), 12_000), item.url);
    return NextResponse.json({ he: readableHalachaRef(item.displayHe), href: `/halacha?date=${iso}`, html: segments.map((s) => s.html) }, { headers: { "Cache-Control": "public, max-age=3600" } });
  } catch {
    return NextResponse.json({ error: "ההלכה היומית לא זמינה כרגע" }, { status: 502 });
  }
}
