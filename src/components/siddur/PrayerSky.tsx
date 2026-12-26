"use client";

import { useEffect, useState } from "react";
import { useCity } from "@/lib/city-pref";
import { sunTime } from "@/lib/zmanim";

const mix = (a: number[], b: number[], k: number) => a.map((x, i) => Math.round(x + (b[i] - x) * k));
const STOPS: [number, number[]][] = [[0, [24, 34, 78]], [0.45, [122, 72, 122]], [0.75, [226, 122, 92]], [1, [248, 190, 104]], [1.7, [140, 190, 232]]];
/** ראש הדף בצבע השמים בעיר שלכם: מעלות השחר ועד אחרי הזריחה, ובהיפוך סביב השקיעה */
export default function PrayerSky() {
  const city = useCity(), [c, setC] = useState<number[] | null>(null);
  useEffect(() => {
    const run = () => { const n = new Date(), t = (z: number, r: boolean) => sunTime(n.getFullYear(), n.getMonth() + 1, n.getDate(), city.lat, city.lon, z, r)?.getTime(), up = t(90.833, true), dawn = t(106.1, true), down = t(90.833, false), dark = t(98.5, false), x = n.getTime(); if (!up || !dawn || !down || !dark) return setC(null);
      const k = x < (up + down) / 2 ? (x - dawn) / (up - dawn) : 1 + (down - x) / (dark - down), v = Math.max(0, Math.min(1.7, k)), i = Math.max(1, STOPS.findIndex(([s]) => s >= v)); setC(mix(STOPS[i - 1][1], STOPS[i][1], (v - STOPS[i - 1][0]) / (STOPS[i][0] - STOPS[i - 1][0]))); };
    run(); const t = setInterval(run, 60_000); return () => clearInterval(t);
  }, [city]);
  return c && <div className="p-sky no-print" aria-hidden data-prayer-sky style={{ ["--ps" as string]: c.join(" ") }} />;
}
