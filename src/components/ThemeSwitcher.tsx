"use client";

import Icon from "@/components/ui/Icon";
import { useEffect, useRef, useState } from "react";

export type Theme = "day" | "sepia" | "night";

export const THEMES: { id: Theme; label: string; short: string; icon: string }[] = [
  { id: "day", label: "מצב אור", short: "אור", icon: "☀️" },
  { id: "sepia", label: "מצב קלף", short: "קלף", icon: "📜" },
  { id: "night", label: "מצב לילה", short: "לילה", icon: "🌙" },
];

export const THEME_STORAGE_KEY = "sefer:theme";

/** סקריפט שרץ לפני ציור הדף כדי למנוע הבהוב של ערכת נושא שגויה */
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t!=="day"&&t!=="sepia"&&t!=="night"){t="night"}document.documentElement.setAttribute("data-theme",t);var r=JSON.parse(localStorage.getItem("sefer:reader")||"{}");if(r&&r.dataSaver)document.documentElement.classList.add("data-saver")}catch(e){}})();`;

const THEME_EVENT = "sefer:theme-change";

/** צבע שורת המערכת בטלפון לפי הרקע של הערכה */
export function syncThemeColor(): void {
  const bg = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim();
  if (bg) document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", bg));
}

/** החלפת ערכת נושא: המראה החדש יורד על המסך כמו שקיעה (או מעבר צבעים, בדפדפן ישן); שומר ומודיע לבורר */
export function applyTheme(t: Theme): void {
  const html = document.documentElement;
  const set = () => {
    html.setAttribute("data-theme", t);
    syncThemeColor();
  };
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || html.classList.contains("reduce-motion");
  if (!calm && document.startViewTransition && html.getAttribute("data-theme") !== t) {
    html.classList.add("theme-sunset");
    const vt = document.startViewTransition(set);
    vt.ready.catch(() => {});
    vt.finished.catch(() => {}).finally(() => html.classList.remove("theme-sunset"));
  } else {
    if (!calm) {
      html.classList.add("theme-anim");
      setTimeout(() => html.classList.remove("theme-anim"), 450);
    }
    set();
  }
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
    syncThemeColor();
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
    <div role="radiogroup" aria-label="מצב תצוגה" className="flex items-center rounded-lg bg-surface-2 p-0.5">
      {THEMES.map((t) => (
        <button
          key={t.id}
          role="radio"
          aria-checked={theme === t.id}
          onClick={() => choose(t.id)}
          onPointerEnter={(e) => e.pointerType === "mouse" && startPreview(t.id)}
          onPointerLeave={endPreview}
          title={t.label}
          aria-label={t.label}
          className={`press flex h-9 min-w-9 items-center justify-center gap-1.5 rounded-md px-2 text-base ${theme === t.id ? "bg-bg text-accent shadow-[0_0_0_1px_var(--line)]" : "text-muted hover:text-ink"}`}
        >
          <Icon name={t.icon} />
          {theme === t.id && <span className="hidden text-xs font-semibold min-[1180px]:inline">{t.short}</span>}
        </button>
      ))}
    </div>
  );
}
