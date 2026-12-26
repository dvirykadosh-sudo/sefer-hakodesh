"use client";

import { useState } from "react";
import { positionColor, type DisputeDTO } from "@/lib/disputes";
import { guideFor } from "@/data/dispute-guides";

const names = (d: DisputeDTO, i: number) => `${d.positions[i].label} · ${d.positions[i].holders.map((h) => h.nameHe).join(", ")}`;

/** נפקא מינה כמקרה מבחן: שואלים מה הדין, ורואים מה תענה כל שיטה. ומתחתיו הסבר לילדים */
export default function DisputeCase({ dispute, scene }: { dispute: DisputeDTO; scene?: string }) {
  const g = guideFor(dispute.topic);
  const [pick, setPick] = useState<number | null>(null);
  if (!g) return null;
  const answers = g.answers.length === dispute.positions.length ? g.answers : [];
  return (
    <section className="mt-5 grid gap-3 md:grid-cols-2" aria-label="מקרה מבחן והסבר לילדים">
      {answers.length > 0 && (
        <div className="rounded-xl border border-line bg-surface p-5" data-case>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {scene && <img src={`/scenes/${scene}-s.webp`} alt="" width={800} height={450} loading="lazy" className="case-img" />}
          <h2 className="font-serif text-2xl font-bold">מה הייתם עונים?</h2>
          <p className="mt-1 leading-relaxed">{g.ask}</p>
          <div className="mt-3 space-y-2">
            {answers.map((a, i) => (
              <button key={i} type="button" aria-pressed={pick === i} onClick={() => setPick(i)} className="press block w-full rounded-lg border px-3 py-2 text-start text-sm leading-relaxed hover:border-accent" style={pick === null ? { borderColor: "var(--line)" } : { borderColor: positionColor(i) }}>
                {a}
                {pick !== null && <b className="mt-1 block text-xs">{names(dispute, i)}{pick === i ? " · הבחירה שלכם" : ""}</b>}
              </button>
            ))}
          </div>
          <p role="status" className="mt-2 min-h-5 text-sm text-muted">{pick === null ? "בחרו תשובה, ותראו מי סובר כך." : `עניתם כמו ${dispute.positions[pick].holders.map((h) => h.nameHe).join(" ו")}. להלכה למעשה שואלים רב.`}</p>
        </div>
      )}
      <div className="rounded-xl border border-line bg-surface p-5" data-kids>
        <h2 className="font-serif text-2xl font-bold">הסבר לילדים</h2>
        <p className="mt-1 text-lg leading-relaxed">{g.kids}</p>
      </div>
    </section>
  );
}
