import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import ReportError from "@/components/disputes/ReportError";
import InfoPage, { InfoSection } from "@/components/ui/InfoPage";

export const metadata: Metadata = { openGraph: { images: [ogPage("/accessibility")] }, title: "הצהרת נגישות", description: "מה נעשה כדי שהאתר יהיה נגיש, אילו התאמות יש, ואיך מדווחים על בעיה." };

const STATE: [string, boolean, string][] = [
  ["כלי בדיקה אוטומטי (axe)", true, "בכל דף חדש, בשלושת המצבים ובניגודיות גבוהה, במחשב ובטלפון."],
  ["מקלדת בלבד", true, "ניווט, תפריטים, חלונות ומסך הלימוד."],
  ["רוחב טלפון (390)", true, "בלי גלילה לצדדים."],
  ["אותיות פי שלוש במסך הלימוד", true, "הטקסט נשבר לשורות, והדף לא נחתך."],
  ["קורא מסך בידי אדם עיוור", false, "נבדקו רק התוויות והמבנה. נשמח לעזרה."],
  ["ברייל", false, "ההמרה נבדקה מול טבלה, לא בידי קורא ברייל."],
  ["הקראה בכל מכשיר", false, "תלויה בקול העברי שמותקן במכשיר."],
  ["ציורים ומפות", true, "לכל ציור נוף יש תיאור במילים בגלריה, ולכל מפה רשימת התחנות עם הפסוק והמרחק. בראש הדפים הציורים מוגדרים כקישוט."],
];

export default function AccessibilityPage() {
  return (
    <InfoPage title="הצהרת נגישות" icon="♿" lead="האתר נבנה לפי הנחיות WCAG 2.1 ברמה AA, ונבדק באופן שוטף בכלי בדיקה אוטומטיים ובמקלדת.">
      <InfoSection title="מה נעשה">
        <ul className="list-disc space-y-1 ps-6">
          <li>כל הדפים המרכזיים נבדקים בכלי axe בשלוש ערכות הנושא (לילה, יום, קלף) ובניגודיות גבוהה, במחשב ובטלפון.</li>
          <li>ניגודיות צבעים בהתאם לרמה AA, וערכת ניגודיות גבוהה בהגדרות הקריאה.</li>
          <li>ניווט מלא במקלדת, טבעת מיקוד בולטת, קישור &quot;דילוג לתוכן&quot; בראש כל דף.</li>
          <li>כותרות היררכיות, תוויות לכל פקד, והודעות חיות (aria-live) לתוצאות ולשינויים.</li>
          <li>הקראה קולית של הטקסט והמפרשים, הגדלת גופן, ריווח שורות ורוחב עמודה.</li>
          <li>כיבוי אנימציות (גם לפי הגדרת המערכת &quot;הפחתת תנועה&quot;).</li>
          <li>שפה מסומנת (עברית, ואנגלית בתרגום) לקוראי מסך.</li>
        </ul>
      </InfoSection>
      <InfoSection title="מה בדקנו, ומה עדיין לא">
        <table className="w-full text-start"><caption className="sr-only">מצב הנגישות לפי נושא</caption><thead><tr><th scope="col" className="py-2 text-start">נושא</th><th scope="col" className="py-2 text-start">מצב</th></tr></thead><tbody>{STATE.map(([t, ok, x]) => <tr key={t} className="border-t border-line align-top"><th scope="row" className="py-3 pe-4 text-start font-bold">{t}</th><td className="py-3"><b className={ok ? "text-accent" : "text-gold"}>{ok ? "נבדק" : "לא נבדק"}</b>. {x}</td></tr>)}</tbody></table>
        <p>העדכון האחרון: דצמבר 2026.</p>
      </InfoSection>
      <InfoSection title="כלים שימושיים"><ul className="list-disc space-y-1 ps-6"><li><Link href="/braille" className="underline">טקסטים בברייל</Link></li><li><Link href="/guide/simple" className="underline">מדריך פשוט באותיות גדולות</Link></li><li><Link href="/settings" className="underline">גודל, ניגודיות לכל אזור, והקראה</Link></li><li>הדפסה באותיות גדולות: בכל דף לימוד, בתפריט ״עוד״.</li></ul></InfoSection>
      <InfoSection title="מגבלות ידועות">
        <ul className="list-disc space-y-1 ps-6">
          <li>הטקסטים מגיעים מ-Sefaria; בחלקם הניקוד או הסימון אינו אחיד.</li>
          <li>צורת הדף בעמודות צרות קשה יותר לקריאה במסך קטן — מומלצת התצוגה הנקייה.</li>
          <li>תמונות שיתוף ותעודות סיום הן תמונות; הטקסט שלהן מופיע גם בדף עצמו.</li>
        </ul>
      </InfoSection>
      <InfoSection title="נתקלתם בבעיה?">
        <p>
          ספרו לנו מה ניסיתם לעשות, באיזה דף ובאיזה דפדפן/קורא מסך. אפשר דרך <Link href="/disputes/new" className="underline">טופס ההצעות</Link> (בשדה ההערות), ובפרויקט הקוד הפתוח.
        </p>
        <ReportError disputeId="a11y" label="דיווח על בעיית נגישות" prompt="מה לא עבד? (באיזה דף, באיזה קורא מסך או דפדפן, ומה ציפיתם שיקרה)" />
      </InfoSection>
    </InfoPage>
  );
}
