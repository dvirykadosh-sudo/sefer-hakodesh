"use client";

import VoiceSearch from "@/components/kit/VoiceSearch";
import Icon from "@/components/ui/Icon";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { markSeen, NEW_PAGES, seenPages } from "@/lib/new-pages";
import { filterMenu } from "@/lib/search-utils";
import QuickAsk from "./ask/QuickAsk";
import ThemeSwitcher from "./ThemeSwitcher";
import MenuNow from "@/components/ui/MenuNow";
import { rememberPage } from "@/lib/recent-pages";
import BrandEmblem from "./ui/BrandEmblem";
import ConnectionDot from "./ui/ConnectionDot";

const NAV = [
  { href: "/", label: "ספרייה", icon: "📚", match: (p: string) => p === "/" },
  {
    href: "/ask",
    label: "שאל",
    icon: "chat",
    match: (p: string) => p.startsWith("/ask"),
  },
  {
    href: "/search",
    label: "חיפוש",
    icon: "🔎",
    match: (p: string) => p.startsWith("/search"),
  },
  {
    href: "/sifrei",
    label: "ספרי הקודש",
    icon: "📖",
    match: (p: string) => p.startsWith("/sifrei"),
  },
  {
    href: "/siddur",
    label: "סידור",
    icon: "candle",
    match: (p: string) => p.startsWith("/siddur") || p.startsWith("/machzor") || p.startsWith("/compass"),
  },
  {
    href: "/study/Berakhot.2a",
    label: "לימוד",
    icon: "📖",
    match: (p: string) => p.startsWith("/study"),
  },
  {
    href: "/disputes",
    label: "מחלוקות",
    icon: "⚖️",
    match: (p: string) => p.startsWith("/disputes"),
  },
  {
    href: "/commentators",
    label: "מפרשים",
    icon: "🕰️",
    match: (p: string) => p.startsWith("/commentators"),
  },
  {
    href: "/me",
    label: "הלימוד שלי",
    icon: "🌱",
    match: (p: string) => p.startsWith("/me") || p.startsWith("/plans"),
  },
];

