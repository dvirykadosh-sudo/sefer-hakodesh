import { useEffect, useRef } from "react";

/** כותרת הלימוד מתקפלת כשגוללים למטה וחוזרת בגלילה למעלה, כדי להשאיר מקום לטקסט */
export function useQuietHeader() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current?.closest<HTMLElement>("[data-study-scroll]");
    if (!el) return;
    let last = el.scrollTop, acc = 0;
    const on = () => {
      const h = ref.current, y = el.scrollTop, d = y - last;
      last = y;
      if (!h) return;
      acc = Math.sign(d) === Math.sign(acc) ? acc + d : d;
      // כשתפריט פתוח או כשהמקלדת בתוך הכותרת היא נשארת
      const busy = h.contains(document.activeElement) || !!h.querySelector("details[open]");
      if (y < 160 || acc < -40 || busy) h.removeAttribute("data-away");
      else if (acc > 60) h.setAttribute("data-away", "");
    };
    el.addEventListener("scroll", on, { passive: true });
    return () => el.removeEventListener("scroll", on);
  });
  return ref;
}
