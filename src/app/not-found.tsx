import PageScene from "@/components/ui/PageScene";
import Wayfinder from "@/components/ui/Wayfinder";
import Link from "next/link";
import RefJumpBar from "@/components/RefJumpBar";
import { itemOfDay } from "@/lib/extras";

// ציטוטים מפרקי אבות (נוסח מקובל) — מתחלפים כל יום
const QUOTES: [string, string][] = [
  ["לא עליך המלאכה לגמור, ולא אתה בן חורין להבטל ממנה", "אבות ב, טז"],
  ["הפוך בה והפוך בה, דכולא בה", "אבות ה, כב"],
  ["עשה לך רב, וקנה לך חבר", "אבות א, ו"],
  ["איזהו חכם? הלומד מכל אדם", "אבות ד, א"],
  ["אם אין אני לי, מי לי? וכשאני לעצמי, מה אני? ואם לא עכשיו, אימתי?", "אבות א, יד"],
  ["עשה תורתך קבע", "אבות א, טו"],
];

export const dynamic = "force-dynamic";

export const metadata = { title: "הדף לא נמצא" };

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
      <PageScene name="two-ways" y="60%" />
      <p className=" font-serif text-8xl font-bold text-accent" aria-hidden>
        ת״ד
      </p>
      <h1 className="orn-h mt-4 font-serif text-4xl font-bold">הדף הזה לא נמצא</h1>
      <p className="mt-2 text-muted">״לא בשמים היא״ — אבל גם לא בכתובת הזו. אולי תמצאו את מה שחיפשתם כאן:</p>
      <div className="mt-6 w-full text-start">
        <RefJumpBar compact autoFocus />
      </div>
      <div className="mt-10 w-full"><p className="mb-6 text-start text-lg text-muted">או שלוש שאלות, ונמצא יחד לאן:</p><Wayfinder /></div>
      <nav aria-label="קישורים מהירים" className="mt-6 flex flex-wrap justify-center gap-2 text-sm">
        {[
          ["/", "לספרייה"],
          ["/disputes", "מפת המחלוקות"],
          ["/commentators", "המפרשים"],
          ["/me", "הלימוד שלי"],
          ["/library", "כל הספרים"],
          ["/help", "עזרה"],
        ].map(([href, label]) => (
          <Link key={href} href={href} className="press rounded-lg border border-line px-4 py-1.5 hover:border-accent">
            {label}
          </Link>
        ))}
      </nav>
      {(() => {
        const [q, src] = itemOfDay(QUOTES)!;
        return (
          <blockquote className="sefer-frame mt-8 rounded-sm px-6 py-4">
            <p className="font-serif text-xl">״{q}״</p>
            <footer className="mt-1 text-sm text-muted">— {src}</footer>
          </blockquote>
        );
      })()}
      <p className="mt-6 text-xs text-muted">(ת״ד — 404 בגימטריה)</p>
    </main>
  );
}
