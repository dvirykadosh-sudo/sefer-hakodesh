"use client";

import { syncThemeColor } from "@/components/ThemeSwitcher";
import { recordError } from "@/lib/error-log";
import SwitchScan from "./SwitchScan";
import BreakNudge from "./BreakNudge";
import { useEffect, useState } from "react";
import { settingsStore } from "@/lib/reader";
import { applyTheme } from "@/components/ThemeSwitcher";
import { dayPart, seasonOf, isShabbatNow } from "@/lib/reading-tools";
import { hebrewDateParts } from "@/lib/lashon";
import { disputeParchmentStore } from "@/lib/dispute-prefs";

/** צליל קליק עדין (Web Audio, בלי קבצים) */
let audioCtx: AudioContext | null = null;
function tick() {
  try {
    audioCtx ??= new AudioContext();
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = "sine";
    o.frequency.value = 880;
    g.gain.setValueAtTime(0.0001, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.05, audioCtx.currentTime + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.07);
    o.connect(g).connect(audioCtx.destination);
    o.start();
    o.stop(audioCtx.currentTime + 0.08);
  } catch {
    /* אין תמיכה בשמע */
  }
}

/** סרגל קריאה: פס שקוף שעוקב אחרי העכבר/האצבע ומחשיך את השאר מעט */
function ReadingRuler() {
  const [y, setY] = useState<number | null>(null);
  useEffect(() => {
    const move = (e: PointerEvent) => setY(e.clientY);
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);
  if (y === null) return null;
  const h = 64;
  return (
    <div aria-hidden data-reading-ruler className="pointer-events-none fixed inset-0 z-[60] print:hidden">
      <div className="absolute inset-x-0 top-0 bg-black/25" style={{ height: Math.max(0, y - h / 2) }} />
      <div className="absolute inset-x-0 border-y-2 border-[var(--gold)]/60" style={{ top: y - h / 2, height: h }} />
      <div className="absolute inset-x-0 bottom-0 bg-black/25" style={{ top: y + h / 2 }} />
    </div>
  );
}

/** העדפות שחלות על כל האתר: אנימציות, גודל ממשק, צבע עיטורים, גוון חם, ריווח אותיות, לילה אוטומטי, סרגל קריאה */
export default function GlobalPrefs() {
  const s = settingsStore.use();
  // יומן שגיאות מקומי (ראו /settings)
  useEffect(() => {
    const onErr = (e: ErrorEvent) => recordError(e.message || String(e.error ?? ""), location.pathname);
    const onRej = (e: PromiseRejectionEvent) => recordError(e.reason instanceof Error ? e.reason.message : String(e.reason ?? ""), location.pathname);
    window.addEventListener("error", onErr);
    window.addEventListener("unhandledrejection", onRej);
    return () => {
      window.removeEventListener("error", onErr);
      window.removeEventListener("unhandledrejection", onRej);
    };
  }, []);
  useEffect(() => {
    const html = document.documentElement;
    html.classList.toggle("reduce-motion", !s.motion || !!s.eink);
    html.classList.toggle("oled-black", !!s.oled);
    html.classList.toggle("eink", !!s.eink);
    syncThemeColor();
    html.classList.toggle("warm-eyes", s.warm);
    const shabbat = !!s.shabbatTheme && isShabbatNow(new Date());
    html.setAttribute("data-gilt", shabbat ? "tekhelet" : (s.gilt ?? "gold"));
    html.setAttribute("data-accent", s.accent ?? "blue");
    const hp = hebrewDateParts(new Date());
    html.toggleAttribute("data-day", false);
    if (hp && ((hp.monthEn === "Av" && hp.day === 9 && new Date().getDay() !== 6) || (hp.monthEn === "Av" && hp.day === 10 && new Date().getDay() === 0))) html.setAttribute("data-day", "av9");
    html.classList.toggle("hc-theme", !!s.hcTheme);
    html.classList.toggle("aaa-contrast", !!s.aaa);
    html.classList.toggle("hc-text", !!s.hcText);
    html.classList.toggle("hc-side", !!s.hcSide);
    html.classList.toggle("hc-menu", !!s.hcMenu);
    html.classList.toggle("pocket-mode", !!s.pocket);
    html.style.fontSize = s.uiScale && s.uiScale !== 1 ? `${Math.round(s.uiScale * 100)}%` : "";
    html.style.setProperty("--reader-ls", `${s.letterSpacing ?? 0}em`);
    html.setAttribute("data-ui-font", s.uiFont ?? "heebo");
    html.classList.toggle("colorblind", !!s.colorblind);
    html.classList.toggle("big-targets", !!s.bigTargets);
    html.classList.toggle("minimal", !!s.minimal);
    html.classList.toggle("fab-right", s.floatSide === "right" || !!s.lefty);
    html.classList.toggle("lefty", !!s.lefty);
    html.classList.toggle("data-saver", !!s.dataSaver);
    html.classList.toggle("short-home", !!s.shortHome);
    html.classList.toggle("parchment-tex", !!s.parchment);
  }, [s.motion, s.warm, s.gilt, s.accent, s.uiScale, s.letterSpacing, s.uiFont, s.colorblind, s.bigTargets, s.floatSide, s.lefty, s.dataSaver, s.shortHome, s.minimal, s.parchment, s.shabbatTheme, s.hcTheme, s.hcText, s.hcSide, s.hcMenu, s.aaa, s.pocket, s.oled, s.eink]);
  const parchmentCards = disputeParchmentStore.use();
  useEffect(() => {
    document.documentElement.classList.toggle("dispute-parchment", parchmentCards);
  }, [parchmentCards]);

  // צליל עדין בלחיצה על כפתורים וקישורים
  useEffect(() => {
    if (!s.clickSound) return;
    const on = (e: PointerEvent) => (e.target as HTMLElement | null)?.closest("button, a, [role=tab], [role=radio]") && tick();
    window.addEventListener("pointerdown", on, true);
    return () => window.removeEventListener("pointerdown", on, true);
  }, [s.clickSound]);

  // רקע לפי שעה ועונה בלוח העברי (מתעדכן כל 10 דקות)
  useEffect(() => {
    const html = document.documentElement;
    const apply = () => {
      const now = new Date();
      if (s.hourTint) html.setAttribute("data-daypart", dayPart(now.getHours()));
      else html.removeAttribute("data-daypart");
      const hp = s.seasonal ? hebrewDateParts(now) : null;
      const season = hp ? seasonOf(hp.monthEn, hp.day) : null;
      if (season) html.setAttribute("data-season", season);
      else html.removeAttribute("data-season");
    };
    apply();
    const id = window.setInterval(apply, 10 * 60_000);
    return () => window.clearInterval(id);
  }, [s.hourTint, s.seasonal]);

  // לילה אוטומטי — בודקים עכשיו ואחת לחמש דקות
  useEffect(() => {
    if (!s.autoNight) return;
    const tick = () => {
      const h = new Date().getHours();
      const want = h >= 19 || h < 6 ? "night" : "day";
      if (document.documentElement.getAttribute("data-theme") !== want) applyTheme(want);
    };
    tick();
    const id = window.setInterval(tick, 5 * 60_000);
    return () => window.clearInterval(id);
  }, [s.autoNight]);

  return (
    <>
      {s.ruler && <ReadingRuler />}
      {!!s.breakMin && <BreakNudge minutes={s.breakMin} />}
      {!!s.switchScan && <SwitchScan seconds={s.switchScan} />}
    </>
  );
}
