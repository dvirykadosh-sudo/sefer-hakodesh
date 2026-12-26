import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import InfoPage, { InfoSection } from "@/components/ui/InfoPage";

export const metadata: Metadata = { openGraph: { images: [ogPage("/help")] }, title: "עזרה — איך משתמשים", description: "מדריך קצר: מסך הלימוד, צורת הדף, המפרשים, מפת המחלוקות, שאל, חיפוש, קיצורי מקלדת ולימוד בלי אינטרנט." };

const KEYS: [string, string][] = [
  ["j / k או חיצים", "קטע הבא / קודם"],
  ["n / p", "פרק הבא / קודם"],
  ["g", "קפיצה לקטע לפי מספר"],
  ["1 / 2 / 3", "תצוגה נקייה / צורת הדף / רציפה"],
  ["r", "הקראה"],
  ["c / l", "העתקת הקטע / קישור לקטע"],
  ["b", "סימנייה"],
  ["d", "אל הפירושים"],
  ["z", "מצב ריכוז (Esc ליציאה)"],
  ["f", "מסך מלא"],
  ["e", "תרגום אנגלי"],
  ["t", "ערכת נושא"],
  ["/", "חיפוש בדף"],
  ["m", "מצגת מהדף הפתוח"],
  ["להחזיק Ctrl", "הקיצורים של הדף"],
  ["?", "כל הקיצורים"],
  ["Ctrl+K", "שאל"],
  ["בחיפוש: j / k, Enter", "מעבר בין תוצאות / פתיחה (Ctrl+Enter — בלשונית חדשה)"],
];

export default function HelpPage() {
  return (
    <InfoPage title="עזרה" icon="🧭" lead="כל מה שצריך כדי להתחיל ללמוד — בחמש דקות.">
      <InfoSection title="רואים איך זה עובד"><p><Link href="/demos" className="underline">עשר הדגמות נעות קצרות</Link>, וסיור מודרך בדף הבית ובמסך הלימוד.</p></InfoSection>
            <InfoSection title="מוצאים מקום">
        <p>
          בדף הבית כותבים מראה מקום (<code>ברכות ב עמוד א</code>, <code>בראשית א ג</code>, <code>רמב״ם הלכות שבת א</code>), בוחרים מהמדפים, או נכנסים ל
          <Link href="/library" className="underline">אינדקס כל הספרים</Link>. כל ספר מקבל דף עם תוכן עניינים והתקדמות.
        </p>
      </InfoSection>
      <InfoSection title="לומדים">
        <p>במסך הלימוד שלוש עמודות: ניווט, הטקסט, וחלונית העומק. לחיצה על קטע פותחת את המפרשים ואת המחלוקות עליו.</p>
        <p>
          שלוש תצוגות: <b>נקייה</b> (קטעים ממוספרים), <b>צורת הדף</b> (כמו גמרא וילנא, עם רש״י ותוספות בכתב רש״י), ו<b>רציפה</b> (המפרשים בתוך הטקסט). בכפתור Aא — גודל, ניקוד, רוחב, ניגודיות ועוד.
        </p>
      </InfoSection>
      <InfoSection title="מחלוקות">
        <p>
          ב<Link href="/disputes" className="underline">מפת המחלוקות</Link> כל מחלוקת מחולקת לשיטות. לחיצה על שם מפרש מציגה את לשונו המלאה. לכל מחלוקת יש דף משלה עם שאלות לדיון ומחלוקות דומות.
        </p>
      </InfoSection>
      <InfoSection title="שואלים">
        <p>
          ב<Link href="/ask" className="underline">שאל</Link> כותבים שאלה חופשית: <code>מה אומר רש״י על בראשית א א</code>, <code>רמב״ן ורש״י</code>, <code>גימטריה של שלום</code>, <code>מה התאריך העברי</code>. ל
          <Link href="/dictionary" className="underline">מילון</Link> ול<Link href="/tools" className="underline">כלי לשון</Link> יש דפים משלהם.
        </p>
      </InfoSection>
      <InfoSection title="קיצורי מקלדת">
        <table className="w-full text-base">
          <caption className="sr-only">קיצורי מקלדת במסך הלימוד</caption>
          <thead>
            <tr className="text-muted">
              <th scope="col" className="py-1 text-start">מקש</th>
              <th scope="col" className="py-1 text-start">פעולה</th>
            </tr>
          </thead>
          <tbody>
            {KEYS.map(([k, v]) => (
              <tr key={k} className="border-t border-line">
                <td className="py-2.5">
                  <kbd className="rounded border border-line bg-surface-2 px-2 py-0.5 font-sans text-sm">{k}</kbd>
                </td>
                <td className="py-2.5">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </InfoSection>
      <InfoSection title="בלי אינטרנט">
        <p>אחרי התקנה כאפליקציה (״הוספה למסך הבית״), אפשר לשמור פרקים ללימוד בלי רשת בכפתור במסך הלימוד. הרשימה ב<Link href="/offline" className="underline">דף התוכן השמור</Link>.</p>
      </InfoSection>
      <InfoSection title="ההתקדמות שלי">
        <p>
          ב<Link href="/me" className="underline">הלימוד שלי</Link>: רצף ימים, מפת חום, הישגים, סימניות, הערות ותעודות סיום. הכול נשמר בדפדפן; גיבוי ושחזור — באותו דף.
        </p>
      </InfoSection>
    </InfoPage>
  );
}
