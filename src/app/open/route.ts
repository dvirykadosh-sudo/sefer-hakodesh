import { NextResponse } from "next/server";
import { parseHebrewRef, parseUrlRef, makeUrlRef, studyHref } from "@/lib/refs";

/**
 * יעד ה-protocol handler (web+sefer:...) ושל קישורים חיצוניים: /open?u=web+sefer:Genesis.1, /open?u=בראשית א,
 * או קישור של sefaria.org: /open?u=https://www.sefaria.org/Genesis.1.3
 * מראה מקום מוכר → מסך הלימוד; כל דבר אחר → שאל.
 */
export function GET(req: Request) {
  const url = new URL(req.url);
  const raw = decodeURIComponent(url.searchParams.get("u") ?? "")
    .replace(/^web\+sefer:(\/\/)?/i, "")
    .trim()
    .slice(0, 120);
  const base = url.origin;
  if (!raw) return NextResponse.redirect(`${base}/`);
  // קישור של sefaria.org (https://www.sefaria.org/Genesis.1.3?lang=he) → אותו מקום אצלנו
  const sef = /^(?:https?:\/\/)?(?:www\.)?sefaria\.org(?:\.il)?\/([^?#]+)/i.exec(raw);
  if (sef) {
    const parsed = parseUrlRef(decodeURIComponent(sef[1]).replace(/ /g, "_"));
    if (parsed?.book) return NextResponse.redirect(`${base}${studyHref(makeUrlRef(parsed.book, parsed.section, parsed.focus[0]))}`);
    return NextResponse.redirect(`${base}/search?q=${encodeURIComponent(decodeURIComponent(sef[1]).replace(/_/g, " "))}`);
  }
  const direct = parseUrlRef(raw.replace(/ /g, "_"));
  if (direct?.book) return NextResponse.redirect(`${base}${studyHref(raw.replace(/ /g, "_"))}`);
  const he = parseHebrewRef(raw);
  if (he) return NextResponse.redirect(`${base}${studyHref(he.urlRef)}`);
  return NextResponse.redirect(`${base}/ask?q=${encodeURIComponent(raw)}`);
}
