import type { Metadata } from "next";
import Link from "next/link";
import Drawing from "@/components/play/Drawing";
import TractateGate from "@/components/play/TractateGate";
import BookCover from "@/components/ui/BookCover";
import { ATLAS } from "@/data/atlas-art";
import { FRAMES } from "@/data/frames";
import { PEN } from "@/data/kid-art";
import Avatar from "@/components/fun/Avatar";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Icon, { ICON_NAMES } from "@/components/ui/Icon";
import { InfoSection } from "@/components/ui/InfoPage";
import QrCode from "@/components/ui/QrCode";
import ComponentDemos from "@/components/ui/ComponentDemos";
import { CORPUS_LABELS, CORPUS_STYLE, CORPORA } from "@/lib/catalog";

export const metadata: Metadata = { title: "מערכת העיצוב", description: "הצבעים, הכתב, הציורים והרכיבים של האתר במקום אחד.", robots: { index: false } };

const COLORS = ["bg", "surface", "surface-2", "ink", "muted", "line", "accent", "accent-soft", "gold"];

/** הרכיבים החוזרים של האתר, לבדיקה של כל ערכת צבעים. זה מחליף Storybook, בלי חבילה נוספת */
export default function ComponentsPage() {
  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <Breadcrumbs items={[{ label: "מערכת העיצוב" }]} />
      <h1 className="font-serif text-4xl font-bold">מערכת העיצוב</h1>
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
      <InfoSection title="שישה גדלים">
        <p>בכל האתר יש שישה גדלי טקסט. כל מחלקת גודל של Tailwind מתיישרת לאחד מהם.</p>
        <ul data-sizes>{[["text-sm", "קטן", "הערות ותוויות"], ["text-base", "גוף", "טקסט הממשק"], ["text-xl", "מוגדל", "מקור ופתיחים"], ["text-3xl", "כותרת משנה", "חלק בדף"], ["text-5xl", "כותרת", "שם הדף"], ["text-7xl", "פתיחה", "דף ראשי"]].map(([c, n, x]) => <li key={c} className="border-b border-line py-2"><span className={`${c} font-serif font-bold`}>{n}</span> <span className="text-muted">{x}, <code>{c}</code></span></li>)}</ul>
      </InfoSection>
      <InfoSection title="מדריך הציור">
        <ul className="list-disc space-y-1 ps-6"><li>קו חום אחיד בעובי 2, פינות עגולות, תיבה של 100×100.</li><li>בלי פני אדם, בלי דמויות ובלי סמלים של דתות אחרות.</li><li>צבע שטוח מתוך שלוש עשרה הצבעים שלמטה, בלי מעברי צבע.</li><li>ציורי הנוף: אור זהוב מן הצד, אבן ירושלמית, עצי זית, ומרכז התמונה פנוי.</li><li>ציור אינו חוזר פעמיים באותו דף, ותמיד יש לו שם או תיאור.</li></ul>
        <ul className="grid grid-cols-4 gap-3 sm:grid-cols-7" data-palette>{Object.entries({ זהב: PEN.G, כחול: PEN.B, שמיים: PEN.S, עץ: PEN.E, עלה: PEN.L, אדום: PEN.R, לבן: PEN.W, חול: PEN.N, ארגמן: PEN.K, דיו: PEN.D, אור: PEN.Y, חמרה: PEN.O, אבן: PEN.T }).map(([n, c]) => <li key={n} className="text-sm"><span className="block h-12 rounded-lg border border-line" style={{ background: c }} />{n}<br /><code dir="ltr">{c}</code></li>)}</ul>
        <div className="grid grid-cols-3 gap-4 sm:grid-cols-6">{["איל", "כינור", "בימה", "גביע לקידוש", "ספר תורה", "כוכבי אברהם"].map((n) => <Drawing key={n} a={ATLAS[n]} n={n} />)}</div>
        <p><Link href="/drawings" className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">כל הציורים</Link></p>
      </InfoSection>
      <InfoSection title="כפתורים"><div className="flex flex-wrap gap-3"><button type="button" className="btn btn-1">ראשי</button><button type="button" className="btn btn-2">משני</button><button type="button" className="btn btn-3">שקט</button></div><p>כפתור ראשי אחד בכל אזור. שטח לחיצה של 44 פיקסלים לפחות.</p></InfoSection>
      <InfoSection title="כריכות ושערים"><div className="flex flex-wrap items-end gap-6"><div className="w-36"><BookCover en="Isaiah" he="ישעיהו" corpus="TANAKH" /></div><div className="w-36"><TractateGate he="ברכות" seder="סדר זרעים" /></div>{FRAMES.slice(0, 3).map((f) => <span key={f.id} className="frm frm-s" style={{ borderImageSource: f.src }}>{f.t}</span>)}</div></InfoSection>
      <InfoSection title="תנועה"><p>תנועה קצרה, עד שתי עשיריות שנייה בלחיצה ועד שנייה וחצי בפתיחת דף. מי שביקש פחות תנועה במכשיר או בהגדרות, לא יראה אותה.</p></InfoSection>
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
