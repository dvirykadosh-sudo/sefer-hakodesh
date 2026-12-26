import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import InfoPage, { InfoSection } from "@/components/ui/InfoPage";

export const metadata: Metadata = { openGraph: { images: [ogPage("/guide")] }, title: "מדריך מאויר", description: "איך משתמשים באתר, צעד אחר צעד, עם תמונות." };

const STEPS: { id: string; title: string; text: string; alt: string; href: string; link: string; more: string[] }[] = [
  { id: "study", title: "מסך הלימוד", text: "הטקסט באמצע, הספרים בצד אחד והמפרשים בצד השני. לוחצים על פסוק, והמפרשים שלו נפתחים.", alt: "מסך הלימוד: בראשית פרק א׳ ולצידו המפרשים", href: "/study/Genesis.1", link: "פתיחת בראשית א׳", more: ["לחיצה כפולה על מילה פותחת מילון, עם מה שהמפרשים אומרים עליה במקום הזה.", "בתפריט \"עוד\" יש מצב ספר עם דפדוף, מסך גדול לכיתה ופקודות קוליות.", "בהגדרות הקריאה (Aא) משנים גודל, ניקוד, כתב רש״י ורקע."] },
  { id: "ask", title: "שאל", text: "כותבים שאלה רגילה בעברית או באנגלית, ומקבלים מקורות: פסוקים, פירושים, מחלוקות, מילון וזמנים.", alt: "דף התשובות לשאלה מה אומר רש״י על בראשית א׳ א׳", href: "/ask", link: "לשאול שאלה", more: ["מה אומר רש״י על בראשית א א", "גימטריה של שלום", "זמני שבת בירושלים"] },
  { id: "disputes", title: "מפת המחלוקות", text: "כל מחלוקת מחולקת לשיטות: מי סובר מה, הציטוט שלו, ומה יוצא מזה למעשה.", alt: "כרטיס מחלוקת עם שתי שיטות", href: "/disputes", link: "למפת המחלוקות", more: ["כל ציטוט נבדק מול הטקסט ב-Sefaria.", "אפשר להשוות בין שני מפרשים, או לפתור חידון."] },
  { id: "siddur", title: "סידור", text: "סידור עדות המזרח שיודע איזה יום היום: התוספות של ראש חודש, צום או חג מופיעות במקום.", alt: "תפילת שחרית בסידור", href: "/siddur", link: "לסידור", more: ["אפשר לשמור את הסידור לשימוש בלי רשת.", "המצפן מראה את הכיוון לירושלים."] },
  { id: "sifrei", title: "ספרי הקודש", text: "ביאור על כל התנ״ך, מאמר אחר מאמר. קוראים ברצף, או כספר פתוח עם דפדוף.", alt: "ארון הספרים של התנ״ך", href: "/sifrei", link: "לספרים", more: ["מסמנים בצבע וכותבים הערות.", "מורידים כל ספר כקובץ PDF."] },
  { id: "sheet", title: "דף מקורות", text: "אוספים מקורות תוך כדי לימוד, מסדרים, מוסיפים הערות, ומדפיסים או שולחים קישור.", alt: "דף מקורות", href: "/sheet", link: "לדף המקורות", more: ["בכל קטע ובכל פירוש יש כפתור הוספה לדף.", "קישור קצר שולח רק את מראי המקום, והטקסט נטען אצל המקבל."] },
];

export default function GuidePage() {
  return (
    <InfoPage title="מדריך מאויר" icon="book" lead="שישה מסכים, ומה עושים בכל אחד.">
      {STEPS.map((s, i) => (
        <InfoSection key={s.id} title={`${i + 1}. ${s.title}`}>
          <p>{s.text}</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/guide/${s.id}.webp`} alt={s.alt} width={1280} height={800} loading={i ? "lazy" : "eager"} className="h-auto w-full rounded-lg border border-line" />
          <ul className="list-disc space-y-1 ps-6">{s.more.map((m) => <li key={m}>{m}</li>)}</ul>
          <p><Link href={s.href} className="font-semibold text-accent underline">{s.link}</Link></p>
        </InfoSection>
      ))}
      <InfoSection title="עוד עזרה">
        <p>קיצורי המקלדת והפירוט המלא נמצאים ב<Link href="/help" className="underline">דף העזרה</Link>.</p>
      </InfoSection>
      <p className="mt-8 text-lg"><a href="/guide/simple" className="text-accent underline underline-offset-4">מדריך פשוט באותיות גדולות, למי שלא רגיל למחשב</a></p>
    </InfoPage>
  );
}
