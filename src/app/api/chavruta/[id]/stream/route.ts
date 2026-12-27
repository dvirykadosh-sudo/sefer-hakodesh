import { clientIp } from "@/lib/client-ip";
import { prisma } from "@/lib/db";
import { badRequest, rateLimited, tooMany } from "@/lib/api-utils";
import { isClientId, isRoomId } from "@/lib/chavruta-server";
import { subscribeRoom, type RoomEvent } from "@/lib/room-bus";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

/** ערוץ עדכונים לחדר (Server-Sent Events). שולח רק "יש שינוי" והודעות חיבור לשיחה; התוכן עצמו נטען ב-GET הרגיל */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const me = new URL(req.url).searchParams.get("me") ?? "";
  if (!isRoomId(id) || !isClientId(me)) return badRequest();
  if (rateLimited(req, "chavruta-stream", 30, 60_000)) return tooMany();
  if (!(await prisma.chavrutaRoom.findUnique({ where: { id }, select: { id: true } }))) return new Response(null, { status: 404 });
  const enc = new TextEncoder();
  let stop = () => {};
  const body = new ReadableStream<Uint8Array>({
    start(c) {
      let beat: ReturnType<typeof setInterval> | undefined;
      const write = (s: string) => {
        try { c.enqueue(enc.encode(s)); } catch { stop(); }
      };
      const off = subscribeRoom(id, me, (e: RoomEvent) => write(`event: ${e.type}\ndata: ${JSON.stringify(e)}\n\n`), clientIp(req.headers));
      stop = () => {
        clearInterval(beat);
        off?.();
        try { c.close(); } catch { /* כבר נסגר */ }
      };
      if (!off) return stop();
      write("retry: 3000\n: ok\n\n");
      beat = setInterval(() => write(": hb\n\n"), 20_000);
      // ב-Vercel פונקציה נעצרת אחרי 300 שניות: סוגרים מסודר לפני כן, והדפדפן מתחבר שוב לבד
      if (process.env.VERCEL) setTimeout(() => stop(), 280_000).unref();
      req.signal.addEventListener("abort", () => stop());
    },
    cancel: () => stop(),
  });
  return new Response(body, { headers: { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-store, no-transform", "X-Accel-Buffering": "no" } });
}
