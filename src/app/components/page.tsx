import type { Metadata } from "next";
import Avatar from "@/components/fun/Avatar";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Icon, { ICON_NAMES } from "@/components/ui/Icon";
import { InfoSection } from "@/components/ui/InfoPage";
import QrCode from "@/components/ui/QrCode";
import ComponentDemos from "@/components/ui/ComponentDemos";
import { CORPUS_LABELS, CORPUS_STYLE, CORPORA } from "@/lib/catalog";

export const metadata: Metadata = { title: "גלריית רכיבים", description: "הרכיבים של האתר במקום אחד, למפתחים.", robots: { index: false } };

const COLORS = ["bg", "surface", "surface-2", "ink", "muted", "line", "accent", "accent-soft", "gold"];

/** הרכיבים החוזרים של האתר, לבדיקה של כל ערכת צבעים. זה מחליף Storybook, בלי חבילה נוספת */
export default function ComponentsPage() {
  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <Breadcrumbs items={[{ label: "גלריית רכיבים" }]} />
      <h1 className="font-serif text-4xl font-bold">גלריית רכיבים</h1>
      <InfoSection title="צבעים">
        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5">
          {COLORS.map((c) => <li key={c} className="text-sm"><span className="block h-12 rounded-lg border border-line" style={{ background: `var(--${c})` }} /><code>{c}</code></li>)}
        </ul>
        <ul className="mt-3 flex flex-wrap gap-3">{CORPORA.map((c) => <li key={c} className="border-t-4 pt-1 text-sm" style={{ borderColor: CORPUS_STYLE[c].color }}>{CORPUS_LABELS[c]}</li>)}</ul>
      </InfoSection>
      <InfoSection title="כתב">
        <p className="font-serif text-4xl font-bold">כותרת בפרנק רוהל</p>
        <p>טקסט ממשק ב-IBM Plex Sans Hebrew</p>
        <p className="text-source text-2xl">בְּרֵאשִׁ֖ית בָּרָ֣א אֱלֹהִ֑ים</p>
        <p style={{ fontFamily: "var(--font-rashi)" }} className="text-xl">כתב רש״י</p>
      </InfoSection>
      <InfoSection title="כפתורים וחלונות"><ComponentDemos /></InfoSection>
      <InfoSection title="מפרשים">
        <div className="flex flex-wrap gap-4">{[["רש״י", "Rashi"], ["תוספות", "Tosafot"], ["רמב״ן", "Ramban"], ["אבן עזרא", "Ibn Ezra"], ["ספורנו", "Sforno"]].map(([he, en]) => <span key={en} className="flex items-center gap-2"><Avatar name={he} colorKey={en} />{he}</span>)}</div>
      </InfoSection>
      <InfoSection title="אייקונים">
        <ul className="grid grid-cols-4 gap-3 sm:grid-cols-8">{ICON_NAMES.map((n) => <li key={n} className="grid justify-items-center gap-1 text-xs"><Icon name={n} className="text-2xl" /><code>{n}</code></li>)}</ul>
      </InfoSection>
      <InfoSection title="קוד QR"><div className="w-40"><QrCode value="https://sefer-hakodesh.onrender.com" label="קוד QR לדוגמה" /></div></InfoSection>
    </main>
  );
}
