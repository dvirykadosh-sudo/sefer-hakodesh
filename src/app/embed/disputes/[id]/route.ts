import { safeDecode } from "@/lib/refs";
import { getDispute } from "@/lib/disputes-server";
import { siteUrl } from "@/lib/site";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const COLORS = ["#2f6f8f", "#9a4a2c", "#4f7a3a", "#6d4c8f"];

/** כרטיס מחלוקת עצמאי להטמעה (iframe) באתר אחר — HTML קטן בלי סקריפטים. ?theme=dark לרקע כהה */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = safeDecode((await params).id);
  const d = await getDispute(id).catch(() => null);
  const dark = new URL(req.url).searchParams.get("theme") === "dark";
  const link = `${siteUrl()}/disputes/${encodeURIComponent(id)}`;
  const bg = dark ? "#14100b" : "#fffdf8";
  const ink = dark ? "#efe3c8" : "#2b2118";
  const muted = dark ? "#c9b994" : "#5b4630";
  const body = d
    ? `<p class="m">מחלוקת · ${esc(d.heRef)}</p><h1>${esc(d.topic)}</h1><p>${esc(d.question)}</p>${d.positions
        .map(
          (p, i) =>
            `<section style="border-inline-start:4px solid ${COLORS[i % 4]}"><h2>${esc(p.label)} <small>${esc(p.holders.map((h) => h.nameHe).join(", "))}</small></h2><p>${esc(p.summary)}</p></section>`,
        )
        .join("")}${d.halakha ? `<p class="h">להלכה: ${esc(d.halakha)}</p>` : ""}`
    : `<h1>המחלוקת לא נמצאה</h1>`;
  const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${d ? esc(d.topic) : "מחלוקת"} — ספר הקודש</title><meta name="robots" content="noindex">
<style>body{margin:0;padding:16px;background:${bg};color:${ink};font:16px/1.6 "Frank Ruhl Libre","David",serif}h1{font-size:1.4rem;margin:.2rem 0}h2{font-size:1rem;margin:0}h2 small{color:${muted};font-weight:400}section{padding:4px 10px;margin:10px 0}.m,.f{color:${muted};font-size:.85rem;margin:0}.h{font-weight:700}a{color:inherit}</style></head>
<body>${body}<p class="f"><a href="${link}" target="_blank" rel="noopener">המחלוקת המלאה, עם לשון המפרשים — ספר הקודש ↗</a></p></body></html>`;
  return new Response(html, { status: d ? 200 : 404, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=600" } });
}
