"use client";

import { createLocalStore } from "./local-store";

export interface Shelf { id: string; name: string; books: string[] }
/** מדפים אישיים עם שם וסדר משלהם */
export const shelvesStore = createLocalStore<Shelf[]>("sefer:shelves", [], (r) => (Array.isArray(r) ? (r as Shelf[]).filter((s) => typeof s?.id === "string" && typeof s?.name === "string" && Array.isArray(s?.books)).slice(0, 30) : []));
export const newShelf = (name: string, books: string[] = []) => shelvesStore.set((l) => [...l, { id: `s${Date.now().toString(36)}`, name: name.trim().slice(0, 40) || "המדף שלי", books }]);
export const editShelf = (id: string, f: (s: Shelf) => Shelf) => shelvesStore.set((l) => l.map((s) => (s.id === id ? f(s) : s)));
export const dropShelf = (id: string) => shelvesStore.set((l) => l.filter((s) => s.id !== id));
