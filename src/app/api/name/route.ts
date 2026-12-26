import { NextResponse } from "next/server";
import { FAMILIES } from "@/lib/families";
import { ALL_MAPS, drawMap, spot } from "@/lib/maps";
import { PLACE_INFO } from "@/data/map-info";

const bare = (s: string) => s.replace(/[\u0591-\u05c7]/g, "").replace(/[^א-ת ]/g, "").trim();
const forms = (w: string) => { const out = [w]; let x = w; while (/^[ובלכמהש]/.test(x) && x.length > 3) { x = x.slice(1); out.push(x); } return out; };

/** שם מתוך פסוק: מקומו במפה, או מקומו באילן */
export function GET(req: Request) {
  const w = bare(new URL(req.url).searchParams.get("w") ?? "").slice(0, 24);
  if (w.length < 2) return NextResponse.json({});
  for (const f of forms(w)) {
    for (const m of ALL_MAPS) {
      const p = m.p.find((x) => bare(x.n) === f || bare(x.n).split(" ")[0] === f);
      if (!p) continue;
      const d = drawMap(m), at = spot(m.f, p.at);
      if (at) return NextResponse.json({ place: { n: p.n, x: p.x, map: m.id, t: m.t, w: d.w, h: d.h, sea: d.sea, rivers: d.rivers, at, info: PLACE_INFO[p.n] ?? null } });
    }
    for (const t of FAMILIES) {
      const i = t.people.findIndex((x) => bare(x.he) === f);
      if (i >= 0) return NextResponse.json({ person: { n: t.people[i].he, fam: t.id, t: t.t, i } });
    }
  }
  return NextResponse.json({}, { headers: { "Cache-Control": "public, max-age=86400" } });
}
