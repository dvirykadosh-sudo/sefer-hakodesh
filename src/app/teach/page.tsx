import type { Metadata } from "next";
import Link from "next/link";
import PrintButton from "@/components/school/PrintButton";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { AGES } from "@/lib/alon";
import { bookSections, booksByCorpus, bookUrlTitle } from "@/lib/catalog";
import { getRawText } from "@/lib/sefaria";
import { questionsOf, unitForChapter, codeOfEn } from "@/lib/sifrei-enrich";
import { getBook } from "@/lib/sifrei";
import { hebNumeral } from "@/lib/story-labels";
import { STORIES } from "@/lib/stories";
import { within } from "@/lib/within";
import { makeWorksheet, type Worksheet } from "@/lib/worksheet";

export const dynamic = "force-dynamic";
const description = "כלים למורים: דף עבודה מכל פרק בתנ״ך עם דף תשובות, עלונים מאוירים לפי גיל, סיפורים לדיון ומצגת למסך הכיתה.";
export const metadata: Metadata = { title: "למורים", description, openGraph: { title: "למורים", description } };
const input = "mt-1 block min-h-12 w-full rounded-lg border border-line bg-bg px-3";

const TOOLS: [string, [string, string, string][]][] = [
  ["להכנת השיעור", [
    ["/stories/avner/lesson", "מערך שיעור ומצגת", "מכל סיפור: מערך לפי דקות ומצגת למסך. לדוגמה, יואב ואבנר"],
    ["/stories", "סיפור והלכה", `${STORIES.length} סיפורים מהתנ״ך עם הגמרא, הפסק ושאלות לדיון`],
    ["/dvar", "דבר תורה מוכן", "לפי פרשה ולפי אורך"],
    ["/sheet", "דף מקורות", "אוספים מקורות מכל האתר, מוסיפים שאלות ומדפיסים"],
    ["/gates/chain", "מן הפסוק אל הפסק", "שמונה הלכות, מהתורה ועד השולחן ערוך"],
    ["/gates", "שערי לימוד", "מלכים ונביאים, נשות התנ״ך, מידות, שיחות גדולות ועוד"],
    ["/teach/year", "לוח שנת לימודים", "כל הפרשות והחגים בשנה, עם עלון לכל שבוע"],
    ["/family", "לימוד הורים וילדים", "עשר דקות בבית לפי הפרשה"],
  ]],
  ["להדפסה", [
    ["/alon", "עלון פרשה מאויר", `${AGES.length} גרסאות לפי גיל, עם חידות, ציור לצביעה ותשובות`],
    ["/alon/mine", "עלון אישי", "בוחרים מאמרים, מוסיפים הודעות ומדפיסים"],
    ["/teach/exam", "מבחן על חומש", "שאלות לבחירה, ידע ומחשבה, עם ניקוד ודף תשובות"],
    ["/booklet", "חוברות לימוד", "חוברת עבודה לכל חומש, גם במהדורת מורה"],
    ["/teach/bingo", "בינגו וסידור פסוקים", "לוחות מוכנים להדפסה לפי חומש"],
    ["/teach/certificate", "תעודות לתלמידים", "כותבים שמות ומדפיסים לכל הכיתה"],
    ["/gates/melachot/color", "ציורי המלאכות והמשכן", "דפי צביעה להדפסה"],
    ["/invite", "בית הדפוס", "הזמנות, מודעות ושלטים עם ציורי האתר"],
    ["/board", "לוח קיר", "זמנים, פרשה ותוספות בתפילה, למסך או להדפסה"],
  ]],
  ["משחק ותרגול", [
    ["/teach/class", "כלי כיתה", "גלגל הגרלה, שעון, ניקוד וחלוקה לקבוצות"],
    ["/teach/game", "משחק קבוצות", "שתי קבוצות מתחרות על המסך, עשר שאלות מהתנ״ך"],
    ["/gates/court", "בית דין של המלכים", "תיקים מהתנ״ך להצבעה בכיתה"],
    ["/learn", "חידון ולימוד בעל פה", "לתרגול בכיתה או בבית, בלי הרשמה"],
    ["/teach/practice", "הכנה למבחן", "לוח חזרה, סיכומים ושאלות לכל חומש"],
    ["/disputes/quiz", "חידון מחלוקות", "מי מהמפרשים אמר מה"],
    ["/kids", "סיפורי התורה", "ספר מצויר לגן ולכיתות הנמוכות, עם הקראה"],
  ]],
  ["ידע ועיון", [
    ["/maps", "מפות התנ״ך", "מסעות האבות, המדבר, הנחלות והגלות, עם פסוק לכל מקום"],
    ["/sages", "חכמי ישראל", "מי למד ממי, מתי ואיפה"],
    ["/timeline", "ציר הזמן", "מבריאת העולם ועד ימינו, עם השנה העברית"],
    ["/families", "אילנות יוחסין", "משפחות התנ״ך, עם הפסוק ליד כל שם"],
    ["/mitzvot", "תרי״ג מצוות", "לפי מניין הרמב״ם, עם פסוק וחיפוש"],
    ["/dictionary", "מילון", "מילים, ראשי תיבות ומונחים"],
  ]],
];

