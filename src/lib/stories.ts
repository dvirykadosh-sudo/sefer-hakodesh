import DATA from "@/data/story-halacha.json";
import { rng } from "./puzzles";
import { hebNumeral, bookHe } from "./story-labels";

/** סיפור מהתנ״ך וההלכה שחז״ל למדו ממנו. כל ציטוט נחתך מהמקור בזמן ההכנה, ולא הוקלד */
export interface Story { id: string; t: string; book: string; v: string; vs: [number, number, string][]; topic: string; tale: string; g: string; gr: string; learn: string; hal: string; c?: string; cr?: string; q: string[] }
export const STORIES = DATA as unknown as Story[];
export const TOPICS = [...new Set(STORIES.map((s) => s.topic))];
export const getStory = (id: string) => STORIES.find((s) => s.id === id) ?? null;

/** סיפור קבוע לכל יום: כל הסיפורים עוברים לפני שאחד חוזר */
export function storyOfDay(iso: string): Story {
  const day = Math.floor(Date.parse(`${iso}T12:00:00Z`) / 86_400_000);
  const n = STORIES.length;
  const r = rng(`cycle${Math.floor(day / n)}`);
  const order = STORIES.map((_, i) => i).sort((a, b) => a - b);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  return STORIES[order[day % n]];
}
export function storyRef(s: Story): string {
  return `${bookHe(s.book)} ${s.v.split("; ").map((x) => { const [c, v] = x.split(":"); return `${hebNumeral(+c)}, ${v.split("-").map((n) => hebNumeral(+n)).join("–")}`; }).join("; ")}`;
}
export const storyHref = (s: Story) => `/study/${encodeURIComponent(`${s.book.replace(/ /g, "_")}.${s.vs[0][0]}.${s.vs[0][1]}`)}`;
/** לא מתאימים לעלון של כיתות יסוד */
export const GROWN = new Set(["tamar", "avner", "avimelech", "achan", "naval", "water", "gechazi", "shimshon"]);
