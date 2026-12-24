"use client";

import { createLocalStore } from "./local-store";
import { CITIES } from "./zmanim";

/** העיר שנבחרה לזמנים: משותפת ללוח השבת, לסידור ולמצפן */
export const cityPref = createLocalStore<{ city: string; offset: number | null }>("sefer:shabbat-city", { city: "jerusalem", offset: null });
export const useCity = () => {
  const p = cityPref.use();
  return CITIES.find((c) => c.id === p.city) ?? CITIES[0];
};
export const isIsrael = (tz: string) => tz === "Asia/Jerusalem";
