import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { badRequest, rateLimited, readJson, tooMany } from "@/lib/api-utils";
import { publishRoom } from "@/lib/room-bus";
import { cleanName, cleanText, cleanUrlRef, isClientId, isRoomId, mover, recentMessages, touchPresence } from "@/lib/chavruta-server";

type Ctx = { params: Promise<{ id: string }> };
const NO_STORE = { "Cache-Control": "no-store" };

/** מצב החדר + הודעות חדשות (אחרי `after`, חותמת זמן במילישניות) + מי מחובר */
export async function GET(req: Request, { params }: Ctx) {
  const { id } = await params;
  if (!isRoomId(id)) return badRequest();
  if (rateLimited(req, "chavruta-poll", 120, 60_000)) return tooMany();
  const url = new URL(req.url);
  const after = Number(url.searchParams.get("after")) || 0;
  const clientId = url.searchParams.get("me") ?? "";
  const room = await prisma.chavrutaRoom.findUnique({ where: { id } });
  if (!room) return NextResponse.json({ error: "החדר לא נמצא — ייתכן שפג תוקפו (14 יום בלי פעילות)" }, { status: 404, headers: NO_STORE });
  const messages = after ? await prisma.chavrutaMessage.findMany({ where: { roomId: id, createdAt: { gt: new Date(after) } }, orderBy: { createdAt: "asc" }, take: 100 }) : await recentMessages(id);
  const online = isClientId(clientId) ? touchPresence(id, clientId, cleanName(url.searchParams.get("name"))) : [];
  return NextResponse.json(
    {
      room: { id: room.id, urlRef: room.urlRef, segment: room.segment, movedBy: room.movedBy, updatedAt: room.updatedAt.getTime() },
      messages: messages.map((m) => ({ id: m.id, name: m.name, text: m.text, segment: m.segment, urlRef: m.urlRef, at: m.createdAt.getTime() })),
      online,
    },
    { headers: NO_STORE },
  );
}

/** פעולה בחדר: move (מעבר לקטע/דף) או say (הודעה) */
export async function POST(req: Request, { params }: Ctx) {
  const { id } = await params;
  if (!isRoomId(id)) return badRequest();
  const body = await readJson<{ action?: unknown; clientId?: unknown; name?: unknown; urlRef?: unknown; segment?: unknown; text?: unknown; to?: unknown; data?: unknown }>(req, 24_000);
  const name = cleanName(body?.name);
  if (!body || !name || !isClientId(body.clientId)) return badRequest();
  const segment = Number.isInteger(body.segment) && (body.segment as number) > 0 && (body.segment as number) < 5000 ? (body.segment as number) : null;
  const exists = await prisma.chavrutaRoom.findUnique({ where: { id }, select: { id: true } });
  if (!exists) return NextResponse.json({ error: "החדר לא נמצא" }, { status: 404 });

  if (body.action === "move") {
    if (rateLimited(req, "chavruta-move", 90, 60_000)) return tooMany();
    const urlRef = cleanUrlRef(body.urlRef);
    if (!urlRef || !segment) return badRequest();
    await prisma.chavrutaRoom.update({ where: { id }, data: { urlRef, segment, movedBy: mover(body.clientId, name) } });
    publishRoom(id, { type: "change" });
    return NextResponse.json({ ok: true });
  }
  if (body.action === "say") {
    if (rateLimited(req, "chavruta-say", 20, 60_000)) return tooMany();
    const text = cleanText(body.text);
    if (!text) return badRequest("ההודעה ריקה");
    const urlRef = cleanUrlRef(body.urlRef);
    const m = await prisma.chavrutaMessage.create({ data: { roomId: id, name, text, segment: urlRef ? segment : null, urlRef } });
    await prisma.chavrutaRoom.update({ where: { id }, data: { updatedAt: new Date() } });
    publishRoom(id, { type: "change" });
    return NextResponse.json({ id: m.id, at: m.createdAt.getTime() });
  }
  // הודעות חיבור לשיחה קולית: מועברות לנמען בלבד ולא נשמרות
  if (body.action === "signal") {
    if (rateLimited(req, "chavruta-signal", 240, 60_000)) return tooMany();
    if (!isClientId(body.to) || !body.data || typeof body.data !== "object") return badRequest();
    publishRoom(id, { type: "signal", from: body.clientId, to: body.to, data: body.data });
    return NextResponse.json({ ok: true });
  }
  return badRequest();
}
