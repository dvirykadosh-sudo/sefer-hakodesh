import type { Metadata } from "next";
import InfoPage, { InfoSection } from "@/components/ui/InfoPage";
import { getAllDisputes } from "@/lib/disputes-server";

export const revalidate = 3600;

export const metadata: Metadata = { title: "תודות", description: "תודה למקורות, לכלים ולתורמים שבזכותם האתר קיים." };

export default async function CreditsPage() {
  const disputes = await getAllDisputes();
  const credits = [...new Set(disputes.filter((d) => d.origin === "COMMUNITY" && d.credit).map((d) => d.credit!))];
  return (
    <InfoPage title="תודות" icon="🙏" lead="״איזהו חכם? הלומד מכל אדם״ — האתר עומד על כתפי אחרים.">
      <InfoSection title="מקורות">
        <ul className="list-disc space-y-1 ps-6">
          <li>
            <a href="https://www.sefaria.org" className="underline" target="_blank" rel="noreferrer">
              Sefaria
            </a>{" "}
            — הטקסטים, המפרשים, המילונים (ג׳סטרו, קליין, BDB), הנושאים ולוח הלימוד היומי, ברישיונות פתוחים.
          </li>
          <li>המהדורות הדיגיטליות שעליהן Sefaria נשענת — לכל טקסט מצוינת המהדורה שלו ב-Sefaria.</li>
        </ul>
      </InfoSection>
      <InfoSection title="גופנים">
        <p>Frank Ruhl Libre, Heebo ו-Noto Rashi Hebrew — מ-Google Fonts, ברישיון OFL.</p>
      </InfoSection>
      <InfoSection title="תורמי מחלוקות">
        {credits.length ? (
          <ul className="flex flex-wrap gap-2">
            {credits.map((c) => (
              <li key={c} className="rounded-full border-2 border-line px-3 py-0.5">
                🤝 {c}
              </li>
            ))}
          </ul>
        ) : (
          <p>עדיין אין מחלוקות מהקהילה. אולי אתם תהיו הראשונים?</p>
        )}
      </InfoSection>
      <InfoSection title="כלים">
        <p>Next.js, React, Tailwind CSS, Prisma, ו-Playwright ו-axe לבדיקות.</p>
      </InfoSection>
    </InfoPage>
  );
}
