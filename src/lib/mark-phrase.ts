import { stripHtml } from "@/lib/text-utils";
const letters = (s: string) => s.replace(/[^א-ת]/g, "").replace(/[ךםןףץ]/g, (c) => "כמנפצ"["ךםןףץ".indexOf(c)]);
/** מחלק קטע לשלושה: לפני הביטוי, הביטוי ואחריו. מתעלם מניקוד ומפיסוק. null אם לא נמצא */
export function markPhrase(html: string, phrase: string, around = 14): [string, string, string] | null {
  const words = stripHtml(html).replace(/־/g, "־ ").split(/\s+/).filter(Boolean), bare = words.map(letters), want = letters(phrase);
  for (let i = 0; i < words.length; i++) for (let j = i, s = ""; j < words.length && s.length < want.length; j++) {
    s += bare[j];
    if (s === want) {
      const a = Math.max(0, i - around), b = Math.min(words.length, j + 1 + around), t = (x: string[]) => x.join(" ").replace(/־ /g, "־");
      return [`${a ? "… " : ""}${t(words.slice(a, i))} `, t(words.slice(i, j + 1)), ` ${t(words.slice(j + 1, b))}${b < words.length ? " …" : ""}`];
    }
  }
  return null;
}
