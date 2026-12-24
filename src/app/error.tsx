"use client";

import Icon from "@/components/ui/Icon";
import Link from "next/link";
import { useEffect, useState } from "react";

/** שגיאה לא צפויה בדף — הודעה ידידותית עם "נסו שוב" (שאר האתר ממשיך לעבוד) */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  // ניסיון חוזר אוטומטי אחד (אחרי 5 שניות) — רוב התקלות הן ניתוק רגעי מ-Sefaria
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const key = `sefer:auto-retry:${location.pathname}`;
    if (sessionStorage.getItem(key) || !navigator.onLine) return;
    sessionStorage.setItem(key, "1");
    setLeft(5);
    const id = setInterval(() => setLeft((n) => (n === null ? null : n - 1)), 1000);
    const t = setTimeout(() => (clearInterval(id), setLeft(null), reset()), 5000);
    // אחרי דקה מותר שוב ניסיון אוטומטי בדף הזה
    setTimeout(() => sessionStorage.removeItem(key), 60_000);
    return () => (clearInterval(id), clearTimeout(t));
  }, [reset]);
  return (
    <main className="animate-pop mx-auto max-w-xl px-4 py-20 text-center">
      <p className="text-6xl" aria-hidden>
        <Icon name="scroll" />
      </p>
      <h1 className="orn-h text-center mt-4 font-serif text-3xl font-bold">משהו השתבש בדף הזה</h1>
      <p className="mt-3 text-muted">ייתכן שהחיבור ל-Sefaria נקטע לרגע. אפשר לנסות שוב — או לחזור לספרייה.</p>
      {left !== null && (
        <p role="status" className="mt-3 text-sm text-accent" data-auto-retry>
          מנסים שוב אוטומטית בעוד {Math.max(0, left)} שניות…
        </p>
      )}
      {error.digest && <p className="mt-2 text-xs text-muted">קוד שגיאה: {error.digest}</p>}
      <div className="mt-6 flex justify-center gap-3">
        <button onClick={reset} className="seal press rounded-lg px-5 py-2 font-bold">
          נסו שוב
        </button>
        <Link href="/" className="press rounded-lg border border-line px-5 py-2 font-semibold hover:border-gold">
          לספרייה
        </Link>
      </div>
    </main>
  );
}
