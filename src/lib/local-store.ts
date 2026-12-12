"use client";

// מאגר קטן ב-localStorage עם הרשמה לשינויים (useSyncExternalStore) — משותף להגדרות, הערות, דף מקורות ועוד.
// מסונכרן גם בין לשוניות (אירוע storage).

import { useSyncExternalStore } from "react";

type Listener = () => void;

export interface LocalStore<T> {
  get(): T;
  set(update: T | ((prev: T) => T)): void;
  subscribe(l: Listener): () => void;
  use(): T;
}

export function createLocalStore<T>(key: string, fallback: T, migrate?: (raw: unknown) => T): LocalStore<T> {
  const listeners = new Set<Listener>();
  let cache: { raw: string | null; value: T } | null = null;

  const read = (): T => {
    if (typeof window === "undefined") return fallback;
    let raw: string | null = null;
    try {
      raw = localStorage.getItem(key);
    } catch {
      return fallback;
    }
    if (cache && cache.raw === raw) return cache.value;
    let value = fallback;
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (migrate) value = migrate(parsed);
        else if (Array.isArray(fallback)) value = (Array.isArray(parsed) ? parsed : fallback) as T;
        // אובייקט: מפתחות חדשים בברירת המחדל מקבלים את ערכם; ערך פשוט (מחרוזת/מספר) נשמר כמו שהוא
        else if (fallback && typeof fallback === "object") value = (parsed && typeof parsed === "object" && !Array.isArray(parsed) ? { ...(fallback as object), ...parsed } : fallback) as T;
        else value = parsed as T;
      } catch {
        value = fallback;
      }
    }
    cache = { raw, value };
    return value;
  };

  const emit = () => listeners.forEach((l) => l());

  if (typeof window !== "undefined") {
    window.addEventListener("storage", (e) => {
      if (e.key === key) emit();
    });
  }

  const store: LocalStore<T> = {
    get: read,
    set(update) {
      const next = typeof update === "function" ? (update as (p: T) => T)(read()) : update;
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // מכסה מלאה / מצב פרטי — ממשיכים בזיכרון בלבד
        cache = { raw: "__memory__", value: next };
      }
      emit();
    },
    subscribe(l) {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    use() {
      // eslint-disable-next-line react-hooks/rules-of-hooks
      return useSyncExternalStore(store.subscribe, read, () => fallback);
    },
  };
  return store;
}

const noop = () => () => {};
/** ערך שקיים רק בדפדפן (למשל תמיכה בהקראה) — בלי אי-התאמה בהידרציה: בשרת ובהידרציה מחזיר את fallback */
const snapshots = new WeakMap<() => unknown, { json: string; value: unknown }>();
export function useClientValue<T>(get: () => T, fallback: T): T {
  // getSnapshot חייב להחזיר אותה הפניה כל עוד הערך לא השתנה — שומרים לפי JSON
  const stable = () => {
    const value = get();
    const json = JSON.stringify(value);
    const prev = snapshots.get(get);
    if (prev && prev.json === json) return prev.value as T;
    snapshots.set(get, { json, value });
    return value;
  };
  return useSyncExternalStore(noop, stable, () => fallback);
}
