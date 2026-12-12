import { NextResponse } from "next/server";
import { randomUnit } from "@/lib/extras";
import { getAllDisputes } from "@/lib/disputes-server";
import { studyHref } from "@/lib/refs";

export const dynamic = "force-dynamic";

/** "הפתע אותי": /random — פרק/דף אקראי מהספרייה; /random?dispute=1 — מחלוקת ממופה אקראית */
export async function GET(req: Request) {
  const u = new URL(req.url);
  let target = studyHref(randomUnit());
  if (u.searchParams.get("dispute")) {
    // בלי חזרה על המחלוקת האקראית הקודמת (נשמרת בעוגייה קצרה)
    const last = /(?:^|;\s*)rnd-dispute=([^;]+)/.exec(req.headers.get("cookie") ?? "")?.[1];
    const all = await getAllDisputes();
    const pool = all.length > 1 ? all.filter((d) => d.id !== last) : all;
    const d = pool[Math.floor(Math.random() * pool.length)];
    if (d) {
      target = studyHref(`${d.ref}.${d.segment}`);
      const res = NextResponse.redirect(new URL(target, u), { status: 307, headers: { "Cache-Control": "no-store" } });
      res.cookies.set("rnd-dispute", d.id, { maxAge: 3600, path: "/random", sameSite: "lax" });
      return res;
    }
  }
  return NextResponse.redirect(new URL(target, u), { status: 307, headers: { "Cache-Control": "no-store" } });
}
