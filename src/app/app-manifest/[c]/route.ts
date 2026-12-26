import { APP_ICONS, appManifest } from "@/lib/app-manifest";

/** מניפסט לפי צבע האייקון שנבחר בהגדרות */
export async function GET(_r: Request, ctx: { params: Promise<{ c: string }> }) {
  const c = (await ctx.params).c, ok = APP_ICONS.find((x) => x === c);
  if (!ok) return new Response("לא נמצא", { status: 404 });
  return Response.json(appManifest(ok), { headers: { "Content-Type": "application/manifest+json; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
