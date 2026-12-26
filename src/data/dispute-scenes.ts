import type { SceneName } from "@/components/ui/PageScene";
/** ציורים לסיפור המחלוקת: השאלה, צד א, צד ב, הסיום, ומקרה המבחן. לפי מילה בנושא; הראשון שמתאים */
const SETS: [RegExp, SceneName[]][] = [
  [/מדוע פותחת המשנה/, ["study-room", "nightfall", "sunrise-scroll", "library-shelf", "beit-midrash"]],
  [/שכיבה ובעמידה/, ["path", "bedtime", "ladder", "two-ways", "candle-alley"]],
  [/קריאת שמע/, ["nightfall", "bedtime", "moon-alley", "beit-midrash", "alley"]],
  [/יחלוקו/, ["tallit", "p-mishpatim", "nezikin", "gate", "p-shoftim"]],
  [/ראייה קונה/, ["path", "p-mishpatim", "beit-midrash", "gate", "p-ki-tetze"]],
  [/שמים או ארץ/, ["foundations", "nightfall", "land", "garden", "sunrise-scroll"]],
  [/משכן/, ["p-terumah", "p-pekudei", "p-ki-tisa", "p-vayakhel", "tents"]],
  [/בראשית ברא/, ["sunrise-scroll", "sea", "garden", "light-book", "rivers-sea"]],
  [/פתחה התורה/, ["scroll-window", "land", "garden", "sinai", "light-book"]],
  [/רוח אלהים/, ["storm", "sea", "first-rain", "rivers-sea", "carmel"]],
  [/ערב ויהי/, ["nightfall", "moon-alley", "sunrise-scroll", "shabbat-window", "dawn-window"]],
  [/נעשה אדם/, ["garden", "ladder", "vine-fig", "green-valley", "tents"]],
  [/אברהם למצרים/, ["p-lech-lecha", "red-cliffs", "p-miketz", "olive", "path"]],
  [/נסה את אברהם/, ["p-vayera", "sunrise-scroll", "red-cliffs", "sinai", "study-room"]],
  [/צדיק תמים/, ["noach", "vineyard", "first-rain", "new-branch", "study-room"]],
  [/מנחה/, ["kabbalat", "synagogue", "vineyard", "beit-midrash", "tzfat"]],
  [/סוכה/, ["sukkah", "species", "tents", "simchat-torah", "gate"]],
  [/גוף/, ["sinai", "light-book", "library", "two-ways", "scroll-window"]],
  [/שלשלת הקבלה/, ["sinai", "scroll-window", "library", "beit-midrash", "path"]],
  [/העולם עומד/, ["foundations", "heichal", "olive", "rivers-sea", "walls"]],
  [/לקבל פרס/, ["vineyard", "golden-apples", "light-book", "spring", "study-room"]],
  [/מהדרין/, ["chanukah", "candle-alley", "jerusalem-day", "tzfat", "shabbat-window"]],
  [/פוחת והולך/, ["chanukah", "sukkah", "zechariah", "jerusalem-day", "candle-alley"]],
  [/חנוכיות/, ["chanukah", "jerusalem-day", "candle-alley", "bread-table", "alley"]],
  [/תפילין בחול המועד/, ["sukkah", "tallit", "species", "synagogue", "dawn-window"]],
  [/תפילין/, ["tallit", "dawn-window", "synagogue", "tzfat", "p-vaetchanan"]],
  [/נרות שבת/, ["shabbat-window", "shabbat", "kabbalat", "bread-table", "candle-alley"]],
];
const ELSE: SceneName[] = ["study-room", "beit-midrash", "library", "two-ways", "desk"];
export const disputeScenes = (topic: string): SceneName[] => (SETS.find(([r]) => r.test(topic))?.[1] ?? ELSE);