/** עמודים משניים בתפריט הטלפון, לפי הקבוצות שב-MENU_GROUPS */
const MORE_PAGES = [
  { href: "/shema", label: "קריאת שמע על קלף", icon: "letters" },
  { href: "/drawings", label: "אטלס הציורים", icon: "palette" },
  { href: "/drawings/micro", label: "מיקרוגרפיה", icon: "letters" },
  { href: "/drawings/tractates", label: "שערי המסכתות", icon: "building" },
  { href: "/drawings/frames", label: "מסגרות פרחים", icon: "leaf" },
  { href: "/tehillim/views", label: "נופי תהילים", icon: "image" },
  { href: "/siddur/travel", label: "תפילת הדרך לכיס", icon: "compass" },
  { href: "/halacha/year", label: "הלכה לכל יום, תשפ״ז", icon: "scales" },
  { href: "/halacha/hundred", label: "מאה הלכות", icon: "check" },
  { href: "/halacha/tefillin", label: "תפילין וציצית בציורים", icon: "hand" },
  { href: "/sugyot/topics", label: "מפתח נושאים לתלמוד", icon: "tag" },
  { href: "/sugyot/first", label: "מסכת ראשונה", icon: "sprout" },
  { href: "/sugyot/parallel", label: "בבלי מול ירושלמי", icon: "columns" },
  { href: "/sugyot/board", label: "לוח סוגיה", icon: "cards" },
  { href: "/siyum/text", label: "נוסח סיום מסכת", icon: "award" },
  { href: "/musar/month", label: "מידה לחודש", icon: "leaf" },
  { href: "/sayings/daily", label: "פתגם ליום", icon: "bulb" },
  { href: "/siddur/piyutim", label: "בקשות ופיוטים", icon: "music" },
  { href: "/depth", label: "נושא לעומק", icon: "compass" },
  { href: "/review", label: "חפיסת חזרה", icon: "repeat" },
  { href: "/stories/comics", label: "סיפורים בתמונות", icon: "image" },
  { href: "/stories/dubno", label: "משלי המגיד מדובנא", icon: "chat" },
  { href: "/parasha/theme", label: "נושא השנה בפרשה", icon: "doc" },
  { href: "/kabbalah", label: "מבוא לתורת הסוד", icon: "star" },
  { href: "/disputes/mishnah", label: "מאה מחלוקות במשנה", icon: "scales" },
  { href: "/disputes/rashi-ramban", label: "רש״י ורמב״ן לפי פרשה", icon: "columns" },
  { href: "/halacha/roots", label: "מן הפסוק אל הפסק", icon: "sprout" },
  { href: "/sages/amoraim", label: "אמוראים", icon: "people" },
  { href: "/sages/lands", label: "חכמים לפי ארצות", icon: "globe" },
  { href: "/sages/century", label: "מאה אחר מאה", icon: "history" },
  { href: "/sages/poskim", label: "איך כל פוסק מכריע", icon: "scales" },
  { href: "/sages/quotes", label: "משפט מכל חכם", icon: "chat" },
  { href: "/targum", label: "ארמית עם אונקלוס", icon: "letters" },
  { href: "/dictionary/abbr", label: "אלף ראשי תיבות", icon: "letters" },
  { href: "/dictionary/synonyms", label: "מילים קרובות", icon: "letters" },
  { href: "/dictionary/sky", label: "חודשים, כוכבים ורוחות", icon: "moon" },
  { href: "/dictionary/greek", label: "יוונית במשנה", icon: "globe" },
  { href: "/words/mine", label: "המילון שלי", icon: "bookmark" },
  { href: "/read/course", label: "קורס קריאה", icon: "letters" },
  { href: "/teamim/course", label: "קורס טעמי המקרא", icon: "music" },
  { href: "/alef-bet/ancient", label: "הכתב העתיק", icon: "pencil" },
  { href: "/concepts", label: "מושגי יסוד", icon: "book" },
  { href: "/why", label: "למה עושים כך?", icon: "help" },
  { href: "/when", label: "מתי מותר?", icon: "scales" },
  { href: "/feel", label: "פסוקים לפי הרגשה", icon: "heart" },
  { href: "/situations", label: "מצוות לפי המצב", icon: "clipboard" },
  { href: "/nicknames", label: "שמות וכינויים", icon: "person" },
  { href: "/where", label: "לפי מקום ותקופה", icon: "pin" },
  { href: "/ask/hundred", label: "מאה שאלות לפתיחה", icon: "chat" },
  { href: "/commentators/intro", label: "מבוא למפרשים", icon: "people" },
  { href: "/kits", label: "ערכות לקהילה", icon: "folder" },
  { href: "/kits/quarter", label: "שיעור של רבע שעה", icon: "hourglass" },
  { href: "/kits/bulletin", label: "עלון לבית הכנסת", icon: "doc" },
  { href: "/kits/month", label: "ערכת החודש", icon: "calendar" },
  { href: "/kits/azkara", label: "סדר אזכרה", icon: "candle" },
  { href: "/kits/newcomer", label: "פעם ראשונה בבית הכנסת", icon: "hand" },
  { href: "/kits/chavruta", label: "חברותא קבועה", icon: "people" },
  { href: "/world/prayers", label: "תפילות באותיות לטיניות", icon: "globe" },
  { href: "/teach/vote", label: "הצבעת כיתה", icon: "chart" },
  { href: "/teach/daf", label: "מבחן מדף גמרא", icon: "clipboard" },
  { href: "/teach/reading", label: "תרגילי קריאה וניקוד", icon: "letters" },
  { href: "/teach/rashi-script", label: "תרגול כתב רש״י", icon: "pencil" },
  { href: "/teach/comprehension", label: "הבנת הנקרא", icon: "doc" },
  { href: "/teach/debate", label: "בעד ונגד", icon: "scales" },
  { href: "/teach/gan", label: "תוכנית שנתית לגננת", icon: "calendar" },
  { href: "/teach/sunday", label: "בית ספר של יום ראשון", icon: "globe" },
  { href: "/teach/guide", label: "למורה המתחיל", icon: "bulb" },
  { href: "/tehillim/together", label: "תהילים יחד, עכשיו", icon: "people" },
  { href: "/kids/tonight", label: "סיפור לפני השינה", icon: "moon" },
  { href: "/kids/chazal", label: "סיפורי חז״ל לילדים", icon: "book" },
  { href: "/kids/questions", label: "ילדים שואלים", icon: "help" },
  { href: "/kids/riddle", label: "חידת היום", icon: "bulb" },
  { href: "/kids/letters", label: "מילה מן הפרשה", icon: "letters" },
  { href: "/kids/noah", label: "בונים את תיבת נח", icon: "building" },
  { href: "/kids/basket", label: "סל המצוות", icon: "heart" },
  { href: "/kids/mitzvah", label: "מצווה לשבוע", icon: "star" },
  { href: "/kids/mishnah", label: "משנה ראשונה שלי", icon: "book" },
  { href: "/kids/rashi", label: "רש״י ראשון שלי", icon: "pencil" },
  { href: "/bar-mitzvah/weeks", label: "בר מצווה ב־52 שבועות", icon: "calendar" },
  { href: "/bat-mitzvah", label: "בת מצווה: נשות התנ״ך", icon: "spark" },
  { href: "/family/together", label: "לומדים בבית", icon: "people" },
  { href: "/family/talks", label: "שיחות משפחה", icon: "chat" },
  { href: "/recipes", label: "מתכונים לשבת ולחג", icon: "cup" },
  { href: "/braille", label: "טקסטים בברייל", icon: "access" },
  { href: "/guide/simple", label: "מדריך פשוט", icon: "help" },
  { href: "/avot", label: "פרקי אבות עם מעשה", icon: "book" },
  { href: "/sages/tannaim", label: "חמישים התנאים", icon: "people" },
  { href: "/musar", label: "מסלולי מוסר ומחשבה", icon: "path" },
  { href: "/musar/ramban", label: "איגרת הרמב״ן", icon: "book" },
  { href: "/musar/taamim", label: "טעמי המצוות", icon: "book" },
  { href: "/musar/rambam-ramban", label: "הרמב״ם והרמב״ן", icon: "columns" },
  { href: "/tefila", label: "להבין את התפילה", icon: "book" },
  { href: "/haggadah", label: "הגדה עם פירוש", icon: "book" },
  { href: "/haggadah/kids", label: "הסדר לילדים", icon: "star" },
  { href: "/haggadah/questions", label: "שאלות לליל הסדר", icon: "chat" },
  { href: "/bedika", label: "בדיקת חמץ", icon: "candle" },
  { href: "/minim", label: "בחירת ארבעת המינים", icon: "tree" },
  { href: "/shmita", label: "שנת השמיטה", icon: "tree" },
  { href: "/minhagim", label: "מנהגי עדות", icon: "people" },
  { href: "/shulchan-arukh/rema", label: "מרן והרמ״א", icon: "columns" },
  { href: "/sugyot", label: "סוגיות יסוד", icon: "scroll" },
  { href: "/aggadot", label: "משלים ומעשים בתלמוד", icon: "book" },
  { href: "/disputes/hillel", label: "בית שמאי ובית הלל", icon: "scales" },
  { href: "/disputes/abaye-rava", label: "אביי ורבא", icon: "scales" },
  { href: "/bracha/order", label: "איזו ברכה קודם?", icon: "star" },
  { href: "/bracha/game", label: "משחק הברכות", icon: "star" },
  { href: "/packs", label: "ספרים בלי רשת", icon: "download" },
  { href: "/roots", label: "מילון שורשים", icon: "tree" },
  { href: "/roots/verbs", label: "מאה פעלים בתנ״ך", icon: "letters" },
  { href: "/hapax", label: "מילים יחידאיות", icon: "star" },
  { href: "/baal-kore", label: "הכנה לבעל קורא", icon: "scroll" },
  { href: "/haftarot", label: "הפרשה וההפטרה", icon: "scroll" },
  { href: "/verse-index", label: "מפתח פסוקים", icon: "search" },
  { href: "/torah-measures", label: "מידות בתוך הפסוק", icon: "scales" },
  { href: "/tehillim/parts", label: "מבנה המזמורים", icon: "book" },
  { href: "/parallels/verses", label: "פסוקים שחוזרים", icon: "repeat" },
  { href: "/daily/story", label: "הלימוד של היום, בכרטיסים", icon: "cards" },
  { href: "/siddur/now", label: "התפילה עכשיו", icon: "clock" },
  { href: "/tehillim/sick", label: "תהילים לחולה", icon: "heart" },
  { href: "/calendar/parashot", label: "לוח הפרשות השנתי", icon: "calendar" },
  { href: "/desk", label: "שולחן סוגיה", icon: "columns" },
  { href: "/wallpaper", label: "רקע לפרשת השבוע", icon: "image" },
  { href: "/demos", label: "איך זה עובד", icon: "help" },
  { href: "/print", label: "בית הדפוס", icon: "print" },
  { href: "/verse-video", label: "סרטון פסוק", icon: "image" },
  { href: "/alon/fold", label: "עלון מקופל", icon: "doc" },
  { href: "/teach/lesson", label: "מערך שיעור", icon: "clipboard" },
  { href: "/teach/score", label: "לוח ניקוד", icon: "award" },
  { href: "/teach/race", label: "מרוץ קבוצות", icon: "flag" },
  { href: "/teach/board", label: "לוח הכיתה", icon: "columns" },
  { href: "/daf-yomi", label: "הדף היומי", icon: "book" },
  { href: "/library/room", label: "חדר הספרייה", icon: "books" },
  { href: "/library/time", label: "ציר הזמן של הספרים", icon: "history" },
  { href: "/library/sizes", label: "עובי הספרים", icon: "books" },
  { href: "/library/stars", label: "מפת הכוכבים של הספרייה", icon: "star" },
  { href: "/scroll", label: "כמו בספר תורה", icon: "scroll" },
  { href: "/mishnah", label: "מבוא למשנה", icon: "book" },
  { href: "/mishnah/day", label: "שתי משניות ביום", icon: "clock" },
  { href: "/mishnah/name", label: "משניות לפי אותיות השם", icon: "candle" },
  { href: "/characters", label: "האישים בספרי התנ״ך", icon: "people" },
  { href: "/said", label: "מי אמר למי", icon: "chat" },
  { href: "/bank", label: "מאגר שאלות בתנ״ך", icon: "dice" },
  { href: "/start", label: "צעדים ראשונים", icon: "book" },
  { href: "/guide", label: "מדריך מאויר", icon: "❔" },
  { href: "/week", label: "פרשת השבוע", icon: "scroll" },
  { href: "/shabbat", label: "מרכז השבת", icon: "candle" },
  { href: "/holidays", label: "חגים ומועדים", icon: "calendar" },
  { href: "/alon", label: "עלון שבועי לפי גיל", icon: "print" },
  { href: "/stories", label: "סיפור והלכה", icon: "book" },
  { href: "/kids", label: "סיפורי התורה לילדים", icon: "book" },
  { href: "/kids/world", label: "עולם הילדים", icon: "star" },
  { href: "/gates", label: "שערי לימוד", icon: "book" },
  { href: "/shulchan-arukh", label: "ארון ההלכה", icon: "books" },
  { href: "/topics", label: "אנציקלופדיית נושאים", icon: "tag" },
  { href: "/siyum-together", label: "סיום משותף", icon: "people" },
  { href: "/hold", label: "ספרים ביד", icon: "book" },
  { href: "/me/board", label: "הלוח שלי", icon: "note" },
  { href: "/plans/map", label: "מפת השבילים", icon: "pin" },
  { href: "/ask/compare", label: "השוואת תשובות", icon: "scales" },
  { href: "/chok", label: "חק לישראל", icon: "book" },
  { href: "/cycles", label: "מחזורי הלימוד", icon: "repeat" },
  { href: "/daily", label: "לימוד לכל זמן ביום", icon: "clock" },
  { href: "/dvar", label: "דבר תורה מוכן", icon: "book" },
  { href: "/mitzvot", label: "תרי״ג מצוות", icon: "scroll" },
  { href: "/bracha", label: "מה מברכים?", icon: "heart" },
  { href: "/wall", label: "חומת התנ״ך", icon: "award" },
  { href: "/sayings", label: "ניבים מהתנ״ך", icon: "note" },
  { href: "/questions", label: "תיבת שאלות לשולחן", icon: "people" },
  { href: "/easy", label: "דף פשוט, אותיות גדולות", icon: "book" },
  { href: "/play", label: "משחקים לילדים", icon: "dice" },
  { href: "/choshen", label: "אבני החושן", icon: "star" },
  { href: "/gallery", label: "גלריית הציורים", icon: "book" },
  { href: "/card", label: "תמונה עם פסוק", icon: "share" },
  { href: "/display", label: "מסך זמנים והודעות", icon: "clock" },
  { href: "/year", label: "מעגל השנה", icon: "calendar" },
  { href: "/maps", label: "מפות התנ״ך", icon: "compass" },
  { href: "/sages", label: "חכמי ישראל", icon: "people" },
  { href: "/teamim", label: "טעמי המקרא", icon: "music" },
  { href: "/remembrance", label: "אזכרה ותפילה לחולה", icon: "candle" },
  { href: "/world/en", label: "English, Français, Español, Русский", icon: "globe" },
  { href: "/timeline", label: "ציר הזמן", icon: "history" },
  { href: "/chain", label: "שלשלת הקבלה", icon: "history" },
  { href: "/tribes", label: "שנים עשר השבטים", icon: "flag" },
  { href: "/jerusalem", label: "ירושלים בשכבות", icon: "compass" },
  { href: "/maps/works", label: "מסע הספרים", icon: "book" },
  { href: "/models/mishkan", label: "המשכן בתלת־ממד", icon: "compass" },
  { href: "/models/mikdash", label: "בית המקדש בתלת־ממד", icon: "compass" },
  { href: "/models/land", label: "הארץ בתבליט", icon: "compass" },
  { href: "/models/sizes", label: "גודל התיבה", icon: "compass" },
  { href: "/tehillim", label: "תהילים: חמשת הספרים ולפי שם", icon: "heart" },
  { href: "/families", label: "אילנות יוחסין", icon: "tree" },
  { href: "/bar-mitzvah", label: "בר ובת מצווה", icon: "award" },
  { href: "/teach", label: "למורים", icon: "clipboard" },
  { href: "/learn", label: "לתלמידים", icon: "pencil" },
  { href: "/library", label: "כל הספרים", icon: "🗂️" },
  { href: "/compass", label: "מצפן לתפילה", icon: "compass" },
  { href: "/sheet", label: "דף מקורות", icon: "📄" },
  { href: "/tanakh", label: "תנ״ך לפי ספר ופרק", icon: "book" },
  { href: "/sifrei/essays", label: "מפתח המאמרים", icon: "note" },
  { href: "/sifrei/mefarshim", label: "מפתח המפרשים", icon: "people" },
  { href: "/sifrei/marks", label: "הסימונים שלי", icon: "bookmark" },
  { href: "/halacha", label: "הלכה יומית", icon: "⚖️" },
  { href: "/dictionary", label: "מילון", icon: "📘" },
  { href: "/calendar", label: "לוח שנה וזמנים", icon: "🗓️" },
  { href: "/pesukim", label: "כלי פסוקים", icon: "search" },
  { href: "/parallels", label: "פעמיים בתנ״ך", icon: "columns" },
  { href: "/kings", label: "מלכי יהודה וישראל", icon: "history" },
  { href: "/calendar/wall", label: "לוח שנה מצויר לתלייה", icon: "calendar" },
  { href: "/gabbai", label: "דף לגבאי", icon: "clipboard" },
  { href: "/dvar/write", label: "לכתוב דבר תורה", icon: "pencil" },
  { href: "/numbers", label: "מספרים בתנ״ך", icon: "search" },
  { href: "/places", label: "מקומות במקרא", icon: "pin" },
  { href: "/names", label: "שמות שהתנ״ך מסביר", icon: "scroll" },
  { href: "/parasha-numbers", label: "הפרשות במספרים", icon: "scroll" },
  { href: "/who", label: "מי אני: משחק דמויות", icon: "person" },
  { href: "/lashon-quiz", label: "חידון לשון יומי", icon: "book" },
  { href: "/decks", label: "חפיסות קלפים", icon: "cards" },
  { href: "/find", label: "מה ללמוד עכשיו", icon: "compass" },
  { href: "/pace", label: "קצב לסיום ספר", icon: "clock" },
  { href: "/flashcards", label: "כרטיסיות מכל טקסט", icon: "cards" },
  { href: "/me/notes", label: "ההערות והציטוטים שלי", icon: "note" },
  { href: "/status", label: "מצב האתר ודיווח תקלה", icon: "info" },
  { href: "/forms", label: "דפים למילוי ויומנים", icon: "pencil" },
  { href: "/moon", label: "הירח והמולד", icon: "moon" },
  { href: "/mishlei", label: "משלי לפי מידות", icon: "book" },
  { href: "/alef-bet", label: "פסוק לכל אות", icon: "letters" },
  { href: "/verse-diff", label: "השוואת שני פסוקים", icon: "scroll" },
  { href: "/tehillim/share", label: "חלוקת תהילים", icon: "people" },
  { href: "/teach/wait", label: "מסך המתנה לשיעור", icon: "hourglass" },
  { href: "/tefilot", label: "תפילות מן התנ״ך", icon: "scroll" },
  { href: "/camp", label: "מחנה ישראל", icon: "people" },
  { href: "/verse-cards", label: "פתקים וסימניות", icon: "print" },
  { href: "/timer", label: "שעון לימוד", icon: "hourglass" },
  { href: "/family/bless", label: "ברכת הבנים", icon: "candle" },
  { href: "/invite", label: "בית הדפוס: הזמנות ומודעות", icon: "print" },
  { href: "/teach/class", label: "כלי כיתה", icon: "clipboard" },
  { href: "/family-days", label: "הלוח המשפחתי", icon: "calendar" },
  { href: "/maaser", label: "מעשר כספים", icon: "heart" },
  { href: "/tools", label: "כלים (גימטריה ועוד)", icon: "🧮" },
  { href: "/plans", label: "תוכניות לימוד", icon: "🎯" },
  { href: "/disputes/quiz", label: "חידון מחלוקות", icon: "❓" },
  { href: "/disputes/stats", label: "סטטיסטיקת מחלוקות", icon: "📊" },
  { href: "/disputes/map", label: "ארץ המחלוקות", icon: "🧭" },
  { href: "/disputes/paper", label: "מחלוקת השבוע", icon: "📰" },
  { href: "/random", label: "לימוד אקראי", icon: "🎲" },
  { href: "/offline", label: "שמור לקריאה בלי רשת", icon: "📥" },
  { href: "/settings", label: "הגדרות", icon: "⚙️" },
  { href: "/help", label: "עזרה", icon: "❔" },
  { href: "/changelog", label: "מה חדש", icon: "✨" },
  { href: "/about", label: "אודות", icon: "ℹ️" },
];

