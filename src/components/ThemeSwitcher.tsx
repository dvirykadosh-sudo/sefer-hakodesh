"use client";

import { useEffect, useRef, useState } from "react";

export type Theme = "day" | "sepia" | "night";

const THEMES: { id: Theme; label: string; icon: string }[] = [
  { id: "day", label: "יום", icon: "☀️" },
  { id: "sepia", label: "קלף", icon: "📜" },
  { id: "night", label: "לילה", icon: "🌙" },
];

export const THEME_STORAGE_KEY = "sefer:theme";

/** סקריפט שרץ לפני ציור הדף כדי למנוע הבהוב של ערכת נושא שגויה */
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t!=="day"&&t!=="sepia"&&t!=="night"){t="night"}document.documentElement.setAttribute("data-theme",t)}catch(e){}})();`;

const THEME_EVENT = "sefer:theme-change";

/** החלפת ערכת נושא עם מעבר צבעים חלק; שומר ומודיע לבורר */
export function applyTheme(t: Theme): void {
  const html = document.documentElement;
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    html.classList.add("theme-anim");
    setTimeout(() => html.classList.remove("theme-anim"), 450);
  }
  html.setAttribute("data-theme", t);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, t);
  } catch {
    /* מצב גלישה פרטית – מתעלמים */
  }
  window.dispatchEvent(new CustomEvent<Theme>(THEME_EVENT, { detail: t }));
}

/** הערכה הבאה במחזור (לקיצור המקלדת t) */
export function cycleTheme(): Theme {
  const cur = document.documentElement.getAttribute("data-theme") as Theme;
  const i = THEMES.findIndex((x) => x.id === cur);
  const next = THEMES[(i + 1) % THEMES.length];
  applyTheme(next.id);
  return next.id;
}
export const themeLabel = (t: Theme) => THEMES.find((x) => x.id === t)?.label ?? t;

export default function ThemeSwitcher() {
  const [theme, setTheme] = useState<Theme>("night");

  useEffect(() => {
    const current = document.documentElement.getAttribute("data-theme");
    if (current === "day" || current === "sepia" || current === "night") setTheme(current);
    const on = (e: Event) => setTheme((e as CustomEvent<Theme>).detail);
    window.addEventListener(THEME_EVENT, on);
    return () => window.removeEventListener(THEME_EVENT, on);
  }, []);

  // תצוגה מקדימה בריחוף עכבר (אחרי רגע קצר): הערכה מוחלת זמנית ונשמרת רק בלחיצה
  const preview = useRef<{ timer?: ReturnType<typeof setTimeout>; active: boolean }>({ active: false });
  const startPreview = (t: Theme) => {
    clearTimeout(preview.current.timer);
    if (t === theme) return;
    preview.current.timer = setTimeout(() => {
      preview.current.active = true;
      document.documentElement.setAttribute("data-theme", t);
      document.documentElement.setAttribute("data-theme-preview", "");
    }, 450);
  };
  const endPreview = () => {
    clearTimeout(preview.current.timer);
    if (!preview.current.active) return;
    preview.current.active = false;
    document.documentElement.removeAttribute("data-theme-preview");
    document.documentElement.setAttribute("data-theme", theme);
  };
  useEffect(() => () => clearTimeout(preview.current.timer), []);

  function choose(t: Theme) {
    clearTimeout(preview.current.timer);
    preview.current.active = false;
    document.documentElement.removeAttribute("data-theme-preview");
    applyTheme(t);
  }

  return (
    <div role="radiogroup" aria-label="ערכת נושא לקריאה" className="relative flex items-center rounded-full border border-line bg-surface p-1 shadow-sm">
      <span
        aria-hidden
        className="absolute top-1 bottom-1 w-[calc((100%-0.5rem)/3)] rounded-full bg-accent-soft transition-all duration-300 ease-[cubic-bezier(.2,.9,.3,1.3)]"
        style={{ insetInlineStart: `calc(0.25rem + ${THEMES.findIndex((t) => t.id === theme)} * (100% - 0.5rem) / 3)` }}
      />
      {THEMES.map((t) => (
        <button
          key={t.id}
          role="radio"
          aria-checked={theme === t.id}
          onClick={() => choose(t.id)}
          onPointerEnter={(e) => e.pointerType === "mouse" && startPreview(t.id)}
          onPointerLeave={endPreview}
          title={t.label}
          className={`press relative z-10 flex w-[2.6rem] items-center justify-center gap-1 sm:w-[4.2rem] rounded-full py-1 text-xs transition ${
            theme === t.id ? "font-semibold text-accent" : "text-muted hover:text-ink"
          }`}
        >
          <span className={`inline-block transition-transform duration-500 ${theme === t.id ? "rotate-[360deg] scale-110" : ""}`}>{t.icon}</span>
          <span className="hidden sm:inline">{t.label}</span>
        </button>
      ))}
    </div>
  );
}
