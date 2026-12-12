"use client";

// העדפות ספרייה אישיות (בדפדפן): ספרים מועדפים ורשימת "לקרוא אחר כך".

import { createLocalStore } from "./local-store";

const strings = (raw: unknown) => (Array.isArray(raw) ? raw.filter((x): x is string => typeof x === "string").slice(0, 200) : []);

/** כותרות Sefaria של ספרים מועדפים */
export const favoriteBooksStore = createLocalStore<string[]>("sefer:fav-books", [], strings);

export function toggleFavoriteBook(en: string): boolean {
  let added = false;
  favoriteBooksStore.set((f) => {
    added = !f.includes(en);
    return added ? [en, ...f] : f.filter((x) => x !== en);
  });
  return added;
}

export interface ReadLater {
  urlRef: string;
  heRef: string;
  at: number;
}

export const readLaterStore = createLocalStore<ReadLater[]>("sefer:read-later", [], (raw) =>
  Array.isArray(raw) ? (raw as ReadLater[]).filter((x) => typeof x?.urlRef === "string" && typeof x?.heRef === "string").slice(0, 200) : [],
);

export function toggleReadLater(item: Omit<ReadLater, "at">): boolean {
  let added = false;
  readLaterStore.set((l) => {
    added = !l.some((x) => x.urlRef === item.urlRef);
    return added ? [{ ...item, at: Date.now() }, ...l] : l.filter((x) => x.urlRef !== item.urlRef);
  });
  return added;
}
