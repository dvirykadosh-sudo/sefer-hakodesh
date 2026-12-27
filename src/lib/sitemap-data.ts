import "server-only";
// מפת האתר, מחולקת לקבצים לפי סוג (עד 50,000 כתובות לקובץ)
import { BOOKS, bookUnits, bookUrlTitle, CORPORA } from "./catalog";
import { LIVE_BOOKS } from "@/data/live-texts";
import { getAllDisputes, getCommentatorList } from "./disputes-server";
import { studyHref } from "./refs";
import { MACHZORIM } from "./machzor-books";
import { HOLIDAYS, parashot } from "./alon";
import { GATES } from "./gates";
import { STORIES } from "./stories";
import { getSiddur } from "./siddur";
import { chapterList, getBook, getIndex, isTorah, unitList } from "./sifrei";

import { MONTHS } from "./halacha-year";
export type Entry = [path: string, priority: number];
const FIXED = ["", "/tanakh", "/halacha/year", "/shema", "/drawings", "/drawings/garments", "/drawings/choshen", "/drawings/vessels", "/drawings/spices", "/drawings/tools", "/drawings/house", "/drawings/shepherd", "/drawings/wool", "/drawings/scribe", "/drawings/mitzva", "/drawings/farm", "/drawings/weights", "/drawings/mishkan", "/drawings/lamps", "/drawings/road", "/drawings/smith", "/drawings/leather", "/drawings/remedy", "/drawings/shield", "/drawings/fishing", "/drawings/carpenter", "/drawings/stone", "/drawings/glass", "/drawings/hearth", "/drawings/grain", "/drawings/basketry", "/drawings/metals", "/drawings/bread", "/drawings/honey", "/drawings/chariot", "/drawings/ship", "/drawings/jewels", "/drawings/games", "/drawings/wine", "/drawings/woodware", "/drawings/bone", "/drawings/olive", "/drawings/dyes", "/drawings/stoneware", "/drawings/micro", "/drawings/tractates", "/drawings/frames", "/tehillim/views", "/siddur/travel", "/halacha/hundred", "/halacha/tefillin", "/sugyot/topics", "/sugyot/first", "/sugyot/parallel", "/sugyot/board", "/siyum/text", "/musar/month", "/sayings/daily", "/siddur/piyutim", "/depth", "/review", "/stories/comics", "/stories/dubno", "/parasha/theme", "/kabbalah", "/disputes/mishnah", "/disputes/rashi-ramban", "/halacha/roots", "/sages/amoraim", "/sages/lands", "/sages/century", "/sages/poskim", "/sages/quotes", "/targum", "/dictionary/abbr", "/dictionary/synonyms", "/dictionary/sky", "/dictionary/greek", "/words/mine", "/read/course", "/teamim/course", "/alef-bet/ancient", "/concepts", "/why", "/when", "/feel", "/situations", "/nicknames", "/where", "/ask/hundred", "/commentators/intro", "/kits", "/kits/quarter", "/kits/bulletin", "/kits/month", "/kits/azkara", "/kits/newcomer", "/kits/chavruta", "/world/prayers", "/teach/vote", "/teach/daf", "/teach/reading", "/teach/rashi-script", "/teach/comprehension", "/teach/debate", "/teach/gan", "/teach/sunday", "/teach/guide", "/tehillim/together", "/kids/tonight", "/kids/chazal", "/kids/questions", "/kids/riddle", "/kids/letters", "/kids/noah", "/kids/basket", "/kids/mitzvah", "/kids/mishnah", "/kids/rashi", "/bar-mitzvah/weeks", "/bat-mitzvah", "/family/together", "/family/talks", "/recipes", "/braille", "/guide/simple", "/avot", "/sages/tannaim", "/musar", "/musar/ramban", "/musar/taamim", "/musar/rambam-ramban", "/tefila", "/haggadah", "/haggadah/kids", "/haggadah/questions", "/bedika", "/minim", "/shmita", "/minhagim", "/shulchan-arukh/rema", "/sugyot", "/aggadot", "/disputes/hillel", "/disputes/abaye-rava", "/bracha/order", "/bracha/game", "/packs", "/roots", "/roots/verbs", "/hapax", "/baal-kore", "/haftarot", "/verse-index", "/torah-measures", "/tehillim/parts", "/parallels/verses", "/daily/story", "/siddur/now", "/tehillim/sick", "/calendar/parashot", "/desk", "/wallpaper", "/demos", "/start", "/ask", "/search", "/disputes", "/disputes/map", "/disputes/paper", "/print", "/verse-video", "/alon/fold", "/teach/lesson", "/teach/score", "/teach/race", "/teach/board", "/teach/print/poster", "/teach/print/arrow", "/teach/print/table", "/teach/print/words", "/teach/print/memory", "/teach/print/folds", "/teach/print/mishkan", "/teach/print/flags", "/teach/print/summer", "/teach/print/midda", "/teach/print/greeting", "/print/pocket", "/print/bayit", "/print/esek", "/print/chatan", "/print/neshama", "/commentators", "/plans", "/library", "/library/covers", "/daf-yomi", "/library/room", "/library/time", "/library/sizes", "/hold", "/plans/map", "/hold/torah", ...["zeraim", "moed", "nashim", "nezikin", "kodashim", "taharot"].map((x) => `/mishnah/seder/${x}`), "/library/stars", "/tribes", "/chain", "/jerusalem", "/models/mishkan", "/models/mikdash", "/models/land", "/models/sizes", "/maps/works", "/kids/world", "/week", "/play", "/easy", "/bracha", "/invite", "/teach/class", "/family-days", "/maaser", "/calendar/wall", "/gabbai", "/dvar/write", "/forms", "/forms/ask-rabbi", "/forms/sugya", "/forms/research", "/forms/rubric", "/forms/teacher-journal", "/forms/readers", "/forms/grandparents", "/forms/gratitude", "/forms/middot", "/forms/shabbat-prep", "/forms/pesach", "/forms/purim", "/forms/elul", "/forms/organize-class", "/forms/chavruta", "/forms/summer", "/forms/students", "/forms/parents-letter", "/forms/three-levels", "/scroll", "/mishnah", "/mishnah/day", "/mishnah/name", "/characters", "/said", "/bank", "/numbers", "/places", "/names", "/parasha-numbers", "/who", "/lashon-quiz", "/decks", "/find", "/pace", "/flashcards", "/status", "/decks/chesed", "/decks/roles", "/decks/table", "/decks/move", "/decks/open", "/decks/games", "/moon", "/mishlei", "/alef-bet", "/verse-diff", "/tehillim/share", "/teach/wait", "/tefilot", "/camp", "/verse-cards", "/tehillim/read", "/timer", "/family/bless", "/pesukim", "/parallels", "/kings", "/wall", "/wall/shas", "/sayings", "/questions", "/choshen", "/gallery", "/card", "/display", "/year", "/alon", "/stories", "/gates", "/teach", "/teach/game", "/learn", "/kids", "/families", "/bar-mitzvah", "/shabbat", "/holidays", "/holidays/fasts", "/omer", "/chok", "/teach/bingo", "/words", "/cycles", "/teach/practice", "/alon/mine", "/booklet", "/read", "/siyum-together", "/partners", "/shulchan-arukh", "/notebook", "/topics", "/trust", "/daily", "/family", "/board", "/mitzvot", "/dvar", "/hilulot", "/shabbat/table", "/maps", "/maps/abraham", "/maps/jacob", "/maps/exodus", "/maps/tribes", "/maps/refuge", "/maps/david", "/maps/elijah", "/maps/exile", "/sages", "/teamim", "/remembrance", "/world/en", "/world/fr", "/world/es", "/world/ru", "/teach/certificate", "/gates/melachot/color", "/gates/mishkan/color", "/timeline", "/tehillim", "/teach/exam", "/teach/year", "/dictionary", "/tools", "/calendar", "/about", "/help", "/guide", "/accessibility", "/credits", "/sifrei", "/sifrei/pdf", "/sifrei/essays", "/sifrei/mefarshim", "/sifrei/msarim", "/siddur", "/compass", "/halacha", "/halacha/month"];

