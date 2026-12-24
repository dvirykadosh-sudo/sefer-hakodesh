"use client";

// תזכורת לימוד יומית.
// מגבלה כנה: בלי שרת Push, הדפדפן יכול להציג התראה רק כשהאתר (או האפליקציה המותקנת) פתוח.
// לכן מציעים גם קובץ יומן (.ics) עם אירוע חוזר — שעובד בכל טלפון ומחשב גם כשהאתר סגור.

import { createLocalStore } from "./local-store";
import { dayKey } from "./stats";

export interface ReminderSettings {
  enabled: boolean;
  /** "HH:MM" */
  time: string;
  lastShown?: string;
  /** טקסט מותאם להתראה (ריק = ברירת המחדל) */
  text?: string;
  /** שעות נוספות באותו יום ("HH:MM"), עד 4 */
  extraTimes?: string[];
  /** אילו שעות כבר הוזכרו היום */
  shownSlots?: { day: string; times: string[] };
}

export const DEFAULT_REMINDER_TEXT = "עוד לא למדת היום — כמה דקות של תורה ממשיכות את הרצף 🔥";
export const reminderText = (s: ReminderSettings) => s.text?.trim() || DEFAULT_REMINDER_TEXT;

export const reminderStore = createLocalStore<ReminderSettings>("sefer:reminder", { enabled: false, time: "20:30" });

export function notificationsSupported(): boolean {
  return typeof window !== "undefined" && "Notification" in window;
}

export async function requestNotificationPermission(): Promise<NotificationPermission | "unsupported"> {
  if (!notificationsSupported()) return "unsupported";
  if (Notification.permission === "granted" || Notification.permission === "denied") return Notification.permission;
  return Notification.requestPermission();
}

const minutesOf = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
};

/** כל שעות התזכורת, ממוינות ובלי כפילויות */
export function reminderTimes(s: ReminderSettings): string[] {
  return [...new Set([s.time, ...(s.extraTimes ?? [])].filter((t) => /^\d{2}:\d{2}$/.test(t)))].sort((a, b) => minutesOf(a) - minutesOf(b));
}

/**
 * איזו תזכורת הגיע זמנה עכשיו (המאוחרת ביותר שעברה ועוד לא הוצגה היום), או null.
 * רק אם עוד לא למדו היום. כמה שעות שעברו יחד (האתר היה סגור) — תזכורת אחת בלבד.
 */
export function dueReminderSlot(s: ReminderSettings, learnedToday: boolean, now = new Date()): string | null {
  if (!s.enabled || learnedToday) return null;
  const day = dayKey(now);
  const shown = s.shownSlots?.day === day ? s.shownSlots.times : s.lastShown === day ? [s.time] : [];
  const nowM = now.getHours() * 60 + now.getMinutes();
  const passed = reminderTimes(s).filter((t) => minutesOf(t) <= nowM);
  const last = passed[passed.length - 1];
  return last && !shown.includes(last) ? last : null;
}

/** האם הגיע הזמן להזכיר (אחרי אחת השעות שנבחרו, פעם אחת לכל שעה, ורק אם עוד לא למדו היום) */
export function reminderDue(s: ReminderSettings, learnedToday: boolean, now = new Date()): boolean {
  return dueReminderSlot(s, learnedToday, now) !== null;
}

/** רישום שהתזכורת (וכל השעות שלפניה) הוצגה היום */
export function markReminderShown(s: ReminderSettings, now = new Date()): ReminderSettings {
  const day = dayKey(now);
  const nowM = now.getHours() * 60 + now.getMinutes();
  return { ...s, lastShown: day, shownSlots: { day, times: reminderTimes(s).filter((t) => minutesOf(t) <= nowM) } };
}

export async function showReminder(body: string, url: string): Promise<boolean> {
  reminderStore.set((s) => markReminderShown(s));
  if (!notificationsSupported() || Notification.permission !== "granted") return false;
  const opts: NotificationOptions = { body, icon: "/icon-192.png", badge: "/icon-192.png", tag: "sefer-daily", lang: "he", dir: "rtl" };
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg) {
      await reg.showNotification("📖 זמן ללמוד", { ...opts, data: { url } });
      return true;
    }
    const n = new Notification("📖 זמן ללמוד", opts);
    n.onclick = () => {
      window.focus();
      window.location.assign(url);
    };
    return true;
  } catch {
    return false;
  }
}

/** קובץ יומן עם אירוע יומי חוזר (RFC 5545) */
export function reminderIcs(time: string, siteUrl: string, text = "הגיע הזמן ללמוד!"): string {
  const [h, m] = time.split(":").map(Number);
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const start = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(h)}${pad(m)}00`;
  const end = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad((h + (m + 20 >= 60 ? 1 : 0)) % 24)}${pad((m + 20) % 60)}00`;
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Sefer HaKodesh//Daily Study//HE",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:daily-study-${stamp}@sefer-hakodesh`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    "RRULE:FREQ=DAILY",
    "SUMMARY:📖 לימוד יומי — ספר הקודש",
    `DESCRIPTION:${text.replace(/[\r\n,;]/g, " ")} ${siteUrl}/me`,
    `URL:${siteUrl}/me`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "DESCRIPTION:לימוד יומי",
    "TRIGGER:PT0M",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