export default async function TeachPage({ searchParams }: { searchParams: Promise<{ b?: string; c?: string; n?: string }> }) {
  const sp = await searchParams;
  const books = booksByCorpus("TANAKH");
  const book = books.find((b) => bookUrlTitle(b) === sp.b) ?? null;
  const chapters = book ? bookSections(book).length : 0;
  const ch = Math.min(chapters || 1, Math.max(1, Number.parseInt(sp.c ?? "1", 10) || 1));
  const n = Math.min(99, Math.max(0, Number.parseInt(sp.n ?? "0", 10) || 0));
  let ws: Worksheet | null = null, failed = false, open: string[] = [];
  if (book) {
    try {
      const raw = await within(getRawText(`${bookUrlTitle(book)}.${ch}`), 12_000);
      ws = makeWorksheet(((raw.he ?? []) as unknown as string[]).flat(3) as string[], `${book.en}${ch}.${n}`);
      const code = codeOfEn(book.en);
      const unit = code && unitForChapter(code, ch);
      const bk = code ? getBook(code) : null;
      const items = bk ? [...bk.chapters, ...bk.parashot.flatMap((p) => p.items)].filter((i) => i.ch === ch) : [];
      if (unit) open = questionsOf(items.flatMap((i) => i.blocks)).map((q) => q.x).filter((x) => x.length < 150).slice(n * 4, n * 4 + 4);
    } catch { failed = true; }
  }
  const title = book ? `${book.he} פרק ${hebNumeral(ch)}` : "";
  return (
    <main className="mx-auto max-w-4xl px-4 py-8" id="teach">
      <div className="no-print">
        <Breadcrumbs items={[{ label: "למורים" }]} />
        <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">למורים</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">בוחרים פרק ומקבלים דף עבודה מוכן עם דף תשובות. השאלות נבנות מהפסוקים עצמם.</p>
        <form action="/teach" className="mt-8 grid items-end gap-4 sm:grid-cols-[2fr_1fr_auto]">
          <label>ספר<select name="b" defaultValue={book ? bookUrlTitle(book) : "Genesis"} className={input}>{books.map((b) => <option key={b.en} value={bookUrlTitle(b)}>{b.he}</option>)}</select></label>
          <label>פרק<input name="c" type="number" min={1} max={150} defaultValue={ch} className={input} inputMode="numeric" /></label>
          <button className="press min-h-12 rounded-lg bg-accent px-6 font-semibold text-bg" data-ws-make>הכנת דף עבודה</button>
        </form>
      </div>
      {failed && <p role="alert" className="mt-8 rounded-xl border border-line bg-surface p-5">לא הצלחנו לטעון את הפרק כרגע. נסו שוב בעוד רגע.</p>}
      {ws && book && (
        <>
          <div className="no-print mt-6 flex flex-wrap gap-3">
            <PrintButton label="הדפסת הדף והתשובות" primary />
            <Link href={`/teach?b=${bookUrlTitle(book)}&c=${ch}&n=${n + 1}`} scroll={false} className="press inline-flex min-h-12 items-center rounded-lg border border-line px-6 font-semibold hover:border-accent" data-ws-next>שאלות אחרות</Link>
            <Link href={`/screen/${bookUrlTitle(book)}.${ch}`} className="press inline-flex min-h-12 items-center rounded-lg border border-line px-6 font-semibold hover:border-accent">הפרק על מסך הכיתה</Link>
          </div>
          <article className="ws" data-worksheet>
            <div className="ws-head"><h2>{title}</h2><p>שם: <u /> כיתה: <u /></p></div>
            <section><h3>השלימו את הפסוקים</h3><p className="ws-bank">{ws.bank.join("  ·  ")}</p><ol>{ws.cloze.map((c) => <li key={c.n}>{c.parts.map((p, i) => <span key={i}>{p ?? <u role="img" aria-label="מילה חסרה" />} </span>)}</li>)}</ol></section>
            {ws.said.length > 0 && <section><h3>מי אמר למי?</h3><ol>{ws.said.map((s) => <li key={s.n}><q>{s.quote}</q><p className="ws-line">אמר: <u /> אל: <u /></p></li>)}</ol></section>}
            {ws.order.length > 0 && <section><h3>מה קרה קודם? סדרו במספרים מ־1 עד 5</h3><ul>{ws.order.map((o) => <li key={o.n}><i /> {o.text}</li>)}</ul></section>}
            <section><h3>מצאו בפרק ובארו במילים שלכם</h3><ul className="ws-words">{ws.words.map((w) => <li key={w.w}>{w.w} <u /></li>)}</ul></section>
            {open.length > 0 && <section><h3>שאלות לדיון</h3><ol>{open.map((q) => <li key={q}>{q}</li>)}</ol></section>}
          </article>
          <article className="ws ws-key" data-worksheet-key>
            <div className="ws-head"><h2>תשובות למורה: {title}</h2></div>
            <section><h3>השלמת פסוקים</h3><ol>{ws.cloze.map((c) => <li key={c.n}>{c.missing.join(", ")} (פסוק {hebNumeral(c.n)})</li>)}</ol></section>
            {ws.said.length > 0 && <section><h3>מי אמר למי</h3><ol>{ws.said.map((s) => <li key={s.n}>{s.who} אל {s.to} (פסוק {hebNumeral(s.n)})</li>)}</ol></section>}
            {ws.order.length > 0 && <section><h3>סדר הפסוקים, לפי הסדר שבדף</h3><p>{ws.order.map((o) => [...ws!.order].map((x) => x.n).sort((a, b) => a - b).indexOf(o.n) + 1).join(", ")}</p></section>}
            <section><h3>איפה המילים</h3><p>{ws.words.map((w) => `${w.w}: פסוק ${hebNumeral(w.n)}`).join(" · ")}</p></section>
          </article>
        </>
      )}
      {TOOLS.map(([head, items], i) => (
        <section key={head} className="no-print mt-16" aria-labelledby={`t-${i}`} data-teach-group>
          <h2 id={`t-${i}`} className="font-serif text-3xl font-bold">{head}</h2>
          <ul className="mt-4 grid gap-x-12 md:grid-cols-2">
            {items.map(([h, t, x]) => <li key={h} className="border-b border-line"><Link href={h} className="group block py-5"><b className="font-serif text-2xl group-hover:text-accent">{t}</b><span className="mt-1 block text-muted">{x}</span></Link></li>)}
          </ul>
        </section>
      ))}
    </main>
  );
}
