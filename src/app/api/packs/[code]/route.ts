import { packFile, packList } from "@/lib/packs";
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => packList().map((b) => ({ code: b.code }));
export async function GET(_: Request, { params }: { params: Promise<{ code: string }> }) {
  const s = packFile((await params).code);
  return s ? new Response(s, { headers: { "Content-Type": "application/json; charset=utf-8" } }) : Response.json({ error: "הספר לא נמצא" }, { status: 404 });
}
