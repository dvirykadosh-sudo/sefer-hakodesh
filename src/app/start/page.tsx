import { ogPage } from "@/lib/og";
import PageScene from "@/components/ui/PageScene";
import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import StartSimple from "@/components/study/StartSimple";

const description = "למי שרק מתחיל ללמוד: פסוק ראשון עם פירוש, קריאה בכתב רש״י, מה יש בכל ספר, ואיך קוראים מראה מקום.";
export const metadata: Metadata = { title: "צעדים ראשונים", description, openGraph: { title: "צעדים ראשונים", description, images: [ogPage("/start")] } };

const A = "inline-flex min-h-11 items-center text-lg text-accent underline underline-offset-4";
const H = "font-serif text-3xl font-bold sm:text-4xl";
const VERSE = "בראשית ברא אלהים את השמים ואת הארץ".split(" ");
const LETTERS = [..."אבגדהוזחטיכלמנסעפצקרשתךםןףץ"];
const BOOKS: [string, string, string][] = [
  ["תנ״ך", "תורה, נביאים וכתובים. כאן הכול מתחיל, וכל שאר הספרים חוזרים אליו.", "/study/Genesis.1"],
  ["משנה", "ההלכות שנמסרו בעל פה, כפי שסידר אותן רבי יהודה הנשיא. לשון קצרה וברורה.", "/study/Mishnah_Berakhot.1"],
  ["גמרא", "חכמים שואלים על המשנה, מתווכחים ומביאים סיפורים. כאן כדאי ללמוד עם רש״י.", "/study/Berakhot.2a"],
  ["מדרש", "חכמים קוראים את סיפורי התורה בין השורות.", "/study/Bereshit_Rabbah.1"],
  ["הלכה", "מה עושים בפועל. הרמב״ם והשולחן ערוך מסודרים לפי נושאים.", "/halacha"],
];
const REFS: [string, string, string][] = [
  ["בראשית א׳, ג׳", "ספר בראשית, פרק א, פסוק ג", "/study/Genesis.1.3"],
  ["ברכות ב׳ ע״א", "מסכת ברכות, דף ב, הצד הראשון של הדף. ע״ב הוא הצד השני", "/study/Berakhot.2a"],
  ["משנה אבות א׳, ב׳", "מסכת אבות, פרק א, משנה ב", "/study/Pirkei_Avot.1.2"],
];
const DAILY: [string, string, string][] = [
  ["/dvar?l=s", "דבר תורה קצר על הפרשה", "עד שלוש דקות, אפשר גם לשולחן שבת"],
  ["/halacha", "הלכה אחת ביום", "ההלכה של היום, עם הסבר"],
  ["/stories", "סיפור והלכה", "סיפור מהתנ״ך ומה למדו ממנו"],
  ["/plans", "תוכנית לימוד", "בוחרים ספר וקצב, והאתר מחלק לימים"],
];

