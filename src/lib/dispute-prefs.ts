"use client";

import { createLocalStore } from "./local-store";

/** כרטיסי מחלוקת בעיצוב קלף (גם בלילה) — מוחל דרך מחלקה על <html> */
export const disputeParchmentStore = createLocalStore<boolean>("sefer:dispute-parchment", false);
