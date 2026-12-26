"use client";

import { useEffect, useState } from "react";
import { applyTheme } from "@/components/ThemeSwitcher";
import { lookBase, packLook, PRESETS, readLook, type Look } from "@/lib/look";
import { DEFAULT_SETTINGS, settingsStore } from "@/lib/reader";
import { copyText, toast } from "@/lib/toast";

const FONT = { serif: '"Frank Ruhl Libre", serif', sans: '"IBM Plex Sans Hebrew", sans-serif', noto: '"Noto Serif Hebrew", serif', david: '"David Libre", serif' };
/** תצוגה חיה בראש ההגדרות, ערכות מוכנות ושיתוף המראה */
export default function LookTools({ verse, at }: { verse: string; at: string }) {
  const s = settingsStore.use(), [got, setGot] = useState<Look | null>(null), [undo, setUndo] = useState<typeof s | null>(null);
  useEffect(() => {
    const read = () => { const m = location.hash.match(/^#look=([\w-]+)$/); if (m) { const l = readLook(m[1]); if (l) setGot(l); else toast("הקישור למראה אינו תקין", "⚠️"); history.replaceState(history.state, "", location.pathname); } };
    read(); addEventListener("hashchange", read); return () => removeEventListener("hashchange", read);
  }, []);
  const share = () => { const u = `${location.origin}/settings#look=${packLook(settingsStore.get(), (document.documentElement.getAttribute("data-theme") as Look["theme"]) ?? "night")}`; void copyText(u, "הקישור למראה הועתק"); };
  const B = "press min-h-12 rounded-lg border border-line bg-surface px-5 text-lg hover:border-accent";
  return (
    <section className="mt-8" aria-label="תצוגה וערכות" data-look>
      {got && <div role="alertdialog" aria-label="מראה שקיבלתם" className="mb-8 rounded-2xl border-2 border-gold bg-surface p-5"><p className="font-serif text-2xl font-bold">קיבלתם מראה מוכן</p><p className="mt-1 text-lg text-muted">להחליף אליו? ההערות והסימניות לא משתנות.</p><div className="mt-3 flex flex-wrap gap-3"><button type="button" className="press min-h-12 rounded-lg bg-accent px-6 text-lg font-bold text-bg" onClick={() => { const { theme, ...r } = got; setUndo(settingsStore.get()); settingsStore.set((x) => ({ ...x, ...lookBase(), ...r })); if (theme) applyTheme(theme); setGot(null); toast("המראה הוחלף"); }}>כן, להחליף</button><button type="button" className={B} onClick={() => setGot(null)}>לא עכשיו</button></div></div>}
      <div className="look-live" data-look-live><p style={{ fontSize: `${1.7 * s.scale}rem`, lineHeight: s.leading, letterSpacing: `${s.letterSpacing ?? 0}em`, fontFamily: FONT[s.font], textAlign: s.justify ? "justify" : undefined }}>{verse}</p><p className="mt-2 text-muted">{at}</p>
        <div className="mt-5 grid gap-x-10 gap-y-3 sm:grid-cols-2">{([["scale", "גודל הטקסט", 0.8, 1.8, 0.05], ["leading", "ריווח השורות", 1.6, 2.6, 0.1]] as const).map(([k, l, a, b, st]) => <label key={k} className="text-lg">{l}<input type="range" min={a} max={b} step={st} value={s[k]} aria-valuetext={k === "scale" ? `${Math.round(s[k] * 100)}%` : s[k].toFixed(1)} onChange={(e) => settingsStore.set((x) => ({ ...x, [k]: Number(e.target.value) }))} className="block min-h-11 w-full accent-[var(--color-accent)]" /></label>)}</div></div>
      <h2 className="mt-10 font-serif text-3xl font-bold">ערכה מוכנה</h2>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{PRESETS.map((p) => { const on = Object.entries(p.s).every(([k, v]) => ((s as unknown as Record<string, unknown>)[k] ?? (DEFAULT_SETTINGS as unknown as Record<string, unknown>)[k] ?? false) === v); return <li key={p.id}><button type="button" aria-pressed={on} data-preset={p.id} onClick={() => { setUndo(settingsStore.get()); settingsStore.set((x) => ({ ...x, ...p.s })); toast(`ערכת ${p.t} הופעלה`); }} className="press h-full w-full rounded-2xl border border-line bg-surface p-5 text-start hover:border-accent aria-pressed:border-2 aria-pressed:border-gold"><b className="font-serif text-2xl">{p.t}</b><span className="mt-1 block text-muted">{p.d}</span></button></li>; })}</ul>
      <div className="mt-4 flex flex-wrap gap-3">{undo && <button type="button" className={B} onClick={() => { settingsStore.set(undo); setUndo(null); toast("חזר למה שהיה"); }}>חזרה למה שהיה</button>}<button type="button" className={B} onClick={share}>שיתוף המראה שלי</button></div>
    </section>
  );
}
