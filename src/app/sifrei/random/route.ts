import { NextResponse } from "next/server";
import { getBook, getIndex, unitList } from "@/lib/sifrei";

export const dynamic = "force-dynamic";

/** יחידה אקראית מספרי הקודש */
export function GET(req: Request) {
  const idx = getIndex();
  const books = idx?.sections.flatMap((s) => s.books) ?? [];
  const pick = books[Math.floor(Math.random() * books.length)];
  const b = pick ? getBook(pick.code) : null;
  const list = b ? unitList(b) : [];
  const u = list[Math.floor(Math.random() * list.length)];
  return NextResponse.redirect(new URL(u ? `/sifrei/${b!.code}/${u.id}` : "/sifrei", req.url));
}
