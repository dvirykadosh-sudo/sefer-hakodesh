import { NextResponse } from "next/server";
import { badRequest, rateLimited, readJson, tooMany } from "@/lib/api-utils";
import { act, getRoom, isMe, openRoom, view } from "@/lib/live-room";
export const dynamic = "force-dynamic";
const NO = { "Cache-Control": "no-store" };
const gone = (req: Request) => (rateLimited(req, "live-miss", 40, 60_000) ? tooMany() : NextResponse.json({ error: "החדר לא נמצא. אולי נסגר, או שהקוד שגוי." }, { status: 404, headers: NO }));
/** מצב החדר. כיתה שלמה מאותה רשת סוקרת יחד, לכן המגבלה כאן רחבה משל שאר הנתיבים */
export async function GET(req: Request) {
  if (rateLimited(req, "live-get", 900, 60_000)) return tooMany();
  const q = new URL(req.url).searchParams, r = getRoom(q.get("c")), me = q.get("me");
  if (!r) return gone(req);
  return NextResponse.json(view(r, isMe(me) ? me : "", false), { headers: NO });
}
export async function POST(req: Request) {
  if (rateLimited(req, "live-post", 300, 60_000)) return tooMany();
  const b = await readJson<Record<string, unknown>>(req, 3000);
  if (!b) return badRequest();
  if (b.a === "new") {
    if (b.kind !== "vote" && b.kind !== "psalms") return badRequest();
    if (rateLimited(req, "live-new", 12, 3600_000)) return tooMany(3600);
    const n = openRoom(b.kind, b.title);
    return n ? NextResponse.json(n, { headers: NO }) : NextResponse.json({ error: "כל החדרים תפוסים כרגע. נסו בעוד שעה." }, { status: 503 });
  }
  const r = getRoom(b.c);
  if (!r) return gone(req);
  if (b.a !== "look") { const e = act(r, b); if (e) return badRequest(e); }
  return NextResponse.json(view(r, isMe(b.me) ? b.me : "", b.host === r.host), { headers: NO });
}
