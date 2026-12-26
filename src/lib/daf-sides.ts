/** סדר ההעדפה של המפרשים שסביב הטקסט: הפנימי, החיצוני, ואחריהם מי שמתחת. השמות כמו ב-Sefaria */
const PREF = ["Rashi", "Kessef Mishneh", "Tosafot", "Bartenura", "Tosafot Yom Tov", "Maggid Mishneh", "Penei Moshe", "Korban HaEdah", "Magen Avraham", "Siftei Kohen", "Beit Shmuel", "Turei Zahav", "Onkelos", "Ramban", "Ibn Ezra", "Radak", "Metzudat David", "Sforno", "Metzudat Zion", "Hasagot HaRa'avad", "Lechem Mishneh", "Be'er HaGolah", "Ba'er Hetev", "Mishnah Berurah", "Beur HaGra", "Rabbeinu Chananel", "Mareh HaPanim"];

/** עד ארבעה מפרשים לדף: [פנימי, חיצוני, שלישי, רביעי], מתוך מה שיש */
export function sidesOf(names: string[], pick?: { inner?: string; outer?: string; third?: string }): (string | null)[] {
  const has = (n?: string) => (n && names.includes(n) ? n : null);
  // ברטנורא עומד ליד המשנה. על התורה יש חיבור אחר באותו שם, והוא אחרי המפרשים המרכזיים
  const pref = names.includes("Tosafot Yom Tov") ? PREF : [...PREF.filter((n) => n !== "Bartenura"), "Bartenura"];
  const order = [...pref.filter((n) => names.includes(n)), ...names.filter((n) => !PREF.includes(n))];
  const out: (string | null)[] = [has(pick?.inner), null, null, null];
  const free = () => order.find((n) => !out.includes(n)) ?? null;
  const reserved = has(pick?.outer);
  out[0] ??= order.find((n) => n !== reserved) ?? null;
  out[1] = reserved && reserved !== out[0] ? reserved : free();
  const third = has(pick?.third);
  out[2] = third && !out.includes(third) ? third : free();
  out[3] = free();
  return out;
}