export const SITEMAPS: Record<string, () => Promise<Entry[]>> = {
  main: async () => {
    const people = await getCommentatorList().catch(() => []);
    const disputes = await getAllDisputes().catch(() => []);
    return [
      ...FIXED.map((p): Entry => [p, p ? 0.8 : 1]),
      ...getSiddur().groups.map((g): Entry => [`/siddur/${g.id}`, 0.6]),
      ...["/machzor", ...MACHZORIM.flatMap((b) => [`/machzor/${b.id}`, ...b.services.map((s) => `/machzor/${b.id}/${s.id}`)])].map((p): Entry => [p, 0.6]),
      ...[...parashot(), ...HOLIDAYS].map((p): Entry => [`/kids/${p.id}`, 0.6]),
      ...MONTHS.map((m): Entry => [`/halacha/year/${m.id}`, 0.6]),
      ...HOLIDAYS.map((h): Entry => [`/holidays/${h.id}`, 0.7]),
      ...GATES.map((g): Entry => [`/gates/${g.id}`, 0.7]),
      ...STORIES.map((s): Entry => [`/stories/${s.id}`, 0.6]),
      ...disputes.map((d): Entry => [`/disputes/${encodeURIComponent(d.id)}`, 0.7]),
      ...people.map((c): Entry => [`/commentators/${encodeURIComponent(c.slug)}`, 0.6]),
      ...BOOKS.map((b): Entry => [`/book/${bookUrlTitle(b)}`, 0.6]),
      ...BOOKS.filter((b) => b.corpus === "TANAKH").map((b): Entry => [`/summary/${bookUrlTitle(b)}`, 0.6]),
      ...BOOKS.filter((b) => b.corpus === "MISHNAH").map((b): Entry => [`/mishnah/${bookUrlTitle(b)}`, 0.6]),
      ...Array.from({ length: 54 }, (_, i): Entry => [`/parasha/${i + 1}`, 0.7]),
    ];
  },
  sifrei: async () =>
    (getIndex()?.sections.flatMap((s) => s.books) ?? []).flatMap((sb): Entry[] => {
      const bk = getBook(sb.code);
      return [[`/sifrei/${sb.code}`, 0.6], ...(bk ? unitList(bk).map((u): Entry => [`/sifrei/${sb.code}/${u.id}`, 0.5]) : []), ...(bk && isTorah(bk) ? chapterList(bk).map((c): Entry => [`/sifrei/${sb.code}/${c}`, 0.4]) : [])];
    }),
  texts: async () => LIVE_BOOKS.flatMap((b): Entry[] => [[`/texts/${b.id}`, 0.6], ...b.parts.map((_, i): Entry => [`/texts/${b.id}/${i + 1}`, 0.5])]),
  ...Object.fromEntries(CORPORA.map((c) => [`study-${c.toLowerCase()}`, async () => BOOKS.filter((b) => b.corpus === c).flatMap((b) => bookUnits(b).map((u): Entry => [studyHref(u), 0.5]))])),
};

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
export const urlset = (base: string, list: Entry[]) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${list.slice(0, 50_000).map(([p, pr]) => `<url><loc>${esc(base + p)}</loc><priority>${pr}</priority></url>`).join("\n")}\n</urlset>\n`;
export const sitemapIndex = (base: string) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.keys(SITEMAPS).map((n) => `<sitemap><loc>${base}/sitemaps/${n}.xml</loc></sitemap>`).join("\n")}\n</sitemapindex>\n`;
