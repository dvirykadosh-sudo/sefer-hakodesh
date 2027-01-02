import { perRequest } from "@/lib/per-request";
import { ogPage } from "@/lib/og";
import Icon from "@/components/ui/Icon";
import { creditedEditions } from "@/lib/comment-store";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { creditName } from "@/lib/feedback";
import InfoPage, { InfoSection } from "@/components/ui/InfoPage";
import { getAllDisputes } from "@/lib/disputes-server";

export const revalidate = 3600;

export const metadata: Metadata = { openGraph: { images: [ogPage("/credits")] }, title: "תודות", description: "תודה למקורות, לכלים ולתורמים שבזכותם האתר קיים." };

export default async function CreditsPage() {
  await perRequest();
  const disputes = await getAllDisputes();
  const credits = [...new Set(disputes.filter((d) => d.origin === "COMMUNITY" && d.credit).map((d) => d.credit!))];
  const editions = creditedEditions(), thanked = await prisma.report.findMany({ where: { status: "THANKED" }, orderBy: { createdAt: "asc" }, take: 300, select: { text: true } }).catch(() => []), fixers = [...new Set(thanked.map((r) => creditName(r.text)).filter((x): x is string => !!x))];
  return (
    <InfoPage title="תודות" icon="🙏" lead="״איזהו חכם? הלומד מכל אדם״ — האתר עומד על כתפי אחרים.">
      <InfoSection title="מקורות">
        <ul className="list-disc space-y-1 ps-6">
          <li>
            <a href="https://www.sefaria.org" className="underline" target="_blank" rel="noreferrer">
              Sefaria
            </a>{" "}
            — הטקסטים, המפרשים, המילונים (ג׳סטרו, קליין, BDB), הנושאים ולוח הלימוד היומי. לכל מהדורה רישיון משלה: נחלת הכלל, CC BY, CC BY-SA, ויש מהדורות ברישיון CC BY-NC (שימוש לא מסחרי בלבד), ובהן נוסח הגמרא המנוקד ותרגומים לאנגלית של מהדורת ויליאם דוידסון (הרב עדין אבן־ישראל שטיינזלץ, הוצאת קורן).
          </li>
          <li>
            <a href="https://he.wikisource.org" className="underline" target="_blank" rel="noreferrer">ויקיטקסט</a>, סידור עדות המזרח במהדורת מרדכי שליח ציבור: מחזור ראש השנה, יום הכיפורים, שלוש רגלים, חנוכה ופורים, הצומות ותשעה באב, ברישיון{" "}
            <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.he" className="underline" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>. חילקנו את הנוסח לפסקאות, ותיקנו בו שבע טעויות הקלדה. גם ההדרן והקדיש שאחריו, וחלק מן הפיוטים בדף הבקשות, באים משם. תרגום אונקלוס שמור באתר לפי המהדורה הפתוחה שב-Sefaria, ברישיון CC BY-SA.
          </li>
          <li>
            התנ״ך השמור באתר: מקרא על פי המסורה, מתוך Sefaria, ברישיון{" "}
            <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.he" className="underline" target="_blank" rel="noreferrer">CC BY-SA</a>, בלי שינוי בנוסח.
          </li>
          <li>
            רוב הפירושים המרכזיים שמורים באתר, במהדורות שהן נחלת הכלל או ברישיון פתוח, כפי שפורסמו ב-Sefaria ובלי שינוי בנוסח.{" "}
            {editions.length > 0 && <>המהדורות שדורשות ייחוס: {editions.map((e, i) => <span key={e.version}>{i > 0 && ", "}<bdi>{e.version}</bdi> (<bdi>{e.license}</bdi>)</span>)}.</>}
          </li>
          <li>
            האתר חינמי ולא־מסחרי. נוסח הגמרא (<bdi>William Davidson Edition - Vocalized Aramaic</bdi>, ניקוד ופיסוק: הרב עדין אבן־ישראל שטיינזלץ, הוצאת קורן) מוצג לצרכים לימודיים לא־מסחריים בלבד, מתוך{" "}
            <a href="https://www.sefaria.org/texts/Talmud" className="underline" target="_blank" rel="noreferrer">Sefaria</a>, ברישיון{" "}
            <a href="https://creativecommons.org/licenses/by-nc/4.0/deed.he" className="underline" target="_blank" rel="noreferrer">CC BY-NC</a>. הנוסח לא שונה.
          </li>
          <li>המשנה: מהדורת ראם, וילנא 1913 (נחלת הכלל), מתוך Sefaria.</li>
          <li>אל מלא רחמים ומי שברך לחולה: סידור נוסח ספרד, מהדורת תורת אמת (Torat Emet 357), מתוך Sefaria, ברישיון CC BY-NC.</li>
          <li>המהדורות הדיגיטליות שעליהן Sefaria נשענת — לכל טקסט מצוינת המהדורה שלו ב-Sefaria.</li>
        </ul>
      </InfoSection>
      <InfoSection title="גופנים">
        <p>Frank Ruhl Libre, IBM Plex Sans Hebrew, Noto Rashi Hebrew, שלמה סת״ם (שלמה אורבך), גברת לוין (AlefAlefAlef) ו-Fredoka, ברישיון OFL. הגופנים מוגשים מהאתר עצמו.</p>
      </InfoSection>
      <InfoSection title="תורמי מחלוקות">
        {credits.length ? (
          <ul className="flex flex-wrap gap-2">
            {credits.map((c) => (
              <li key={c} className="rounded-lg border border-line px-3 py-0.5">
                <Icon name="people" /> {c}
              </li>
            ))}
          </ul>
        ) : (
          <p>עדיין אין מחלוקות מהקהילה. אולי אתם תהיו הראשונים?</p>
        )}
      </InfoSection>
      {fixers.length > 0 && <InfoSection title="הציעו ותיקנו"><p>{fixers.join(", ")}</p></InfoSection>}
      <InfoSection title="כלים">
        <p>Next.js, React, Tailwind CSS, Prisma, ו-Playwright ו-axe לבדיקות.</p>
      </InfoSection>
    </InfoPage>
  );
}
