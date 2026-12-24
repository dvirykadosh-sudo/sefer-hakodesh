import { NextResponse } from "next/server";
import { badRequest, LONG_CACHE, rateLimited, readJson, tooMany } from "@/lib/api-utils";
import { autoNikud, rareWords, torahWord } from "@/lib/lashon-server";
import { heRefFromUrl, toHebrewNumeral } from "@/lib/refs";

/** מילה ראשונה ואחרונה בתורה: /api/lashon?q=ברא&root=1 */
export function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const r = torahWord((sp.get("q") ?? "").slice(0, 30), sp.get("root") === "1");
  if (!r) return badRequest("צריך לפחות שתי אותיות");
  const he = (x: string | null) => (x ? { ref: x, he: `${heRefFromUrl(x)}, פסוק ${toHebrewNumeral(Number(x.split(".").pop()))}` } : null);
  return NextResponse.json({ ...r, first: he(r.first), last: he(r.last) }, { headers: LONG_CACHE });
}

/** ניקוד אוטומטי או מילים נדירות לטקסט */
export async function POST(req: Request) {
  if (rateLimited(req, "lashon", 60, 60_000)) return tooMany();
  const b = await readJson<{ text?: string; op?: string }>(req, 80_000);
  if (!b || typeof b.text !== "string") return badRequest();
  return NextResponse.json(b.op === "rare" ? { words: rareWords(b.text) } : autoNikud(b.text.slice(0, 5000)));
}
