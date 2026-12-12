import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

/** בדיקת בריאות לניטור: מסד הנתונים זמין, זמן תגובה וזמן ריצה */
export async function GET() {
  const t0 = Date.now();
  let db: "ok" | "error" = "ok";
  let disputes = 0;
  try {
    disputes = await prisma.dispute.count();
  } catch {
    db = "error";
  }
  const body = { status: db === "ok" ? "ok" : "degraded", db, disputes, uptimeSec: Math.round(process.uptime()), ms: Date.now() - t0, time: new Date().toISOString() };
  return NextResponse.json(body, { status: db === "ok" ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}
