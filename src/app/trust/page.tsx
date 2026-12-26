import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import InfoPage, { InfoSection } from "@/components/ui/InfoPage";

const description = "איך נבדקות המילים באתר, מה כבר נבדק ומה עדיין מחכה לעין של רב.";
export const metadata: Metadata = { title: "אמון ודיוק", description, openGraph: { title: "אמון ודיוק", description, images: [ogPage("/trust")] } };
const A = "underline underline-offset-4";

export default function TrustPage() {
  return (
    <InfoPage title="אמון ודיוק" icon="📜" lead={description}>
      <InfoSection title="מה נבדק"><ul className="list-disc space-y-2 ps-5">
        <li>פסוקים בשערי הלימוד נחתכים מנוסח המסורה, ולא מוקלדים ביד.</li>
        <li>ציטוטים מהגמרא, מהמשנה, מהרמב״ם ומהשולחן ערוך בשערים נחתכים מהטקסט שב־Sefaria.</li>
        <li>ציטוטים במפת המחלוקות נבדקים אות באות מול המקור.</li>
        <li>סדר הפרשות בלוח שנת הלימודים הושווה ללוח חיצוני על פני 18 שנים.</li>
      </ul></InfoSection>
      <InfoSection title="מה עדיין לא נבדק"><ul className="list-disc space-y-2 ps-5">
        <li>ההסברים הקצרים שלנו להלכות, למנהגים ולתפילה עוד לא עברו הגהה של רב.</li>
        <li>השנים הקדומות בציר הזמן הן לפי המניין המסורתי, ויש להן גם תאריכים אחרים.</li>
        <li>זמני היום מחושבים לפי מיקום העיר, ולא מתוך לוח של קהילה.</li>
      </ul></InfoSection>
      <InfoSection title="איך להשתמש באתר"><p>האתר נועד ללימוד. להלכה למעשה שואלים רב, וליד כל עניין יש קישור למקור כדי שתוכלו לבדוק בעצמכם.</p></InfoSection>
      <InfoSection title="מצאתם טעות?"><p>בכל דף של מחלוקת יש כפתור לדיווח על טעות. את השינויים באתר רואים ב<Link href="/changelog" className={A}>מה חדש</Link>, ואת הרישיונות והמקורות ב<Link href="/credits" className={A}>תודות</Link>.</p></InfoSection>
    </InfoPage>
  );
}
