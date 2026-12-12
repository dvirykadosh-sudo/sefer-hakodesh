import { NextResponse } from "next/server";

/**
 * הפניה יחסית. מאחורי פרוקסי (Render) הכתובת של הבקשה היא הפנימית (localhost:10000),
 * ולכן אסור לבנות ממנה כתובת מלאה — הדפדפן משלים את הדומיין לבד.
 */
export function localRedirect(path: string): NextResponse {
  const u = new URL(path, "http://local");
  return new NextResponse(null, { status: 307, headers: { Location: u.pathname + u.search + u.hash } });
}