const QUICK_PAGES = [...NAV, ...MORE_PAGES];
const MENU_GROUPS: [string, string[]][] = [
  ["שבת, חג ותפילה", ["/shema", "/siddur/travel", "/halacha/tefillin", "/siyum/text", "/siddur/piyutim", "/kits", "/kits/quarter", "/kits/bulletin", "/kits/month", "/kits/azkara", "/kits/newcomer", "/kits/chavruta", "/world/prayers", "/tehillim/together", "/recipes", "/tefila", "/haggadah", "/haggadah/questions", "/bedika", "/minim", "/shmita", "/bracha/order", "/siddur/now", "/baal-kore", "/tehillim/parts", "/tehillim/sick", "/calendar/parashot", "/week", "/shabbat", "/family/bless", "/family-days", "/calendar/wall", "/gabbai", "/questions", "/bracha", "/holidays", "/year", "/tehillim", "/tehillim/share", "/tefilot", "/moon", "/compass", "/remembrance", "/mishnah/name", "/calendar", "/display", "/bar-mitzvah"]],
  ["לילדים ולכיתה", ["/drawings", "/drawings/micro", "/drawings/frames", "/stories/comics", "/read/course", "/teamim/course", "/teach/vote", "/teach/daf", "/teach/reading", "/teach/rashi-script", "/teach/comprehension", "/teach/debate", "/teach/gan", "/teach/sunday", "/teach/guide", "/kids/tonight", "/kids/chazal", "/kids/questions", "/kids/riddle", "/kids/letters", "/kids/noah", "/kids/basket", "/kids/mitzvah", "/kids/mishnah", "/kids/rashi", "/bar-mitzvah/weeks", "/bat-mitzvah", "/family/together", "/family/talks", "/haggadah/kids", "/bracha/game", "/kids", "/kids/world", "/play", "/bank", "/who", "/decks", "/choshen", "/learn", "/timer", "/print", "/teach", "/teach/lesson", "/teach/score", "/teach/race", "/teach/board", "/alon/fold", "/verse-video", "/teach/class", "/teach/wait", "/alef-bet", "/dvar/write", "/alon", "/stories", "/maps", "/camp", "/verse-cards", "/families", "/teamim"]],
  ["לימוד יומי", ["/halacha/year", "/halacha/hundred", "/sugyot/first", "/musar/month", "/sayings/daily", "/parasha/theme", "/avot", "/musar", "/musar/ramban", "/daily/story", "/start", "/daf-yomi", "/mishnah/day", "/find", "/lashon-quiz", "/pace", "/halacha", "/daily", "/chok", "/cycles", "/plans", "/plans/map", "/wall", "/dvar", "/random"]],
  ["ספרים ועיון", ["/tanakh", "/drawings/tractates", "/tehillim/views", "/sugyot/topics", "/sugyot/parallel", "/sugyot/board", "/depth", "/stories/dubno", "/kabbalah", "/disputes/mishnah", "/disputes/rashi-ramban", "/halacha/roots", "/sages/amoraim", "/sages/lands", "/sages/century", "/sages/poskim", "/sages/quotes", "/targum", "/dictionary/abbr", "/dictionary/synonyms", "/dictionary/sky", "/dictionary/greek", "/alef-bet/ancient", "/concepts", "/why", "/when", "/feel", "/situations", "/nicknames", "/where", "/ask/hundred", "/commentators/intro", "/sages/tannaim", "/musar/taamim", "/musar/rambam-ramban", "/minhagim", "/shulchan-arukh/rema", "/library", "/sugyot", "/aggadot", "/disputes/hillel", "/disputes/abaye-rava", "/roots", "/roots/verbs", "/hapax", "/verse-index", "/haftarot", "/torah-measures", "/parallels/verses", "/desk", "/disputes/paper", "/disputes/map", "/ask/compare", "/library/room", "/library/time", "/library/sizes", "/hold", "/library/stars", "/scroll", "/mishnah", "/characters", "/said", "/shulchan-arukh", "/topics", "/pesukim", "/parallels", "/verse-diff", "/chain", "/tribes", "/jerusalem", "/maps/works", "/models/mishkan", "/models/mikdash", "/models/land", "/models/sizes", "/numbers", "/places", "/names", "/parasha-numbers", "/mishlei", "/kings", "/gates", "/sayings", "/mitzvot", "/sages", "/timeline", "/dictionary", "/sheet", "/sifrei/essays", "/sifrei/mefarshim", "/disputes/quiz", "/disputes/stats"]],
  ["האתר ואני", ["/review", "/words/mine", "/braille", "/guide/simple", "/packs", "/demos", "/wallpaper", "/me/notes", "/me/board", "/flashcards", "/sifrei/marks", "/offline", "/siyum-together", "/gallery", "/card", "/invite", "/maaser", "/forms", "/tools", "/settings", "/world/en", "/guide", "/help", "/changelog", "/status", "/about"]],
];

