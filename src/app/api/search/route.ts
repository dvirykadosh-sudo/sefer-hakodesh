import { NextResponse } from "next/server";
import { searchLibrary } from "@/lib/search";
import { BOOKS, CORPORA, type Corpus } from "@/lib/catalog";
import { apiError, badRequest, rateLimited, tooMany } from "@/lib/api-utils";

export async function GET(req: Request) {
  if (rateLimited(req, "search", 40, 60_000)) return tooMany();
  const u = new URL(req.url);
  const q = (u.searchParams.get("q") ?? "").trim();
  if (!q) return badRequest("חסרה מילת חיפוש");
  // חיפוש ארוך מאוד נדחה ב-Sefaria, והחסימה שלה הייתה פוגעת בכל המבקרים
  if (q.length > 200) return badRequest("החיפוש ארוך מדי (עד 200 תווים)");
  const c = u.searchParams.get("corpus");
  const corpus = CORPORA.includes(c as Corpus) ? (c as Corpus) : null;
  const b = u.searchParams.get("book");
  const book = b && BOOKS.some((x) => x.en === b) ? b : null;
  try {
    const r = await searchLibrary(q, { corpus, book, commentary: u.searchParams.get("commentary") === "1", exact: u.searchParams.get("exact") === "1", spell: u.searchParams.get("spell") === "1", nikud: u.searchParams.get("nikud") === "1", from: Number(u.searchParams.get("from")) || 0, exclude: new Set((u.searchParams.get("seen") ?? "").split("|").filter(Boolean).slice(0, 400)) });
    return NextResponse.json(r, { headers: { "Cache-Control": "public, max-age=300" } });
  } catch (e) {
    return apiError(e);
  }
}
