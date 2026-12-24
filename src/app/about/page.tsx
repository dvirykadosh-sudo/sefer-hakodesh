import type { Metadata } from "next";
import Link from "next/link";
import InfoPage, { InfoSection } from "@/components/ui/InfoPage";
import { BOOKS, CORPORA, CORPUS_LABELS, booksByCorpus } from "@/lib/catalog";

export const metadata: Metadata = { title: "אודות ומקורות הנתונים", description: "מה זה ספר הקודש, מאיפה מגיעים הטקסטים, ואיך נבנית מפת המחלוקות." };

export default function AboutPage() {
  return (
    <InfoPage title="אודות" icon="📜" lead="ספריית קודש בעברית מלאה, עם המפרשים הקלאסיים ומפת מחלוקות לפי מפרש. בלי הרשמה ובלי עלות.">
      <InfoSection title="מה יש בספרייה">
        <ul className="list-disc space-y-1 ps-6">
          {CORPORA.map((c) => (
            <li key={c}>
              <Link href={`/library?corpus=${c}`} className="font-semibold underline">
                {CORPUS_LABELS[c]}
              </Link>{" "}
              — {booksByCorpus(c).length} ספרים
            </li>
          ))}
        </ul>
        <p className="text-sm text-muted">סך הכול {BOOKS.length} ספרים.</p>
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
      <InfoSection title="פרטיות">
        <p>ההתקדמות, ההערות, הסימניות, דף המקורות וההגדרות נשמרים רק בדפדפן שלכם. אין חשבונות ואין מעקב. לשרת נשלח רק מה שאתם שולחים בעצמכם: הודעות בחדר חברותא, הצעות ודיווחים. אפשר לגבות ולשחזר ב"הלימוד שלי".</p>
      </InfoSection>
    </InfoPage>
  );
}
