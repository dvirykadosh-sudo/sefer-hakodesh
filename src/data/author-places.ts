// מקומות הלידה והפטירה של המפרשים: שם בעברית ומיקום משוער (קו אורך, קו רוחב) למפה הסכמטית.
const PLACES: Record<string, { he: string; at: [number, number] }> = {
  troyes: { he: "טרואה, צרפת", at: [4.1, 48.3] }, ramerupt: { he: "רמרו, צרפת", at: [4.3, 48.5] },
  cordoba: { he: "קורדובה, ספרד", at: [-4.8, 37.9] }, fustat: { he: "פוסטאט, מצרים", at: [31.2, 30] }, cairo: { he: "קהיר, מצרים", at: [31.2, 30] },
  girona: { he: "גירונה, קטלוניה", at: [2.8, 42] }, gerona: { he: "גירונה, קטלוניה", at: [2.8, 42] }, akko: { he: "עכו", at: [35.1, 32.9] }, acre: { he: "עכו", at: [35.1, 32.9] },
  barcelona: { he: "ברצלונה, ספרד", at: [2.2, 41.4] }, seville: { he: "סביליה, ספרד", at: [-6, 37.4] }, toledo: { he: "טולדו, ספרד", at: [-4, 39.9] }, tudela: { he: "טודלה, ספרד", at: [-1.6, 42.1] }, calahorra: { he: "קלאורה, ספרד", at: [-2, 42.3] }, lucena: { he: "לוסנה, ספרד", at: [-4.5, 37.4] },
  narbonne: { he: "נרבונה, פרובנס", at: [3, 43.2] }, bertinoro: { he: "ברטינורו, איטליה", at: [12.1, 44.1] }, cesena: { he: "צ׳זנה, איטליה", at: [12.2, 44.1] }, bologna: { he: "בולוניה, איטליה", at: [11.3, 44.5] }, rome: { he: "רומא, איטליה", at: [12.5, 41.9] },
  safed: { he: "צפת", at: [35.5, 33] }, tzfat: { he: "צפת", at: [35.5, 33] }, jerusalem: { he: "ירושלים", at: [35.2, 31.8] },
  prague: { he: "פראג", at: [14.4, 50.1] }, poznan: { he: "פוזנן, פולין", at: [16.9, 52.4] }, krakow: { he: "קרקוב, פולין", at: [19.9, 50.1] }, cracow: { he: "קרקוב, פולין", at: [19.9, 50.1] }, wallerstein: { he: "ולרשטיין, בוואריה", at: [10.5, 48.9] },
  "jaworów": { he: "יבורוב, גליציה", at: [23.4, 49.9] }, volochysk: { he: "וולוצ׳יסק, אוקראינה", at: [26.2, 49.5] }, kremenchuk: { he: "קרמנצ׳וג, אוקראינה", at: [33.4, 49.1] }, brody: { he: "ברודי, אוקראינה", at: [25.1, 50.1] }, lithuania: { he: "ליטא", at: [24, 55] }, luntschitz: { he: "לונטשיץ, פולין", at: [19.2, 52.1] },
  meknes: { he: "מכנאס, מרוקו", at: [-5.6, 33.9] }, qayrwan: { he: "קירואן, תוניסיה", at: [10.1, 35.7] }, kairouan: { he: "קירואן, תוניסיה", at: [10.1, 35.7] }, "al qal'a of beni hammad": { he: "קלעת בני חמאד, אלג׳יריה", at: [4.8, 35.8] }, fez: { he: "פאס, מרוקו", at: [-5, 34] },
};
export function placeOf(en: string | null | undefined): { he: string; at: [number, number] } | null {
  const k = (en ?? "").split(",")[0].trim().toLowerCase();
  return PLACES[k] ?? PLACES[k.normalize("NFD").replace(/[\u0300-\u036f]/g, "")] ?? null;
}