/** דף למי שנכנס בפעם הראשונה ולא למד קודם */
export default function StartPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8" id="start">
      <PageScene name="path" y="35%" />
      <Breadcrumbs items={[{ label: "צעדים ראשונים" }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">צעדים ראשונים</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">לא צריך לדעת דבר מראש. חמישה צעדים קצרים, ואפשר לעצור אחרי כל אחד מהם.</p>

      <section className="mt-12" aria-labelledby="s1">
        <h2 id="s1" className={H}>1. פסוק אחד, ופירוש אחד</h2>
        <p className="mt-3 text-lg leading-relaxed">פותחים את הפרק הראשון בתורה, קוראים פסוק ולוחצים עליו. לידו ייפתחו הפירושים. בפעם הראשונה מספיק רש״י: הוא מסביר את המילים ואת מה שקשה בפסוק.</p>
        <StartSimple href="/study/Genesis.1.1">לפסוק הראשון בתורה</StartSimple>
        <p className="mt-2 text-muted">הדף ייפתח במצב פשוט, עם מעט כפתורים. משם אפשר לעבור בלחיצה לתצוגה המלאה.</p>
        <p className="mt-3"><Link href="/read" className={A}>עוד לא קוראים עברית בקלות? לומדים לקרוא</Link></p>
      </section>

      <section className="mt-16" aria-labelledby="s2">
        <h2 id="s2" className={H}>2. כתב רש״י</h2>
        <p className="mt-3 text-lg leading-relaxed">בספרים המודפסים הפירושים כתובים באותיות אחרות. אלה אותן אותיות של עברית בצורה עגולה יותר, ומתרגלים אליהן מהר. נסו לקרוא את הפסוק בלי להסתכל בשורה התחתונה:</p>
        <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-4 rounded-2xl border border-line bg-surface p-6" data-start-rashi>
          {VERSE.map((w, i) => <li key={i} className="text-center"><span aria-hidden className="block text-4xl leading-normal" style={{ fontFamily: '"Noto Rashi Hebrew"' }}>{w}</span><span className="mt-1 block text-muted">{w}</span></li>)}
        </ul>
        <details className="mt-4">
          <summary className="inline-flex min-h-11 cursor-pointer items-center text-lg text-accent underline underline-offset-4">לכל האותיות, זו ליד זו</summary>
          <ul className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-9">
            {LETTERS.map((l) => <li key={l} className="flex items-center justify-center gap-3 rounded-lg border border-line py-2"><span className="font-serif text-2xl">{l}</span><span aria-hidden className="text-3xl" style={{ fontFamily: '"Noto Rashi Hebrew"' }}>{l}</span></li>)}
          </ul>
        </details>
        <p className="mt-3 leading-relaxed text-muted">באתר אפשר לבחור ב<Link href="/settings" className="text-accent underline underline-offset-4">הגדרות</Link> אם הפירושים יוצגו בכתב רש״י או באותיות רגילות.</p>
      </section>

      <section className="mt-16" aria-labelledby="s3">
        <h2 id="s3" className={H}>3. מה יש בכל ספר</h2>
        <ul className="mt-3">
          {BOOKS.map(([t, x, u]) => <li key={t} className="border-b border-line"><Link href={u} className="group block py-4"><b className="font-serif text-2xl group-hover:text-accent">{t}</b><span className="mt-1 block text-lg leading-relaxed text-muted">{x}</span></Link></li>)}
        </ul>
      </section>

      <section className="mt-16" aria-labelledby="s4">
        <h2 id="s4" className={H}>4. איך קוראים מראה מקום</h2>
        <p className="mt-3 text-lg leading-relaxed">מראה מקום הוא הכתובת של משפט בתוך ספר. כותבים אותו בתיבת החיפוש, ומגיעים ישר לשם.</p>
        <ul className="mt-3">
          {REFS.map(([t, x, u]) => <li key={t} className="border-b border-line py-4"><Link href={u} className="inline-flex min-h-11 items-center font-serif text-2xl font-bold text-accent underline underline-offset-4">{t}</Link><p className="text-lg text-muted">{x}</p></li>)}
        </ul>
      </section>

      <section className="mt-16" aria-labelledby="s5">
        <h2 id="s5" className={H}>5. כמה דקות בכל יום</h2>
        <p className="mt-3 text-lg leading-relaxed">בוחרים דבר אחד קטן וקבוע. עדיף מעט בכל יום מהרבה פעם בחודש.</p>
        <ul className="mt-3 grid gap-x-12 md:grid-cols-2">
          {DAILY.map(([u, t, x]) => <li key={u} className="border-b border-line"><Link href={u} className="group block py-4"><b className="font-serif text-2xl group-hover:text-accent">{t}</b><span className="mt-1 block text-lg text-muted">{x}</span></Link></li>)}
        </ul>
      </section>

      <section className="mt-16 rounded-2xl border border-line bg-surface p-6 sm:p-8" aria-labelledby="s6">
        <h2 id="s6" className="font-serif text-2xl font-bold">נתקעתם?</h2>
        <p className="mt-2 text-lg leading-relaxed">כותבים את השאלה במילים שלכם ומקבלים תשובה מתוך המקורות. בשאלה למעשה שואלים רב.</p>
        <p className="mt-2 flex flex-wrap gap-x-8"><Link href="/ask" className={A}>לשאול שאלה</Link><Link href="/guide" className={A}>מדריך מאויר לאתר</Link></p>
      </section>
    </main>
  );
}
