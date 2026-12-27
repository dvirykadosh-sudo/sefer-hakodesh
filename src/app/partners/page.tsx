import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import InfoPage, { InfoSection } from "@/components/ui/InfoPage";
import { siteUrl } from "@/lib/site";
import { CITIES } from "@/lib/zmanim";

const description = "מציגים פרשה, מצווה או סיפור מהאתר בתוך האתר של הקהילה או בית הספר, בלי עלות.";
export const metadata: Metadata = { title: "לאתרים ולמוסדות", description, openGraph: { title: "לאתרים ולמוסדות", description, images: [ogPage("/partners")] } };
const SHOW: [string, string][] = [["parasha", "פרשת השבוע"], ["mitzva", "מצווה ליום"], ["story", "סיפור והלכה"], ["verse", "פסוק ליום"], ["zmanim", "זמני היום בירושלים"]];

export default function PartnersPage() {
  return (
    <InfoPage title="לאתרים ולמוסדות" icon="📜" lead={description}>
      {SHOW.map(([k, t]) => (
        <InfoSection key={k} title={t}>
          <iframe src={`/embed/day?show=${k}`} title={`דוגמה: ${t}`} loading="lazy" className="h-72 w-full rounded-xl border border-line" />
          <p>להעתקה לתוך דף באתר שלכם:</p>
          <pre dir="ltr" tabIndex={0} className="overflow-x-auto rounded-lg border border-line bg-surface p-4 text-start text-sm"><code>{`<iframe src="${siteUrl()}/embed/day?show=${k}" title="${t}" width="100%" height="280"></iframe>`}</code></pre>
        </InfoSection>
      ))}
      <InfoSection title="מה חשוב לדעת"><ul className="list-disc space-y-2 ps-5"><li>לזמנים בעיר אחרת מוסיפים <code dir="ltr">&amp;city=haifa</code>. הערים: {CITIES.map((c) => <span key={c.id}>{c.he} (<code dir="ltr">{c.id}</code>) </span>)}</li><li>לרקע בהיר מוסיפים לכתובת <code dir="ltr">&amp;theme=light</code>.</li><li>התוכן מתחלף לבד. אין בו סקריפטים ואין מעקב.</li><li>השאירו את הקישור לספר הקודש, כדי שהקוראים יגיעו למקור.</li><li>יש גם <Link href="/week/feed.xml" prefetch={false} className="underline">פיד של פרשת השבוע</Link>.</li></ul></InfoSection>
    </InfoPage>
  );
}
