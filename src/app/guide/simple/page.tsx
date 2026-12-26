import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import PrintButton from "@/components/school/PrintButton";
import TopHead from "@/components/ui/TopHead";
const description = "למי שלא רגיל למחשב: צעד אחר צעד, באותיות גדולות, בלי מילים באנגלית.";
export const metadata: Metadata = { title: "מדריך פשוט", description, openGraph: { title: "מדריך פשוט", description, images: [ogPage("/guide")] } };
const S: [string, string[], string, string][] = [
  ["להגדיל את האותיות", ["לוחצים על שלושת הקווים שבפינת המסך.", "בוחרים ״הגדרות״.", "ליד ״גודל הממשק כולו״ גוררים את הנקודה, עד שנוח לקרוא."], "/settings", "להגדרות"],
  ["להתפלל", ["לוחצים על ״סידור״ בראש הדף.", "בוחרים תפילה, למשל שחרית.", "מגלגלים את הדף למטה עם האצבע, או עם הגלגל שבעכבר.", "כדי להגדיל את הטקסט לוחצים על א+."], "/siddur", "לסידור"],
  ["לקרוא תהילים", ["לוחצים על הכפתור שכאן למטה.", "בוחרים מזמור, או את המזמורים של היום.", "סיימתם? לוחצים על החץ חזרה שבראש המסך."], "/tehillim", "לתהילים"],
  ["לשמוע במקום לקרוא", ["נכנסים לסיפור או לדף לימוד.", "לוחצים על ״האזנה״. המכשיר קורא בקול.", "כדי לעצור לוחצים על ״עצירה״.", "קול חלש? מגבירים בכפתור שבצד הטלפון."], "/stories", "לסיפורים"],
  ["ללמוד את הפרשה", ["לוחצים על הכפתור שכאן למטה.", "הפרשה של השבוע כבר פתוחה.", "לחיצה על פסוק מראה את הפירוש שלו."], "/week", "לפרשת השבוע"],
  ["למצוא משהו", ["לוחצים על זכוכית המגדלת בראש הדף.", "כותבים מילה אחת או שתיים, ולוחצים על ״חיפוש״.", "לוחצים על התוצאה שמתאימה."], "/search", "לחיפוש"],
  ["ללכת לאיבוד ולחזור", ["לוחצים על השם ״ספר הקודש״ בראש הדף. הוא תמיד מחזיר לדף הראשון.", "אי אפשר לקלקל כלום. האתר לא נמחק ולא גובה כסף."], "/", "לדף הראשון"],
];
export default function SimpleGuide() {
  return <main className="mx-auto max-w-3xl px-4 py-8"><TopHead t="מדריך פשוט" d={description} up={{ href: "/guide", label: "מדריך" }} />
    <p className="mt-6 text-2xl leading-relaxed">אפשר להדפיס את הדף ולשים אותו ליד המחשב.</p><div className="no-print mt-4"><PrintButton label="הדפסה" /></div>
    {S.map(([t, l, h, b], i) => <section key={t} className="mt-10 break-inside-avoid border-t-2 border-line pt-6"><h2 className="font-serif text-4xl font-bold"><span className="text-gold">{i + 1}. </span>{t}</h2><ol className="mt-4 space-y-4 text-2xl leading-relaxed">{l.map((x, k) => <li key={x} className="grid grid-cols-[2.5rem_1fr]"><b>{k + 1}</b><span>{x}</span></li>)}</ol><Link href={h} className="btn btn-1 no-print mt-5 text-xl">{b}</Link></section>)}
    <p className="mt-10 text-2xl leading-relaxed">כשלוחצים על כתובת חדשה, לפעמים צריך להמתין כמה שניות. זה בסדר.</p></main>;
}
