"use client";

import { useEffect, useState } from "react";

/** כפתור "חזרה לראש הדף" — מופיע אחרי גלילה של כמה מסכים */
export default function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(window.scrollY > window.innerHeight * 1.5);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  if (!show) return null;
  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}
      aria-label="חזרה לראש הדף"
      title="חזרה לראש הדף"
      className="no-print seal press animate-pop fixed bottom-24 end-4 z-40 flex h-11 w-11 items-center justify-center rounded-full text-lg font-black lg:bottom-6"
    >
      ↑
    </button>
  );
}
