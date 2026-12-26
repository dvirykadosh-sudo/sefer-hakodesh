import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import ReportError from "@/components/disputes/ReportError";
import InfoPage, { InfoSection } from "@/components/ui/InfoPage";

export const metadata: Metadata = { openGraph: { images: [ogPage("/accessibility")] }, title: "הצהרת נגישות", description: "מה נעשה כדי שהאתר יהיה נגיש, אילו התאמות יש, ואיך מדווחים על בעיה." };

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
