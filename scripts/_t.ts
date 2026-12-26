import { PROPHETS } from "../src/data/kid-prophets"; import { ART } from "../src/data/kid-art"; import { localBook } from "../src/lib/tanakh-local"; import { RIDDLES } from "../src/data/kid-riddles";
import { STORIES, GROWN } from "../src/lib/stories"; import fs from "fs"; import { artOf } from "../src/lib/kid-words"; import { KID } from "../src/lib/alon";
for (const p of PROPHETS) { if (!ART[p[3]]) console.log("art", p[3]); if (!localBook(p[1])?.[p[2] - 1]) console.log("ref", p[1], p[2]); }
for (const r of RIDDLES) if (!ART[r[0]]) console.log("art", r[0]);
console.log(PROPHETS.length, RIDDLES.length, STORIES.length - GROWN.size, 54 * 2 + 22); const w = Object.values(KID).flatMap((k) => k.w); console.log(w.length, w.filter((x) => artOf(x)).length);
const s = (b: string, c: number) => localBook(b)![c - 1].join(" ").replace(/<[^>]+>/g, "").replace(/[\u0591-\u05c7]/g, "");
console.log(s("II Kings", 11).match(/בןשבע|שבע שנים/g), s("Judges", 7).match(/שלש מאות/g)?.length, s("Joshua", 14).match(/חמש ושמנים/g), s("II Chronicles", 5).match(/מאה ועשרים/), s("I Kings", 18).match(/שבע פעמים|ככף איש/g), s("Jonah", 4).match(/קיקיון/g)?.length);
console.log(fs.readdirSync("src/app").join(" "));
