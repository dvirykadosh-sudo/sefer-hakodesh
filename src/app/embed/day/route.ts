import { KID, parashot } from "@/lib/alon";
import { addDays, hebrewDate, parseIso, toIso, todayIso } from "@/lib/halacha-days";
import { parashaOf, utc } from "@/lib/hebrew-year";
import { mitzvaOfDay } from "@/lib/mitzvot";
import { siteUrl } from "@/lib/site";
import { storyOfDay } from "@/lib/stories";
import { softName } from "@/lib/puzzles";
import { CITIES, DAY_TIME_LABELS, dayTimes, fmtTime, nextFriday } from "@/lib/zmanim";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** כרטיס יומי להטמעה באתר אחר, HTML קטן בלי סקריפטים. ?show=parasha | mitzva | story, ?theme=light */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams, light = q.get("theme") === "light", show = q.get("show") ?? "parasha";
  const iso = todayIso(), p = parashot()[(parashaOf(utc(addDays(toIso(nextFriday(parseIso(iso)!)), 1)))[0] ?? 1) - 1], s = storyOfDay(iso);
  const [h, x, u] = show === "mitzva" ? ["מצווה ליום", mitzvaOfDay(iso).t, "/mitzvot"] : show === "story" ? [s.t, s.tale, `/stories/${s.id}`] : [`פרשת ${p.he}`, KID[p.id].d, `/alon?p=${p.id}`];
  if (show === "verse") { const n = Math.floor(Date.parse(`${iso}T12:00:00Z`) / 86_400_000), [bk, ch, vs, tx] = KID[parashot()[n % parashot().length].id].v; return page(light, iso, "פסוק ליום", `<p style="font-size:1.4em">${esc(softName(String(tx)))}</p>`, `/study/${String(bk).replace(/ /g, "_")}.${ch}.${vs}`); }
  if (show === "zmanim") { const c = CITIES.find((k) => k.id === q.get("city")) ?? CITIES[0], t = dayTimes(parseIso(iso)!, c); return page(light, iso, `זמני היום ב${c.he}`, `<table>${DAY_TIME_LABELS.map(([k, l]) => `<tr><td>${esc(l)}</td><td>${fmtTime(t[k] as Date | null, c.tz)}</td></tr>`).join("")}</table><small>מחושב לפי מיקום העיר. לפי לוח הקהילה.</small>`, "/calendar"); }
  return page(light, iso, h, `<p>${esc(x)}</p>`, u);
}
function page(light: boolean, iso: string, h: string, body: string, u: string) {
  const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(h)}</title>
<style>body{margin:0;padding:20px;background:${light ? "#fff" : "#0e1a33"};color:${light ? "#14213d" : "#f4efe6"};font:18px/1.6 "Frank Ruhl Libre","David",serif}h1{font-size:1.6rem;margin:.2rem 0}p{margin:.4rem 0}a{color:${light ? "#1d4ed8" : "#a9cbf8"}}small{opacity:.85}td{padding:.15rem 0 .15rem 1.5rem}</style></head>
<body><small>${esc(hebrewDate(parseIso(iso)!))}</small><h1>${esc(h)}</h1>${body}<p><a href="${siteUrl()}${u}" target="_blank" rel="noopener">ספר הקודש</a></p></body></html>`;
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=1800" } });
}
