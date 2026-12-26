import { ART } from "@/data/kid-art";
/** סמלים לכרטיס הפרופיל. נשלחים לדפדפן רק אלה, לא כל הציורים */
export const EMBLEMS: [string, string, string][] = ([["tree", "עץ"], ["crown", "כתר"], ["book", "ספר"], ["menorah", "מנורה"], ["harp", "נבל"], ["pomegranate", "רימון"], ["dove", "יונה"], ["star", "כוכב"], ["mountain", "הר"], ["lion", "אריה"], ["wheat", "שיבולים"], ["shofar", "שופר"], ["ladder", "סולם"], ["well", "באר"], ["flame", "להבה"], ["grapes", "ענבים"]] as const)
  .filter(([k]) => k in ART).map(([k, he]) => [k, he, (ART as Record<string, string>)[k]]);
