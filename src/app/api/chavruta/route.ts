import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { badRequest, rateLimited, readJson, tooMany } from "@/lib/api-utils";
import { cleanName, cleanUrlRef, isClientId, mover, newRoomId, pruneOldRooms } from "@/lib/chavruta-server";

/** פתיחת חדר חברותא על מראה מקום */
export async function POST(req: Request) {
  if (rateLimited(req, "chavruta-new", 12, 60 * 60_000)) return tooMany(3600);
  const body = await readJson<{ urlRef?: unknown; segment?: unknown; name?: unknown; clientId?: unknown }>(req, 2000);
  const urlRef = cleanUrlRef(body?.urlRef);
  const name = cleanName(body?.name);
  if (!body || !urlRef || !name || !isClientId(body.clientId)) return badRequest("חסרים פרטים לפתיחת החדר");
  const segment = Number.isInteger(body.segment) && (body.segment as number) > 0 ? (body.segment as number) : 1;
  await pruneOldRooms();
  const id = newRoomId();
  await prisma.chavrutaRoom.create({
    data: {
      id,
      urlRef,
      segment,
      movedBy: mover(body.clientId, name),
      messages: { create: { name: "⭐", text: `${name} פתח/ה את החדר`, segment } },
    },
  });
  return NextResponse.json({ id });
}
