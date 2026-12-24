import { NextResponse } from "next/server";
import { codeOfEn, unitForChapter, unitEssays, versesQuoted } from "@/lib/sifrei-enrich";

/** לפרק בתנ״ך: איפה המאמרים עליו, ואילו פסוקים ממנו מצוטטים במאמרים (בכל הספרים) */
export function GET(req: Request) {
  const m = /^([A-Za-z_]+)\.(\d{1,3})$/.exec(new URL(req.url).searchParams.get("ref") ?? "");
  const code = m && codeOfEn(m[1]);
  if (!m || !code) return NextResponse.json({ unit: null, essays: 0, verses: {} });
  const ch = Number(m[2]);
  const unit = unitForChapter(code, ch);
  return NextResponse.json(
    { code, unit, essays: unit ? unitEssays(code, unit).filter((e) => e.h === ch).length : 0, verses: versesQuoted(code, ch) },
    { headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" } },
  );
}
