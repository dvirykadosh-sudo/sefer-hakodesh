import { perRequest } from "@/lib/per-request";
import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import EasyRead from "@/components/ui/EasyRead";
import { InfoSection } from "@/components/ui/InfoPage";
import { PageStory, type Chapter } from "@/components/desk/AboutStory";
import { GATES } from "@/lib/gates";
import { STORIES } from "@/lib/stories";
import { getIndex } from "@/lib/sifrei";
import { getAllDisputes } from "@/lib/disputes-server";
import { BOOKS, CORPORA, CORPUS_LABELS, booksByCorpus } from "@/lib/catalog";

export const metadata: Metadata = { openGraph: { images: [ogPage("/about")] }, title: "אודות ומקורות הנתונים", description: "מה זה ספר הקודש, מאיפה מגיעים הטקסטים, ואיך נבנית מפת המחלוקות." };

export const revalidate = 86400;
export default async function AboutPage() {
  await perRequest();
  const disputes = (await getAllDisputes().catch(() => [])).length, units = (getIndex()?.sections ?? []).flatMap((x) => x.books).length;
  const story: Chapter[] = [
    { scene: "beit-midrash", k: "ההתחלה", t: "שאלה אחת על דף אחד", x: ["כשלומדים פסוק או סוגיה, המפרשים חלוקים. מי אומר מה? ומה יוצא מזה? כדי לענות צריך לפתוח כמה ספרים ולהשוות ביניהם.", "בדצמבר 2026 התחלנו לבנות דף אחד: הטקסט באמצע, ולידו השיטות זו מול זו."] },
    { scene: "library", k: "הספרייה", t: `${BOOKS.length} ספרים על מדף אחד`, x: ["תנ״ך, משנה, תלמוד, מדרש והלכה, עם המפרשים. את הטקסטים לא כתבנו. הם מגיעים מ־Sefaria וממאגרים פתוחים אחרים, ואנחנו מסדרים אותם."], href: "/library", l: "לספרייה" },
    { scene: "two-ways", k: "המחלוקות", t: disputes ? `${disputes} מחלוקות, שיטה מול שיטה` : "שיטה מול שיטה", x: ["לכל מחלוקת יש שאלה, שיטות, ומי שמחזיק בכל אחת. כל ציטוט במירכאות נבדק אות באות מול המקור."], href: "/disputes", l: "למחלוקות" },
    { scene: "tallit", k: "התפילה", t: "סידור שיודע איזה יום היום", x: ["הוספנו סידור עדות המזרח ומחזור לכל חג. בראש חודש ובצום התוספות מופיעות במקומן, ובטלפון אפשר להתפלל במסך נקי."], href: "/siddur", l: "לסידור" },
    { scene: "light-book", k: "הכתיבה", t: "ביאור על כל התנ״ך", x: [`${units} ספרי עיון, מאמר אחר מאמר, נכתבו לאתר. אפשר לקרוא אותם כמו ספר פתוח, לדפדף, ולהוריד כקובץ.`], href: "/sifrei", l: "לספרי הקודש" },
    { scene: "garden", k: "הבית", t: "גם לילדים, גם לשולחן שבת", x: [`${STORIES.length} סיפורים עם הלכה, עלונים מצוירים לפי גיל, משחקים וחידונים, ו־${GATES.length} שערי לימוד בנושאים מהחיים.`], href: "/kids", l: "לעולם הילדים" },
    { scene: "shabbat-window", k: "היום", t: "ממשיכים לבנות", x: ["בכל כמה ימים נוסף משהו חדש. עדיין לא הכול עבר הגהה של רב, ואנחנו אומרים בדיוק מה נבדק ומה לא."], href: "/trust", l: "מה נבדק ומה לא" },
  ];
  return (
    <EasyRead title="אודות"><PageStory story={story}>
      <InfoSection title="מה יש בספרייה">
        <ul className="grid grid-cols-2 gap-x-8 sm:grid-cols-4">
          {CORPORA.map((c) => (
            <li key={c} className="border-t border-line">
              <Link href={`/library?corpus=${c}`} className="group block py-4">
                <span className="block font-serif text-4xl font-bold text-accent">{booksByCorpus(c).length}</span>
                <span className="block font-semibold group-hover:underline">{CORPUS_LABELS[c]}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="text-muted">סך הכול {BOOKS.length} ספרים.</p>
      </InfoSection>
      <InfoSection title="מאיפה הטקסטים?">
        <p>
          טקסטי הספרייה, המפרשים, המילונים ולוח הלימוד היומי נטענים בזמן אמת מ-
          <a href="https://www.sefaria.org" className="underline" target="_blank" rel="noreferrer">
            Sefaria
          </a>
          , ספרייה פתוחה של טקסטים יהודיים. האתר לא משנה את הטקסטים, רק מסדר ומציג אותם. הסידור הוא מהדורה פתוחה מ-Sefaria ששמורה באתר, וספרי העיון על התנ״ך נכתבו עבור האתר.
        </p>
      </InfoSection>
      <InfoSection title="מפת המחלוקות">
        <p>
          כל מחלוקת היא סיכום עריכתי: השאלה, השיטות והמפרשים שמחזיקים בכל אחת. הלשון המלאה של כל מפרש נטענת חי מ-Sefaria, וכל ציטוט במירכאות נבדק אות באות מול המקור. מחלוקות חדשות אפשר{" "}
          <Link href="/disputes/new" className="underline">
            להציע
          </Link>
          , והן עוברות אישור של עורך.
        </p>
      </InfoSection>
      <InfoSection title="שאל — בלי AI">
        <p>
          ב<Link href="/ask" className="underline">שאל</Link> האתר מזהה בשאלה מראה מקום, מפרשים, מושג או מילה, ומרכיב תשובה רק ממקורות — טקסט, פירוש, מחלוקת ממופה, ערך מילון או נושא מ-Sefaria — עם קישור לכל דבר. אין ניסוח של מכונה.
        </p>
      </InfoSection>
      <InfoSection title="אמון ודיוק">
        <p><Link href="/trust" className="underline">מה נבדק ומה עדיין לא</Link>, ואיך מדווחים על טעות.</p>
      </InfoSection>
      <InfoSection title="לאתרים ולמוסדות">
        <p>אפשר <Link href="/partners" className="underline">להציג את התוכן באתר שלכם</Link>, בלי עלות.</p>
      </InfoSection>
      <InfoSection title="פרטיות">
        <p>ההתקדמות, ההערות, הסימניות, דף המקורות וההגדרות נשמרים רק בדפדפן שלכם. אין חשבונות ואין מעקב. לשרת נשלח רק מה שאתם שולחים בעצמכם: הודעות בחדר חברותא, הצעות ודיווחים. אפשר לגבות ולשחזר ב"הלימוד שלי".</p>
      </InfoSection>
    </PageStory></EasyRead>
  );
}