/** ציור לכל תחום בתפריט */
const MENU_SCENE: Record<string, string> = { "שבת, חג ותפילה": "shabbat-window", "לילדים ולכיתה": "garden", "לימוד יומי": "sunrise-scroll", "ספרים ועיון": "library", "האתר ואני": "desk" };

/** הספרים שבראש תפריט ״כל האתר״ במחשב */
const MENU_COVERS: [string, string, string][] = [
  ["/sifrei/gn", "בראשית", "/covers/book-gn-s.webp"],
  ["/sifrei/ex", "שמות", "/covers/book-ex-s.webp"],
  ["/sifrei/is", "ישעיהו", "/covers/book-is-s.webp"],
];

export default function SiteHeader() {
  const router = useRouter();
  const [menuQ, setMenuQ] = useState("");
  const pathname = usePathname() ?? "/";
  const [open, setOpen] = useState(false);
  useEffect(() => (setOpen(false), setMenuQ("")), [pathname]);
  const seen = seenPages.use(), fresh = NEW_PAGES.filter((p) => !seen.includes(p));
  useEffect(() => markSeen(pathname), [pathname]);
  useEffect(() => {
    // הכותרת של הדף מתעדכנת רגע אחרי המעבר
    const t = setTimeout(() => rememberPage(location.pathname, document.title), 1500);
    return () => clearTimeout(t);
  }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [open]);
  // סמן אחד מחליק בין הקישורים שבכותרת
  const bar = useRef<HTMLElement>(null);
  const [mark, setMark] = useState<{ x: number; w: number } | null>(null);
  useEffect(() => {
    const upd = () => {
      const a = bar.current?.querySelector<HTMLElement>("[aria-current]");
      setMark(a?.offsetWidth ? { x: a.offsetLeft, w: a.offsetWidth } : null);
    };
    upd();
    document.fonts?.ready.then(upd);
    addEventListener("resize", upd);
    return () => removeEventListener("resize", upd);
  }, [pathname]);
  const [quickAsk, setQuickAsk] = useState(false);
  const closeQuickAsk = useCallback(() => setQuickAsk(false), []);

  // Ctrl/⌘+K מכל מקום — "שאל"
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        (e.ctrlKey || e.metaKey) &&
        !e.altKey &&
        e.key.toLowerCase() === "k"
      ) {
        e.preventDefault();
        // בעמוד "שאל" — מיקוד בשדה; בכל דף אחר — חלון צף בלי לעזוב את הדף
        if (location.pathname === "/ask")
          document
            .querySelector<HTMLInputElement>('input[aria-label="שאלה לספרייה"]')
            ?.focus();
        else setQuickAsk((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // בטלפון: הכותרת מתחבאת בגלילה למטה וחוזרת בגלילה למעלה — יותר מקום לטקסט.
  // רכיבים דביקים מתחתיה (למשל לשוניות מסך הלימוד) נצמדים ל-var(--hdr).
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        const small = window.innerWidth < 1024;
        if (!small || y < 80) setHidden(false);
        else if (Math.abs(y - last) > 6) setHidden(y > last);
        last = y;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  useEffect(() => setHidden(false), [pathname]);
  const isHidden = hidden && !open;
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    document.documentElement.style.setProperty(
      "--hdr",
      isHidden ? "0px" : "3.5rem",
    );
  }, [isHidden]);

  return (
    <>
      <header
        data-site-header
        data-clear={pathname === "/" && !scrolled && !open ? "" : undefined}
        className={`no-print sticky top-0 z-30 border-b transition-[translate,border-color] duration-200 ${isHidden ? "-translate-y-full" : ""} ${scrolled || open || pathname !== "/" ? "border-line" : "border-transparent"}`}
      >
        <div className="mx-auto flex h-14 max-w-[1600px] items-center justify-between gap-2 px-3 sm:gap-4 sm:px-4">
          <div className="flex min-w-0 items-center gap-10">
            <Link
              href="/"
              className="group flex items-center gap-2"
              aria-label="ספר הקודש — דף הבית"
            >
              <BrandEmblem size={38} />
              <span className="whitespace-nowrap font-serif text-xl font-bold">
                ספר הקודש
              </span>
            </Link>
            <nav ref={bar} aria-label="ניווט ראשי" className="relative hidden h-14 items-stretch gap-6 text-sm min-[1180px]:flex">
              {NAV.map((n) => {
                const active = n.match(pathname);
                return (
                  <Link
                    key={n.href}
                    href={n.href}
                    aria-current={active ? "page" : undefined}
                    title={n.href === "/ask" ? "שאל (Ctrl+K)" : undefined}
                    className={`flex items-center whitespace-nowrap transition-colors ${active ? "font-semibold text-ink" : "text-muted hover:text-ink"}`}
                  >
                    {n.label}
                  </Link>
                );
              })}
              {mark && <span aria-hidden className="nav-mark" style={{ width: mark.w, transform: `translateX(${mark.x}px)` }} />}
            </nav>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setQuickAsk(true)}
              aria-label="חיפוש ושאלה מהירה"
              aria-haspopup="dialog"
              title="חיפוש ושאלה (Ctrl+K)"
              className="press flex h-10 w-10 items-center justify-center rounded-lg text-lg text-muted hover:bg-surface-2 hover:text-ink"
            >
              <Icon name="search" />
            </button>
            <Link
              href="/me#bookmarks"
              aria-label="הסימניות שלי"
              title="הסימניות שלי"
              className="press hidden h-10 w-10 items-center justify-center rounded-lg text-lg text-muted hover:bg-surface-2 hover:text-ink sm:flex"
              data-header-bookmarks
            >
              <Icon name="bookmark" />
            </Link>
            <ConnectionDot />
            <ThemeSwitcher />
            <button
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? "סגירת התפריט" : fresh.length ? "פתיחת התפריט, יש דפים חדשים" : "פתיחת התפריט"}
              className="press relative flex h-10 w-10 items-center justify-center rounded-lg text-xl hover:bg-surface-2"
            >
              <Icon name={open ? "close" : "menu"} />{fresh.length > 0 && !open && <span aria-hidden className="new-dot" data-new-dot />}
            </button>
          </div>
        </div>
        {open && (
          <div className="menu-all border-t border-line bg-bg p-3 text-sm max-h-[calc(100dvh-3.5rem)] overflow-y-auto min-[1180px]:px-10 min-[1180px]:py-8" data-mobile-menu>
            <form
              role="search"
              aria-label="חיפוש בתפריט"
              onSubmit={(e) => {
                e.preventDefault();
                const q = menuQ.trim();
                if (!q) return;
                const hits = filterMenu([...NAV, ...MORE_PAGES], q);
                router.push(hits.length === 1 ? hits[0].href : `/ask?q=${encodeURIComponent(q)}`);
                setOpen(false);
              }}
              className="mb-3 flex items-center gap-2 min-[1180px]:mx-auto min-[1180px]:max-w-xl"
            >
              <input
                type="search"
                value={menuQ}
                onChange={(e) => setMenuQ(e.target.value)}
                placeholder="חיפוש בתפריט, או שאלה / מראה מקום…"
                aria-label="חיפוש בתפריט"
                enterKeyHint="go"
                className="w-full rounded-xl border border-line bg-surface px-3 py-2"
                data-menu-search
              />
              <VoiceSearch onText={setMenuQ} />
            </form>
            {!menuQ.trim() && <MenuNow path={pathname} />}
            <nav id="mobile-nav" aria-label="כל האתר" className={menuQ.trim() ? "" : "min-[1180px]:mx-auto min-[1180px]:grid min-[1180px]:max-w-7xl min-[1180px]:grid-cols-3 min-[1180px]:gap-x-12 min-[1180px]:gap-y-4"}>
              {(menuQ.trim() ? [["", filterMenu([...NAV, ...MORE_PAGES], menuQ)] as const] : [["", NAV] as const, ...MENU_GROUPS.map(([h, l]) => [h, l.map((x) => MORE_PAGES.find((p) => p.href === x)!)] as const)]).map(([head, items]) => (
                <div key={head || "main"} data-menu-group className={head || menuQ.trim() ? "" : "min-[1180px]:hidden"}>
                  {head && <h2 className="mg-h">{MENU_SCENE[head] && <img src={`/scenes/${MENU_SCENE[head]}-s.webp`} alt="" loading="lazy" />}<b>{head}</b></h2>}
                  <ul className="grid sm:grid-cols-2 sm:gap-x-8">
                    {items.map((n) => {
                      const active = "match" in n && typeof n.match === "function" && (n.match as (p: string) => boolean)(pathname);
                      return (
                        <li key={n.href}>
                          <Link
                            href={n.href}
                            aria-current={active ? "page" : undefined}
                            className={`flex min-h-12 items-center gap-3 border-b border-line px-1 text-base ${active ? "font-semibold text-accent" : ""}`}
                            data-menu-item
                          >{fresh.includes(n.href) && <small className="new-tag">חדש</small>}
                            <Icon name={n.icon} className="text-lg text-muted" />
                            {n.label}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
              {!menuQ.trim() && (
                <ul className="hidden grid-cols-3 content-start gap-5 pt-6 min-[1180px]:grid" data-menu-covers>
                  {MENU_COVERS.map(([href, he, src]) => (
                    <li key={href}>
                      <Link href={href} className="cov block text-center font-serif text-base font-bold hover:text-accent">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={src} alt="" width={320} height={452} />
                        <span className="mt-1 block">{he}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </nav>
            {menuQ.trim() && (
              <Link href={`/ask?q=${encodeURIComponent(menuQ.trim())}`} className="mt-3 block rounded-xl border border-gold/60 px-3 py-2 text-center text-gold" data-menu-ask>
                לשאול: „{menuQ.trim()}"
              </Link>
            )}
          </div>
        )}
      </header>
      <QuickAsk open={quickAsk} onClose={closeQuickAsk} pages={QUICK_PAGES} />
    </>
  );
}
