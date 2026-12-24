"use client";

import { useReportWebVitals } from "next/web-vitals";
import { recordVital, vitalsStore, VITALS } from "@/lib/web-vitals";

const report = (m: { name: string; value: number }) => {
  if (VITALS.some((v) => v.id === m.name)) vitalsStore.set((s) => recordVital(s, location.pathname, m.name, m.value));
};

/** מודד את מהירות הדפים בדפדפן הזה. הנתונים נשארים כאן ומוצגים בלוח העורך */
export function WebVitalsRecorder() {
  useReportWebVitals(report);
  return null;
}

export function WebVitalsPanel() {
  const all = vitalsStore.use();
  return (
    <section data-web-vitals>
      <h2 className="mb-1 font-serif text-2xl font-bold">⚡ מהירות הדפים (בדפדפן הזה)</h2>
      <p className="mb-3 text-sm text-muted">75% מהמדידות היו מהירות מהערך שמוצג. הנתונים נאספים מהגלישה שלך ולא נשלחים.</p>
      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {VITALS.map((v) => {
          const p = percentile75(all[v.id]?.map((x) => x.value) ?? []);
          return (
            <li key={v.id} className="rounded-2xl border border-line bg-surface p-3">
              <p className="text-sm text-muted">{v.he}</p>
              <p className="text-xl font-bold tabular-nums">{p === null ? "—" : v.id === "CLS" ? p.toFixed(3) : `${(p / 1000).toFixed(2)} שנ׳`}</p>
              <p className="text-xs">{p === null ? "אין עדיין מדידות" : `${p <= v.good ? "✓ טוב" : p <= v.poor ? "בינוני" : "⚠️ איטי"} · ${all[v.id].length} מדידות`}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function percentile75(xs: number[]): number | null {
  if (!xs.length) return null;
  return [...xs].sort((a, b) => a - b)[Math.ceil(xs.length * 0.75) - 1];
}
