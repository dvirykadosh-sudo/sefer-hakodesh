import { gunzipSync } from "node:zlib";
import { isStam, lettersOnly } from "../src/lib/stam";
import { readFileSync } from "node:fs";
import { MINHAGIM } from "@/data/minhagim";
import { HAGGADAH, PREP } from "@/data/moadim";
import { base32, checkTotp, codeAt } from "../src/lib/totp";
import { rowHash, verifyRows, type Row as AuditRow } from "../src/lib/audit-chain";
import { SUGYOT } from "../src/lib/sugyot";
import { shabbatPhase, skyPhase, untilText, weekShare } from "../src/lib/today";
import type { DayTimes, ShabbatTimes } from "../src/lib/zmanim";
import { mergeCommentary } from "../src/lib/commentary-merge";
import type { CommentatorGroup } from "../src/lib/sefaria";
import aliyotData from "../src/data/aliyot.json";
import { shnayimCount, toggleShnayim } from "../src/lib/aliyot";
import { chapterIndex, localComment } from "../src/lib/comment-store";
import { MACHZORIM, machzorLink, machzorNow } from "../src/lib/machzor-books";
import { condOf, serviceNow, siddurDay } from "../src/lib/siddur-day";
import { bearingTo, distanceKm, facing, turn, windOf } from "../src/lib/compass";
import { CITIES as SD_CITIES } from "../src/lib/zmanim";
import { stripHtml } from "../src/lib/text-utils";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import QrCode from "../src/components/ui/QrCode";
import Breadcrumbs from "../src/components/ui/Breadcrumbs";
import { WebVitalsPanel } from "../src/components/pwa/WebVitals";
import { qrMatrix, QR_MAX_BYTES } from "../src/lib/qr";
import { isSignal, LEAD_OFF, LEAD_ON, markText, roomSignals, titleText } from "../src/lib/room-signals";
import { bookHe, groupByBook } from "../src/lib/connection-groups";
import { slimScans } from "../src/lib/sefaria";
import { recordVital } from "../src/lib/web-vitals";
import { markSages } from "../src/lib/reading-tools";
import { addMark, eraseRange, isChazal, quotedWords, toBase, toRaw } from "../src/lib/study-layers";
// בדיקות עצמיות למנתח מראי המקום ולעיבוד טקסטים (ללא רשת).
import { parseHebrewRef, toHebrewNumeral, fromHebrewNumeral, parseUrlRef, heRefFromUrl, safeDecode } from "../src/lib/refs";
import fs from "node:fs";
import path from "node:path";
import { listAmudim, findBook, BOOKS, bookUnits } from "../src/lib/catalog";
import { diffWords, compareKey } from "../src/lib/versions";
import { quoteFragments, nextSibling } from "../src/lib/dispute-validate";
import { parseQuestion, findRef, contentTokens, scoreDispute, specialIntent, segmentNoun } from "../src/lib/ask";
import { readingMinutes, countWords, itemOfDay, randomUnit, greeting, localDayNumber } from "../src/lib/extras";
import type { DisputeDTO } from "../src/lib/disputes";
import { hebrewDate as halachaDate, addDays, inRange, monthDays, parseIso, toIso, todayIso } from "../src/lib/halacha-days";
import { readableHalachaRef } from "../src/lib/ref-text";
import { gematria, atbash, albam, transliterate, omerDay, omerText, omerSefira, hebrewDateParts, suggestBooks, editDistance, bookFact, textCounts } from "../src/lib/lashon";
import { searchGlossary, glossaryExact } from "../src/data/glossary";
import { similarDisputes, discussionQuestions, disputesToCsv, disputesToRss, csvText } from "../src/lib/dispute-extras";
import { bestStreak, weekSummary, achievements } from "../src/lib/achievements";
import { toolIntent } from "../src/lib/ask";
import { CITIES, nextFriday, shabbatTimes, fmtTime } from "../src/lib/zmanim";
import { applyDivineName } from "../src/lib/reader";
import { pairStats, commentatorStats, rivalsOf } from "../src/lib/dispute-extras";
import { statsToCsv } from "../src/lib/stats";
import { envWarnings } from "../src/instrumentation";
import { extractLinks, sitemapPaths } from "./check-links";
import KID_HOLIDAYS from "../src/data/holidays.json";
import { ART } from "../src/data/kid-art";
import { FAMILIES, tree } from "../src/lib/families";
import { MITZVOT } from "../src/lib/mitzvot";
import { omerDay as omerToday, prayerNotes } from "../src/lib/hebrew-year";
import SA from "../src/data/sa-topics.json";
import { shareOut } from "../src/lib/siyum-share";
import { reviewPlan } from "../src/lib/review-plan";
import { bingo, choices } from "../src/lib/quiz-build";
import { measure } from "../src/lib/measures";
import { ALL_MAPS, drawMap } from "../src/lib/maps";
import { GATE_ART } from "../src/data/gate-art";
import GATE_LIST from "../src/data/gates.json";
import SAGE_LIST from "../src/data/sages-list.json";
import { readVerse } from "../src/lib/teamim";
import { yahrzeits } from "../src/lib/yahrzeit";
const MELACHOT = GATE_LIST.find((g) => g.id === "melachot")!.parts.flatMap((p) => p.items.map((i) => i.t));
import OMER from "../src/data/omer.json";
import PS119 from "../src/data/ps119.json";
import { nextFast, nextHoliday as holidayDate } from "../src/lib/holidays";
import { hdate, isoOf, mitzvah, parashaOf as shabbatParasha, plus, roshHashana, utc } from "../src/lib/hebrew-year";
import KIDS from "../src/data/kids.json";
import { GATES } from "../src/lib/gates";
import { bareWord, cloze, rng, softName, wordSearch } from "../src/lib/puzzles";
import { STORIES, storyOfDay } from "../src/lib/stories";
import { whoSaid } from "../src/lib/worksheet";
import { bookBriefs, parashaPack, questionBank } from "../src/lib/briefs";
import { mishnahText, TRACTATES, tractateNotes } from "../src/lib/mishnah-local";
import { localBook, TANAKH } from "../src/lib/tanakh-local";
import { characters } from "../src/lib/people";
import { CHANGELOG } from "../src/data/changelog";
import { createLocalStore } from "../src/lib/local-store";
import { PARASHOT, parashaOf, parashotInChapter, findParasha } from "../src/data/parashot";
import { HOLIDAYS, findHoliday } from "../src/data/holidays";
import { dayTimes } from "../src/lib/zmanim";
import { parseDateExpr } from "../src/lib/extras";
import { whereWritten, briefOf } from "../src/lib/ask";
import { eraTimeline, quizQuestion, disputesInParasha, disputesOnDaf } from "../src/lib/dispute-extras";
import { hourProfile, studiedOnDay, monthlyReport } from "../src/lib/stats";
import { planProgress } from "../src/lib/plans";
import { hitsByBook, sortHitsByBookOrder } from "../src/lib/search-utils";
import { bookSearchPaths, cleanSnippet } from "../src/lib/search";
import * as RT from "../src/lib/reading-tools";
import * as SO from "../src/lib/search-ops";
import * as DE from "../src/lib/dispute-extras";
import { sefariaStatusMessage } from "../src/lib/sefaria";
import { trapTarget } from "../src/lib/focus-trap";
import { bareDaf } from "../src/lib/refs";
import { wordInBook } from "../src/lib/ask";
import { clip, shareMessage, whatsappHref, telegramHref, mailHref } from "../src/lib/share-links";
import { sourceNumberLabel, pushVersion, versionDiff, safeSheetImage } from "../src/lib/sheet-extras";
import { stalePaths, refreshPaths, pageLooksIntact } from "../src/lib/offline";
import { dueReminderSlot, markReminderShown, reminderTimes } from "../src/lib/reminders";
import { shnayimMikraPlan } from "../src/lib/plans";
import { whoWrote, differenceTerms } from "../src/lib/ask";
import { bookAuthor } from "../src/data/authors";
import { holidayOn, nextHoliday } from "../src/data/holidays";
import { filterMenu, latinBooks, latinKey } from "../src/lib/search-utils";
import { studyPoints, levelOf, corpusMosaic, reviewDue, avgMinutesPerUnit, minutesByBook, monthGrid, perDayForDeadline, mergeBackupValue, noteTags, yearSummary } from "../src/lib/progress-extras";
import { templateItems, sheetToWordHtml } from "../src/lib/sheet-extras";
import { PLAN_TEMPLATES, parashaUnits } from "../src/lib/plans";
import { suggestParasha } from "../src/data/parashot";
import { glossaryQuestion, GLOSSARY } from "../src/data/glossary";
import { possibleDuplicates } from "../src/lib/dispute-extras";
import { askCacheKey } from "../src/lib/ask-cache";
import { nextReviewAt, dueStars, addVisit, mostRepeated, arrangeGroups, lengthLabel, stripNikud, keywordsOf, highlightKeywords, backupDue } from "../src/lib/study-extras";
import { TEHILLIM_MONTH, tehillimForHebrewDay, avotChapterForShabbat, bavliFrom, unitLabel, unitHref, planToIcs, nextShabbat } from "../src/lib/plans";
import { wordCountQuestion, halakhaQuestion } from "../src/lib/ask";
import { diffReport } from "../src/lib/versions";
import { freezeCandidate, streakOf } from "../src/lib/progress";
import { applyVirtualKey } from "../src/components/ui/HebrewKeyboard";
import { overGlobalLimit } from "../src/proxy";
import { asksSefaria, countHit, isCrossSiteWrite, singleParams } from "../src/lib/request-guard";
import { coverOf, smallCover } from "../src/lib/covers";
import { segNumLabel } from "../src/lib/reader";
import { reminderText, DEFAULT_REMINDER_TEXT, reminderIcs } from "../src/lib/reminders";
import { isNoise } from "../src/lib/error-log";
import { perakimOf, perekAt, perakimStartingIn } from "../src/lib/perakim";
import { centuryOf, sugyaOutline, pairTurn, lifeBar, marginMark, chapterTimeline } from "../src/lib/study-maps";
import { marginKind } from "../src/lib/sefaria";
import { resolveKey, remapKey } from "../src/lib/shortcuts";
import { YAHRZEITS, yahrzeitsOn } from "../src/data/yahrzeits";

import { outsideLinks } from "../src/lib/outside-links";
import { synonymsOf } from "../src/data/thesaurus";
import { englishToHebrew } from "../src/lib/ask-english";
import { splitDibur } from "../src/lib/text-utils";
import { parseVoice } from "../src/lib/voice-commands";
import { placeOf } from "../src/data/author-places";
import { bookMotif, personMotif } from "../src/data/motifs";
import { ICON_NAMES } from "../src/components/ui/Icon";
import { LIVE_BOOKS } from "../src/data/live-texts";
import { ogImage } from "../src/lib/og";
import { publishRoom, subscribeRoom } from "../src/lib/room-bus";
import { guideFor } from "../src/data/dispute-guides";
import { SEED_DISPUTES as SEED_ALL } from "../src/data/disputes-seed";

import { isName } from "../src/components/study/WordPaint";

import { clientIp, network } from "../src/lib/client-ip";
import { sanitizeHtml, splitLong } from "../src/lib/text-utils";
import { countOf } from "../src/lib/count";
import { qa, sayText, sayWord, srcIndex } from "../src/lib/pronounce";
import { AVOT } from "../src/data/avot";
import { act, getRoom, openRoom, view } from "../src/lib/live-room";
import { dafExam } from "../src/lib/daf-exam";
import { creditName, feedbackText } from "../src/lib/feedback";
import { clockAt, clockText, roomClock, summaryOf, SUMMARY, CLOCK_OFF } from "../src/lib/room-signals";
import { weeklyIcs } from "../src/lib/weekly-invite";
import { KITS } from "../src/data/kits";
import { kitText } from "../src/lib/kit-text";
import { toBraille, toBrf } from "../src/lib/braille";
import { existsSync, readdirSync } from "node:fs";
import { PAINTED } from "../src/data/atlas-painted";
import { HALLS, halachaArt, MIDDOT24, mitzvaArt, PLANTS } from "../src/data/atlas-art";
import { MICRO } from "../src/data/micro";
import { MOTIF } from "../src/data/tractate-motifs";
import DAF_NOTES from "../src/data/daf-notes.json";
import SCENE_ALT from "../src/data/scene-alt.json";
import { dafQuiz } from "../src/lib/daf-quiz";
import { mapWords, windTo } from "../src/lib/map-words";

let fail = 0;
function eq(name: string, got: unknown, want: unknown) {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (!ok) fail++;
  console.log(`${ok ? "✓" : "✗"} ${name}${ok ? "" : ` — got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`}`);
}

eq("ברכות ב עמוד א", parseHebrewRef("ברכות ב עמוד א")?.urlRef, "Berakhot.2a");
eq("ברכות ב:", parseHebrewRef("ברכות ב:")?.urlRef, "Berakhot.2b");
eq("ברכות ב ע״ב", parseHebrewRef("ברכות ב ע״ב")?.urlRef, "Berakhot.2b");
eq("בבא מציעא ב", parseHebrewRef("בבא מציעא ב")?.urlRef, "Bava_Metzia.2a");
eq("שמות כ", parseHebrewRef("שמות כ")?.urlRef, "Exodus.20");
eq("תוספתא ברכות א", parseHebrewRef("תוספתא ברכות א")?.urlRef, "Tosefta_Berakhot.1");
eq("בראשית רבה א", parseHebrewRef("בראשית רבה א")?.urlRef, "Bereshit_Rabbah.1");
eq("רמב״ם הלכות שבת א", parseHebrewRef("רמב״ם הלכות שבת א")?.urlRef, "Mishneh_Torah,_Sabbath.1");
eq("הלכות תשובה ג", parseHebrewRef("הלכות תשובה ג")?.urlRef, "Mishneh_Torah,_Repentance.3");
eq("או״ח רמג", parseHebrewRef("או״ח רמג")?.urlRef, "Shulchan_Arukh,_Orach_Chayim.243");
eq("שו״ע יורה דעה א", parseHebrewRef("שו״ע יורה דעה א")?.urlRef, "Shulchan_Arukh,_Yoreh_De'ah.1");
eq("בראשית א ה", parseHebrewRef("בראשית א ה")?.urlRef, "Genesis.1.5");
eq("פרקי אבות א", parseHebrewRef("פרקי אבות א")?.urlRef, "Pirkei_Avot.1");
eq("אבות ב", parseHebrewRef("אבות ב")?.urlRef, "Pirkei_Avot.2");
eq("משנה ברכות א", parseHebrewRef("משנה ברכות א")?.urlRef, "Mishnah_Berakhot.1");
eq("ירושלמי ברכות פרק ב", parseHebrewRef("ירושלמי ברכות פרק ב")?.urlRef, "Jerusalem_Talmud_Berakhot.2");
eq("שמואל א ג", parseHebrewRef("שמואל א ג")?.urlRef, "I_Samuel.3");
eq("תהילים קיט", parseHebrewRef("תהילים קיט")?.urlRef, "Psalms.119");
eq("פאה ב (משנה)", parseHebrewRef("פאה ב")?.urlRef, "Mishnah_Peah.2");
eq("Berakhot 2a", parseHebrewRef("Berakhot 2a")?.urlRef, "Berakhot.2a");
eq("שבת ע״א", parseHebrewRef("שבת ע״א")?.urlRef, "Shabbat.71a");
eq("תמיד ב (לא קיים)", parseHebrewRef("תמיד ב")?.urlRef, "Mishnah_Tamid.2");
eq("שבת ק", parseHebrewRef("שבת קנח")?.urlRef, undefined);
eq("gematria 15", toHebrewNumeral(15), "ט״ו");
eq("gematria 119", toHebrewNumeral(119), "קי״ט");
eq("gematria 1", toHebrewNumeral(1), "א׳");
eq("from קיט", fromHebrewNumeral("קי״ט"), 119);
eq("parseUrlRef Daf Yomi", parseUrlRef("Berakhot.2")?.base, "Berakhot.2a");
eq("parseUrlRef range", parseUrlRef("Genesis.1.1-6.8"), { title: "Genesis", book: findBook("Genesis"), section: "1", focus: [1], base: "Genesis.1" });
eq("heRef", heRefFromUrl("Bava_Metzia.2a"), "בבא מציעא ב׳ ע״א");
eq("amudim berakhot", listAmudim(findBook("Berakhot")!).length, 125);
eq("amudim tamid first", listAmudim(findBook("Tamid")!)[0], "25b");
eq("books count", BOOKS.length, 39 + 63 + 37 + 39 + 61 + 10 + 84 + 4 + 216);
eq("tosefta books", BOOKS.filter((b) => b.corpus === "TOSEFTA").length, 61);
eq("midrash rabbah books", BOOKS.filter((b) => b.corpus === "MIDRASH" && / Rabbah$/.test(b.en)).length, 10);
eq("devarim rabbah no empty parashot", BOOKS.find((b) => b.en === "Devarim Rabbah")?.chapters, 11);
eq("every book named", BOOKS.filter((b) => !b.en || !b.he || !(b.chapters ?? 1)).length, 0);

// השוואת נוסחים
const kaufmann = "<small>א</small> מֵאֵמָּתַי קוֹרִין אֶת שְׁמַע בַּעֲרָבִים?";
const vilna = "מאימתי קורין את שמע בערבית.";
const show = (d: ReturnType<typeof diffWords>) => d.parts.map((p) => (p.op === "same" ? "" : p.op === "del" ? "-" : "+") + p.text).join("|");
eq("diff letters", show(diffWords(vilna, kaufmann, "letters")), "-מאימתי|+מֵאֵמָּתַי|קורין את שמע|-בערבית.|+בַּעֲרָבִים?");
eq("diff loose (plene)", show(diffWords(vilna, kaufmann, "loose")), "מאימתי קורין את שמע|-בערבית.|+בַּעֲרָבִים?");
eq("diff exact differs everywhere", diffWords(vilna, kaufmann, "exact").similarity, 0);
eq("diff identical", diffWords("<b>אבג</b> דהו", "אבג דהו", "exact").changed, false);
eq("diff side B keeps B spelling", diffWords(vilna, kaufmann, "loose").parts[0].textB, "מֵאֵמָּתַי קוֹרִין אֶת שְׁמַע");
eq("parasha marker ignored", compareKey("{פ}", "letters"), "");
eq("paseq + thinsp split", diffWords("יְהֹוָ֧ה&thinsp;׀&thinsp;אֶת־פַּרְעֹה", "יהוה את פרעה", "letters").changed, false);

// ציטוטים מילה במילה
eq("quote fragments", quoteFragments('הרמב״ן: "והאויר יקרא רוח"... "וסמך הרוח לאלהים, בעבור"; "מילה"'), ["והאויר יקרא רוח", "וסמך הרוח לאלהים, בעבור"]);
eq("quote fragments split by ellipsis", quoteFragments('"חמשה הן הנקראים מינים... כל אחד מחמשה אלו הוא מין"'), ["חמשה הן הנקראים מינים", "כל אחד מחמשה אלו הוא מין"]);
eq("next sibling", nextSibling("Rashi on Genesis 1:26:1"), "Rashi on Genesis 1:26:2");
eq("next sibling none", nextSibling("Bava Metzia 37a"), null);

// "שאל" — ניתוח שאלה חופשית
const q1 = parseQuestion("מה אומר רש״י על בראשית א ג?");
eq("ask: commentator", q1.commentators.map((c) => c.en), ["Rashi"]);
eq("ask: ref+segment", (({ urlRef, segment }) => ({ urlRef, segment }))(findRef(q1)!), { urlRef: "Genesis.1", segment: 3 });
eq("ask: prefixed book", findRef(parseQuestion("מה דעת התוספות בברכות ב עמוד א"))?.urlRef, "Berakhot.2a");
eq("ask: two commentators + prefix", parseQuestion("רמב״ן ולרש״י").commentators.map((c) => c.en), ["Ramban", "Rashi"]);
eq("ask: book word inside sentence is not a ref", findRef(parseQuestion("הדלקת נר שבת")), null);
eq("ask: bare book is a ref", findRef(parseQuestion("שבת"))?.bare, true);
const q2 = parseQuestion("מי היה רבי עקיבא");
eq("ask: content words", contentTokens(q2), ["רבי", "עקיבא"]);
const fakeD = { topic: "קריאת שמע של ערבית", question: "מאימתי", positions: [{ label: "", summary: "רבי אליעזר", holders: [] }], nafkaMina: "", halakha: null } as unknown as DisputeDTO;
eq("ask: dispute score", scoreDispute(fakeD, ["קריאת", "שמע"]) > 0, true);
eq("ask: weak word alone doesn't match", scoreDispute(fakeD, ["רבי", "עקיבא"]), 0);

// שלב 11: פרק:פסוק, אנגלית, לימוד יומי, עזרים
eq("ask: chapter:verse", (({ urlRef, segment }) => ({ urlRef, segment }))(findRef(parseQuestion("מה אומר רש״י על בראשית א:ג"))!), { urlRef: "Genesis.1", segment: 3 });
eq("ask: english ref", (({ urlRef, segment }) => ({ urlRef, segment }))(findRef(parseQuestion("Genesis 1:3"))!), { urlRef: "Genesis.1", segment: 3 });
eq("ask: daf yomi intent", specialIntent("מה הדף היומי היום?"), { kind: "daily", titleEn: "Daf Yomi", label: "הדף היומי" });
eq("ask: parasha intent", specialIntent("פרשת השבוע")?.kind, "daily");
eq("ask: random intent", specialIntent("הפתע אותי"), { kind: "random" });
eq("ask: no intent", specialIntent("רש״י על בראשית"), null);
eq("ask: noun tanakh", segmentNoun("Genesis.1"), "פסוק");
eq("ask: noun mishnah", segmentNoun("Mishnah_Berakhot.1"), "משנה");
eq("words", countWords(["<b>בראשית</b> ברא", "אלהים"]), 3);
eq("reading minutes min 1", readingMinutes(10), 1);
eq("reading minutes", readingMinutes(900), 10);
eq("item of day stable", itemOfDay([1, 2, 3], new Date(2026, 11, 6, 1)) === itemOfDay([1, 2, 3], new Date(2026, 11, 6, 23)), true);
eq("item of day changes", itemOfDay([1, 2, 3], new Date(2026, 11, 6)) !== itemOfDay([1, 2, 3], new Date(2026, 11, 7)), true);
eq("item of day empty", itemOfDay([]), null);
eq("day number", localDayNumber(new Date(1970, 0, 2)), 1);
const ru = randomUnit(() => 0);
eq("random unit valid", !!parseUrlRef(ru)?.book, true);
eq("random unit last", !!parseUrlRef(randomUnit(() => 0.9999))?.book, true);
eq("greeting", [greeting(7), greeting(13), greeting(19), greeting(2)], ["בוקר טוב", "צהריים טובים", "ערב טוב", "לילה טוב"]);

// --- שלב 12: כלי לשון, מילון, מחלוקות, הישגים, שאל ---
eq("gematria standard", gematria("שלום"), 376);
eq("gematria finals", gematria("ך"), 20);
eq("gematria with nikud", gematria("שָׁלוֹם"), 376);
eq("gematria small", gematria("אמת", "small"), 9);
eq("gematria ordinal", gematria("אמת", "ordinal"), 36);
eq("atbash", atbash("אבג"), "תשר");
eq("atbash finals", atbash("ם"), "י");
eq("albam", albam("אבכ"), "למת");
eq("albam roundtrip", albam(albam("שלום")), "שלומ");
eq("transliterate bereshit", transliterate("בְּרֵאשִׁית בָּרָא אֱלֹהִים"), "bereshit bara elohim");
eq("transliterate shalom", transliterate("שָׁלוֹם"), "shalom");
eq("text counts", textCounts("בְּרֵאשִׁית בָּרָא"), { words: 2, letters: 9, chars: 9 });
eq("halacha hebrew date", halachaDate(new Date(2026, 11, 24)), "יום חמישי, י״ד בטבת תשפ״ז");
eq("hebrew date", hebrewDateParts(new Date(2026, 11, 6))?.text, "כ״ו בכסלו תשפ״ז");
eq("omer day 1 (16 Nisan 5786)", omerDay(new Date(2026, 3, 3)), 1);
eq("omer day 49", omerDay(new Date(2026, 4, 21)), 49);
eq("omer none (Shavuot)", omerDay(new Date(2026, 4, 22)), null);
eq("omer none (Kislev)", omerDay(new Date(2026, 11, 6)), null);
eq("omer text 23", omerText(23), "היום שלשה ועשרים יום, שהם שלשה שבועות ושני ימים לעומר");
eq("omer text 7", omerText(7), "היום שבעה ימים, שהם שבוע אחד לעומר");
eq("omer text 11", omerText(11), "היום אחד עשר יום, שהם שבוע אחד וארבעה ימים לעומר");
eq("omer sefira 1", omerSefira(1), "חסד שבחסד");
eq("omer sefira 33", omerSefira(33), "הוד שבהוד");
eq("edit distance", editDistance("ברשית", "בראשית"), 1);
eq("suggest books", suggestBooks("ברשית")[0]?.he, "בראשית");
eq("suggest books exact → none", suggestBooks("בראשית").length, 0);
eq("suggest books short → none", suggestBooks("אב").length, 0);
eq("book fact bavli", bookFact(findBook("Berakhot")!), "מדף ב׳ עד דף ס״ד — 125 עמודים");
eq("book fact tanakh", bookFact(findBook("Genesis")!), "50 פרקים");
eq("glossary exact abbr", glossaryExact("קו")?.meaning, "קל וחומר");
eq("glossary exact gershayim", glossaryExact("ק״ו")?.term, "ק״ו");
eq("glossary search prefix", searchGlossary("איבעיא")[0]?.term, "איבעיא להו");
eq("glossary kind filter", searchGlossary("", "aramaic").every((g) => g.kind === "aramaic"), true);
eq("tool intent gematria", toolIntent("גימטריה של שלום"), { kind: "gematria", text: "שלום" });
eq("tool intent gematria 2", toolIntent("מה הגימטריה של אמת?"), { kind: "gematria", text: "אמת" });
eq("tool intent gematria suffix", toolIntent("משיח בגימטריה"), { kind: "gematria", text: "משיח" });
eq("tool intent date", toolIntent("מה התאריך העברי היום")?.kind, "date");
eq("tool intent omer", toolIntent("ספירת העומר")?.kind, "omer");
eq("tool intent count", toolIntent("כמה דפים יש בברכות"), { kind: "count", book: "ברכות" });
eq("tool intent none", toolIntent("מה אומר רש״י על בראשית א א"), null);
const mk = (id: string, book: string, slugs: string[][]): DisputeDTO =>
  ({ id, ref: `${book}.2a`, segment: 1, anchorText: null, corpus: "BAVLI", book, bookHe: book, heRef: `${book} ב.`, topic: `נושא ${id}`, question: "שאלה", nafkaMina: "נ״מ", halakha: id === "a" ? "כשיטה א" : null, origin: "SEED", credit: null, createdAt: "2026-01-0" + (id === "a" ? "1" : "2") + "T00:00:00.000Z",
    positions: slugs.map((hs, i) => ({ id: `${id}${i}`, order: i, label: `שיטה ${i}`, summary: "סיכום, עם פסיק", holders: hs.map((s) => ({ slug: s, nameHe: s, era: "RISHONIM", quote: "", sourceRef: "", dibur: null })) })) }) as unknown as DisputeDTO;
const da = mk("a", "Berakhot", [["Rashi"], ["Tosafot"]]);
const db = mk("b", "Berakhot", [["Rashi"], ["Rashba"]]);
const dc = mk("c", "Shabbat", [["Ramban"], ["Ritva"]]);
eq("similar disputes", similarDisputes(da, [da, db, dc]).map((x) => x.id), ["b"]);
eq("discussion questions", discussionQuestions(da).length >= 4, true);
eq("discussion questions mention holders", discussionQuestions(da)[0].includes("Rashi") && discussionQuestions(da)[0].includes("Tosafot"), true);
const csv = disputesToCsv([da]);
eq("csv rows", csv.split("\n").length, 3);
eq("csv quoting", csv.includes('"סיכום, עם פסיק"'), true);
const rss = disputesToRss([da, dc], "https://x.test");
eq("rss items", (rss.match(/<item>/g) ?? []).length, 2);
eq("rss link", rss.includes("<link>https://x.test/disputes/a</link>"), true);
eq("best streak", bestStreak(["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-05", "2026-12-06"]), 3);
eq("best streak month boundary", bestStreak(["2026-11-30", "2026-12-01"]), 2);
eq("best streak empty", bestStreak([]), 0);
const st = { refs: {}, minutes: { "2026-12-06": 10, "2026-12-01": 5, "2026-11-29": 20 }, segments: { "2026-12-06": 6, "2026-12-01": 4, "2026-11-29": 5 } };
eq("week summary", weekSummary(st, "2026-12-06"), { minutes: 15, segments: 10, days: 2, prevMinutes: 20, prevSegments: 5, change: 100 });
const ach = achievements({ stats: st, days: ["2026-12-05", "2026-12-06"], bookmarks: 5, notes: 0 });
eq("achievements first", ach.find((a) => a.id === "first")?.done, true);
eq("achievements bookmark", ach.find((a) => a.id === "bookmark")?.done, true);
eq("achievements streak7 progress", Math.round((ach.find((a) => a.id === "streak7")?.progress ?? 0) * 7), 2);

// --- 12ב ---
const jer = CITIES.find((c) => c.id === "jerusalem")!;
const dec = shabbatTimes(new Date(2026, 11, 11), jer);
eq("zmanim jerusalem dec sunset", fmtTime(dec.sunsetFri, jer.tz), "16:35");
eq("zmanim jerusalem candles 40 min", fmtTime(dec.candles, jer.tz), "15:55");
eq("zmanim havdalah after sunset+24h", (dec.havdalah!.getTime() - dec.sunsetFri!.getTime()) / 3600000 > 24, true);
const jun = shabbatTimes(new Date(2026, 5, 19), jer);
eq("zmanim jerusalem june sunset range", ["19:4", "19:5"].some((x) => fmtTime(jun.sunsetFri, jer.tz).startsWith(x)), true);
eq("zmanim custom offset", (dec.sunsetFri!.getTime() - shabbatTimes(new Date(2026, 11, 11), jer, 18).candles!.getTime()) / 60000, 18);
eq("next friday from sunday", nextFriday(new Date(2026, 11, 6)).getDate(), 11);
eq("next friday from friday", nextFriday(new Date(2026, 11, 11)).getDate(), 11);
eq("cities count", CITIES.length >= 15, true);
eq("divine name hey", applyDivineName("וַיֹּאמֶר יְהוָה אֶל", "hey"), "וַיֹּאמֶר ה׳ אֶל");
eq("divine name dalet", applyDivineName("ברוך יהוה", "dalet"), "ברוך ד׳");
eq("divine name plain", applyDivineName("ברוך יהוה", "plain"), "ברוך יהוה");
eq("divine name not inside word", applyDivineName("יהוהא", "hey"), "יהוהא");
const pairs = pairStats([da, db, dc]);
eq("pair stats rashi-tosafot", pairs.find((x) => x.a === "Rashi" && x.b === "Tosafot"), { a: "Rashi", b: "Tosafot", aHe: "Rashi", bHe: "Tosafot", together: 1, disagree: 1 });
eq("pair stats count", pairs.length, 3);
const cst = commentatorStats([da, db, dc]);
eq("commentator stats rashi", cst[0], { slug: "Rashi", nameHe: "Rashi", disputes: 2, opponents: 2, alone: 2 });
eq("rivals of rashi", rivalsOf("Rashi", pairs).map((r) => r.slug).sort(), ["Rashba", "Tosafot"]);
eq("rivals none", rivalsOf("Nobody", pairs), []);
eq("tool intent shabbat", toolIntent("מתי נכנסת שבת")?.kind, "shabbat");
eq("tool intent candles", toolIntent("זמני הדלקת נרות")?.kind, "shabbat");
eq("stats csv", statsToCsv(st), "date,minutes,segments\r\n2026-11-29,20,5\r\n2026-12-01,5,4\r\n2026-12-06,10,6\r\n");
eq("env warnings prod", envWarnings({ NODE_ENV: "production", DATABASE_URL: "x" }).length, 2);
eq("env warnings dev ok", envWarnings({ NODE_ENV: "development", DATABASE_URL: "x" }), []);
eq("env warnings short pass", envWarnings({ NODE_ENV: "production", DATABASE_URL: "x", ADMIN_PASSWORD: "abc", NEXT_PUBLIC_SITE_URL: "y" }).length, 1);
eq("extract links", extractLinks('<a href="/a">x</a><a class="b" href="/b?x=1&amp;y=2#h">y</a><a href="https://e.com">z</a><a href="//cdn">w</a>'), ["/a", "/b?x=1&y=2"]);
eq("sitemap paths", sitemapPaths("<loc>http://x.test</loc><loc>https://y.org/library?a=1</loc><loc>bad</loc>"), ["/", "/library?a=1"]);
{
  const ids = STORIES.map((s) => s.id);
  const base = Date.parse("2026-12-24T12:00:00Z");
  const start = Math.ceil(base / 86_400_000 / ids.length) * ids.length;
  const cycle = ids.map((_, k) => storyOfDay(new Date((start + k) * 86_400_000).toISOString().slice(0, 10)).id);
  eq("story of day: full cycle", new Set(cycle).size, ids.length);
  const ws = wordSearch(["משה", "אהרן", "מרים"], 8, "t", true);
  eq("word search letters", Object.entries(ws.cells).every(([w, at]) => at.map(([y, x]) => ws.grid[y][x]).join("") === w) && Object.keys(ws.cells).length === 3, true);
  const c = cloze("בְּרֵאשִׁית בָּרָא אֱלֹהִים אֵת הַשָּׁמַיִם וְאֵת הָאָרֶץ", 2, rng("a"));
  eq("cloze blanks", c.parts.filter((p) => p === null).length, c.missing.length);
  eq("soft name", softName("וַיֹּאמֶר יְהוָה אֶל־מֹשֶׁה"), "וַיֹּאמֶר ה׳ אֶל־מֹשֶׁה");
  eq("soft name after maqaf", softName("דְּבַר־יְהֹוָה אֶל־יְהוּדָה"), "דְּבַר־ה׳ אֶל־יְהוּדָה");
  eq("no full name on print pages", [...Object.values(KIDS), ...KID_HOLIDAYS.map((h) => h.kid)].filter((k) => /(^|[^א-ת])[ולבכמש]?יהוה([^א-ת]|$)/.test(softName(String(k.v[3])).replace(/[\u05b0-\u05bd\u05bf-\u05c7]/g, ""))).length, 0);
  eq("who said", whoSaid("וַיֹּאמֶר שָׁאוּל אֶל־דָּוִד לֵךְ וַיהוָה יִהְיֶה עִמָּךְ")?.to, "דוד");
  eq("who said: stops at reply", bareWord(whoSaid("וַיֹּאמֶר יִשְׂרָאֵל אֶל־יוֹסֵף לְכָה וְאֶשְׁלָחֲךָ אֲלֵיהֶם וַיֹּאמֶר לוֹ הִנֵּנִי")?.quote ?? ""), "לכהואשלחךאליהם");
  eq("kids: 54 parashot", Object.values(KIDS).every((k) => k.q.length === 4 && k.w.length === 6 && k.mo.length === 3) && Object.keys(KIDS).length, 54);
  // בשערים האלה חלק מהפריטים הם הסבר מעשי בלי ציטוט
  const NO_VERSE = new Set(["chanuka-nights", "tu", "months", "avot-shabbat", "seasons-family", "birth"]);
  eq("gates: unique ids and titles", [new Set(GATES.map((g) => g.id)).size, new Set(GATES.map((g) => g.t)).size, GATES.length >= 107], [GATES.length, GATES.length, true]);
  eq("gates: verses present", GATES.every((g) => g.parts.every((p) => p.items.every((x) => (x.v || g.src || g.id === "seder" || g.plain || NO_VERSE.has(g.id)) && x.x))), true);
  eq("parasha: double, holiday, tishri", [shabbatParasha(utc("2025-05-03")), shabbatParasha(utc("2024-04-27")), shabbatParasha(utc("2024-10-05"))], [[27, 28], [], [53]]);
  eq("hebrew birthday: adar in leap year", [hdate(mitzvah("2014-03-10", false, false).day).m, hdate(mitzvah("2014-02-10", false, false).day).m], ["Adar II", "Adar I"]);
  eq("every parasha once a year", Array.from({ length: 20 }, (_, k) => { const s: number[] = []; let d = plus(roshHashana(5780 + k), 22); while (d.getUTCDay() !== 6) d = plus(d, 1); for (const e = plus(roshHashana(5781 + k), 22); d < e; d = plus(d, 7)) s.push(...shabbatParasha(d)); return s.join() === Array.from({ length: 53 }, (_, i) => i + 1).join(); }).every(Boolean), true);
  eq("families: tree complete", FAMILIES.every((f) => { const n = (xs: ReturnType<typeof tree>): number => xs.reduce((a, x) => a + 1 + n(x.kids), 0); return n(tree(f.people)) === f.people.length; }), true);
  eq("holiday dates 5787", ["purim", "pesach", "tisha-beav", "chanukah"].map((id) => isoOf(holidayDate(id, "2026-12-24"))), ["2027-03-23", "2027-04-22", "2027-08-12", "2027-12-25"]);
  eq("tisha beav postponed", isoOf(holidayDate("tisha-beav", "2022-07-01")), "2022-08-07");
  eq("omer: 49 days, last is seven weeks", [OMER.length, OMER[48].m, OMER[32].d], [49, "מלכות שבמלכות", "י\"ח אייר"]);
  eq("psalm 119 letters", "אבגדהוזחטיכלמנסעפצקרשת".split("").every((c, i) => PS119.slice(i * 8, i * 8 + 8).every((v) => v.replace(/[^א-ת]/g, "")[0] === c)), true);
  eq("fast dates", [isoOf(nextFast("gedaliah", "2026-09-10")), isoOf(nextFast("esther", "2024-03-01")), isoOf(nextFast("tamuz", "2022-07-01"))], ["2026-09-14", "2024-03-21", "2022-07-17"]);
  eq("mitzvot: 613, verses are in the Torah", [MITZVOT.filter((m) => m.k === "p").length, MITZVOT.filter((m) => m.k === "n").length, MITZVOT.every((m) => m.t && !/[.]\S|--/.test(m.t))], [248, 365, true]);
  eq("prayer notes", [prayerNotes({ y: 5787, m: "Tishri", d: 22 })[0], prayerNotes({ y: 5787, m: "Heshvan", d: 7 })[1], prayerNotes({ y: 5787, m: "Nisan", d: 15 })[1], prayerNotes({ y: 5787, m: "Tevet", d: 1 }).length], ["מוריד הטל", "ברך עלינו", "ברכנו", 3]);
  eq("omer day", [omerToday("2027-04-22"), omerToday("2027-04-23"), omerToday("2027-06-10"), omerToday("2027-06-11")], [0, 1, 49, null]);
  eq("shulchan arukh topics end", SA.map((b) => b.t[b.t.length - 1][2]), [697, 402, 178, 427]);
  eq("siyum shares are even", shareOut([["א", 5], ["ב", 3]], 3).map((p) => p.map((x) => `${x.he}${x.from}-${x.to}`).join()), ["א1-2", "א3-5", "ב1-3"]);
  eq("review plan", [reviewPlan([1, 2, 3, 4], "2027-01-01", "2027-01-04").map((d) => d.units.length), reviewPlan([1, 2], "2027-01-01", "2027-01-08").length, reviewPlan([1], "2027-01-02", "2027-01-02").length], [[2, 2, 0], 3, 0]);
  {
    const days = ["gn-bereshit", "gn-vayetze", "nu-balak", "dt-vezot-haberacha"].map((f) => JSON.parse(fs.readFileSync(`content/chok/${f}.json`, "utf8")).days);
    eq("chok: verses per day", days.map((d) => d.slice(0, 5).map((x: { torah: { v: unknown[] } }) => x.torah.v.length)), days.map((_, i) => (i === 3 ? days[3].slice(0, 5).map((x: { torah: { v: unknown[] } }) => x.torah.v.length) : [6, 4, 5, 6, 5])));
    eq("chok: documented places", [days[1][0].ketu.v[0].slice(0, 2), days[2][3].ketu.v[0].slice(0, 2), days[2][0].mish.t, days[2][0].mish.c], [[6, 17], [91, 8], "Sheviit", 7]);
    const c = choices(Array.from({ length: 9 }, (_, i) => ({ q: "q" + i, a: "a" + i })), 5, "x");
    eq("choices", [c.length, c.every((x) => new Set(x.o).size === 4 && x.o.includes(x.a))], [5, true]);
    eq("bingo", [bingo(["a", "b"], 2, "x").length, bingo(Array.from({ length: 20 }, (_, i) => String(i)), 3, "x").map((b) => new Set(b).size)], [0, [16, 16, 16]]);
  }
  eq("measures", [measure("length", 1, 24, 0), measure("length", 1, 48_000, 0), measure("length", 1, 24, 1), measure("volume", 1, 1.5, 0), measure("volume", 40, 144, 0)], ["48 ס״מ", "960 מטר", "57.6 ס״מ", "86.4 סמ״ק", "332 ליטר"]);
  eq("world: 4 languages", ["en", "fr", "es", "ru"].map((l) => { const d = JSON.parse(fs.readFileSync(`src/data/world/${l}.json`, "utf8")); return [d.parashot.length, d.bless.length, d.verses.length, d.city.length]; }), Array(4).fill([54, 8, 6, 10]));
  eq("maps: every label inside", ALL_MAPS.flatMap((m) => { const d = drawMap(m); if (d.marks.length !== m.p.length) return [m.id]; return d.marks.filter((k) => k.x < 0 || k.y < 0 || k.x > d.w || k.y > d.h).map((k) => k.t); }), []);
  eq("drawings: 39 melachot", MELACHOT.filter((t) => !GATE_ART[t]), []);
  eq("sages", [SAGE_LIST.length, new Set(SAGE_LIST.map((s) => s[0])).size], [81, 81]);
  eq("teamim", readVerse("בְּרֵאשִׁ֖ית בָּרָ֣א אֱלֹהִ֑ים אֵ֥ת הַשָּׁמַ֖יִם וְאֵ֥ת הָאָֽרֶץ׃").map((x) => x.t?.a), ["טיפחא", "מונח", "אתנחתא", "מרכא", "טיפחא", "מרכא", "סוף פסוק"]);
  eq("yahrzeit", [yahrzeits("2020-01-01", false, "2026-01-01", 2).days.length, yahrzeits("2020-01-01", false, "2026-01-01", 1).ask, yahrzeits("2022-03-10", false, "2026-01-01", 1).ask], [2, false, true]);
  eq("melachot: 39", GATES.find((g) => g.id === "melachot")?.parts.reduce((n, p) => n + p.items.length, 0), 39);
  eq("kid art exists", [...Object.values(KIDS), ...KID_HOLIDAYS.map((h) => h.kid)].flatMap((k) => k.mo).filter((m) => !ART[m]), []);
}
{
  const oc = JSON.parse(gunzipSync(readFileSync("content/halacha/oc.json.gz")).toString("utf8")) as Record<string, string[]>;
  eq("orach chayim simanim", Object.keys(oc).length, 697);
  eq("minhagim have a source", MINHAGIM.filter((m) => !oc[m[4]]?.[m[5] - 1]).length, 0);
  eq("haggadah notes match parts", HAGGADAH.length, LIVE_BOOKS.find((b) => b.id === "haggadah")!.parts.length);
  eq("prep for every holiday", HOLIDAYS.filter((h) => !PREP[h.id]).length, 0);
}
eq("stam: only the special verses", [isStam("Deuteronomy.6", 4), isStam("Deuteronomy.6", 10), isStam("Exodus.15", 19), isStam("Exodus.20", 1), isStam("Genesis.1", 1)], [true, false, true, false, false]);
eq("stam: letters only", lettersOnly("שְׁמַ֖<big>ע</big> כׇּל־לְבָבְךָ֥׃"), "שמ<big>ע</big> כל לבבך");
eq("changelog newest first", CHANGELOG[0].version, "13לד");
{
  const hy = JSON.parse(readFileSync("src/data/halacha-year.json", "utf8")) as { months: { days: { date: string }[] }[] }, days = hy.months.flatMap((m) => m.days);
  eq("halacha year: every day once, in order", [days.length, days.filter((x, i) => i && Date.parse(x.date) - Date.parse(days[i - 1].date) !== 86_400_000).length], [385, 0]);
  const p = JSON.parse(readFileSync("content/library/pdfs.json", "utf8")) as { files: Record<string, number>; word: Record<string, number>; parashot: Record<string, string> }, names = Object.values(p.parashot);
  eq("every parasha has PDF and Word", [names.length, names.filter((n) => !p.files[n] || !p.word[n]).length], [54, 0]);
}
{
  const o = openRoom("vote", "x")!, r = getRoom(o.code)!, me = "aaaaaaaaaaaa";
  eq("live: only host asks", act(r, { a: "ask", me, t: "q", o: ["1", "2"], ok: 1 }) !== null, true);
  eq("live: ask", act(r, { a: "ask", host: o.host, t: "q", o: ["1", "2"], ok: 1 }), null);
  act(r, { a: "vote", me, i: 0, n: 1 }); act(r, { a: "vote", me, i: 1, n: 1 });
  eq("live: one vote each, answer hidden", [view(r, me, false).ask!.total, view(r, me, false).ask!.ok, view(r, me, false).ask!.counts], [1, null, null]);
  act(r, { a: "show", host: o.host });
  eq("live: shown", [view(r, me, false).ask!.ok, view(r, me, false).ask!.counts], [1, [0, 1]]);
  eq("live: closed after show", act(r, { a: "vote", me, i: 0, n: 1 }) !== null, true);
  eq("live: expires", getRoom(o.code, Date.now() + 4 * 3600_000), null);
  const p = openRoom("psalms", "")!, q = getRoom(p.code)!;
  act(q, { a: "claim", me, name: "א", n: 23 });
  eq("live: claimed psalm is taken", act(q, { a: "claim", me: "bbbbbbbbbbbb", name: "ב", n: 23 }), "המזמור כבר נלקח");
  eq("live: others cannot drop", act(q, { a: "drop", me: "bbbbbbbbbbbb", n: 23 }) !== null, true);
}
eq("kits: every source exists", KITS.flatMap((k) => k.l.map((m) => m[1])).filter((r) => { const t = kitText(r), n = r.match(/\.(\d+)-(\d+)$/); return !t || (n && t.v.length !== Number(n[2]) - Number(n[1]) + 1); }), []);
eq("feedback credit only from last line", [creditName(feedbackText("/x", "לפרסום בתודות: דני\nעוד", "")), creditName(feedbackText("/x", "טוב", "רות"))], [null, "רות"]);
{
  const c = roomClock([{ text: clockText(2, ["א", "ב"]), at: 0 }])!;
  eq("room clock turns", [clockAt(c, 1000).who, clockAt(c, 121_000), clockAt(c, 241_000).over], ["א", { who: "ב", left: 119, over: false }, true]);
  eq("room clock stops", roomClock([{ text: clockText(2, ["א"]), at: 0 }, { text: CLOCK_OFF, at: 5 }]), null);
  eq("room summary per page", summaryOf([{ name: "א", text: SUMMARY + "x", urlRef: "A.1" }, { name: "ב", text: SUMMARY + "y", urlRef: "A.2" }], "A.1")?.text, "x");
  const ics = weeklyIcs({ what: "אבות, ב", day: 2, time: "20:00", min: 45, place: "", from: "" }, new Date(2026, 11, 27, 12));
  eq("weekly ics next tuesday", [ics.includes("DTSTART:20261229T200000"), ics.includes("DTEND:20261229T204500"), ics.includes("אבות\\, ב")], [true, true, true]);
}
eq("softName covers prefixed name with meteg", softName("לַֽיהֹוָה֙ וַיהֹוָ֞ה"), "לַֽה׳ וַה׳");
eq("daf exam: speaker cut from text", dafExam(["אמר רבא המתפלל צריך שיכוין את לבו לשמים כל היום כולו. מאי טעמא דכתיב"], "x").who[0]?.a, "רבא");
eq("braille: letters, dagesh and sin", toBraille("שָׁלוֹם בְּ שׂ"), "⠩⠇⠺⠍ ⠃ ⠱");
eq("braille: vowels", toBraille("שָׁלוֹם", true), "⠩⠣⠇⠕⠍");
eq("braille: numbers", toBraille("613"), "⠼⠋⠁⠉");
eq("braille: brf ascii", toBrf(toBraille("אבג")), "AVG\r\n");
eq("say: Name and abbreviations", [sayWord("יְהוָה"), sayWord("הקב\"ה,"), sayWord("ולרש״י"), sayWord("שלום")], ["הַשֵּׁם", "הַקָּדוֹשׁ בָּרוּךְ הוּא,", "וְלְרָשִׁי", "שלום"]);
{ const t = "אמר ר׳ מאיר", x = sayText(t); eq("say: spoken place maps to source word", srcIndex(x.at, x.text.indexOf("מאיר")), t.indexOf("מאיר")); }
eq("say: question and answer", qa("מאי טעמא? דכתיב כך. מנא לן?").map((p) => p.q), [true, false, true]);
eq("avot: notes per chapter", AVOT.map((c) => c.length), [18, 16, 18, 22, 23, 11]);
eq("readable halacha same siman", readableHalachaRef("שולחן ערוך, אורח חיים ש״א:א׳-ג׳"), "שולחן ערוך, אורח חיים, סימן ש״א סעיפים א׳ עד ג׳");
eq("readable halacha two simanim", readableHalachaRef("שולחן ערוך, אורח חיים ש״ג:כ״ז-ש״ד:ב׳"), "שולחן ערוך, אורח חיים, סימן ש״ג סעיף כ״ז עד סימן ש״ד סעיף ב׳");
eq("readable mishnah", readableHalachaRef("משנה נגעים י״א:ג׳-ד׳"), "משנה נגעים, פרק י״א משניות ג׳ עד ד׳");
eq("readable ref untouched", ["תמורה ד׳", "ישעיהו י״א (345)", "הלכות עדות י״א-י״ג"].map(readableHalachaRef), ["תמורה ד׳", "ישעיהו י״א (345)", "הלכות עדות י״א-י״ג"]);
eq("book fact single chapter", bookFact(findBook("Obadiah")!), "פרק אחד");
eq("changelog links internal", CHANGELOG.every((e) => e.items.every((i) => !i.href || i.href.startsWith("/"))), true);

// --- 12ג ---
eq("parashot count", PARASHOT.length, 54);
eq("parasha of gen 12:1", parashaOf("Genesis", 12, 1)?.he, "לך לך");
eq("parasha of gen 1:1", parashaOf("Genesis", 1)?.he, "בראשית");
eq("parasha of deut 34:12", parashaOf("Deuteronomy", 34, 12)?.he, "וזאת הברכה");
eq("parashot in gen 6", parashotInChapter("Genesis", 6).map((p) => p.he), ["בראשית", "נח"]);
eq("find parasha", findParasha("מה בפרשת לך לך")?.start, [12, 1]);
eq("find parasha needs word", findParasha("שמות"), null);
eq("find parasha weekly", findParasha("פרשת השבוע"), null);
eq("parashot contiguous", PARASHOT.every((p, i) => {
  const n = PARASHOT[i + 1];
  return !n || n.book !== p.book || n.start[0] > p.end[0] || (n.start[0] === p.end[0] && n.start[1] === p.end[1] + 1) || (n.start[1] === 1 && n.start[0] === p.end[0] + 1);
}), true);
eq("holiday refs resolve", HOLIDAYS.flatMap((h) => h.sources).filter((x) => !parseUrlRef(x.ref)?.book).map((x) => x.ref), []);
eq("find holiday chanukah", findHoliday("מה המקור של חנוכה")?.id, "chanukah");
eq("find holiday prefix", findHoliday("מה קוראים בפורים")?.id, "purim");
eq("find holiday none", findHoliday("פסוקים על שבת"), null);
const dt = dayTimes(new Date(2026, 11, 11), jer);
const order = [dt.alot, dt.sunrise, dt.shema, dt.tefila, dt.chatzot, dt.minchaGedola, dt.plag, dt.sunset, dt.tzeit].map((x) => x!.getTime());
eq("day times order", order.every((v, i) => !i || v > order[i - 1]), true);
eq("day times chatzot midpoint", Math.abs((dt.sunrise!.getTime() + dt.sunset!.getTime()) / 2 - dt.chatzot!.getTime()) < 60000, true);
eq("day times sunset matches shabbat", fmtTime(dt.sunset, jer.tz), "16:35");
const now = new Date(2026, 11, 6, 10);
const dstr = (d: Date | null) => (d ? `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}` : null);
eq("date expr tomorrow", dstr(parseDateExpr("הדף היומי מחר", now)), "2026-12-7");
eq("date expr day after", dstr(parseDateExpr("מחרתיים", now)), "2026-12-8");
eq("date expr yesterday", dstr(parseDateExpr("מה היה אתמול", now)), "2026-12-5");
eq("date expr in 3 days", dstr(parseDateExpr("בעוד 3 ימים", now)), "2026-12-9");
eq("date expr week ago", dstr(parseDateExpr("לפני שבוע", now)), "2026-11-29");
eq("date expr dd/mm", dstr(parseDateExpr("דף יומי ב-25/12", now)), "2026-12-25");
eq("date expr iso", dstr(parseDateExpr("2027-01-02", now)), "2027-1-2");
eq("date expr invalid", parseDateExpr("31/02", now), null);
eq("date expr none", parseDateExpr("הדף היומי", now), null);
eq("where written", whereWritten("איפה כתוב הוו מתונים בדין?"), "הוו מתונים בדין");
eq("where written quote", whereWritten('איפה נאמר ש"אין מקרא יוצא מידי פשוטו"'), "אין מקרא יוצא מידי פשוטו");
eq("where written single word", whereWritten("איפה כתוב שבת"), null);
eq("where written no verb", whereWritten("איפה הדף היומי"), null);
eq("brief fact", briefOf({ sections: [{ kind: "fact", title: "גימטריה", rows: [{ label: "שלום", value: "376" }] }] } as never), "גימטריה: 376");
eq("brief empty", briefOf({ sections: [] }), null);
eq("tool intent daytimes", toolIntent("מתי סוף זמן קריאת שמע")?.kind, "daytimes");
eq("tool intent daytimes 2", toolIntent("זמני היום")?.kind, "daytimes");
const dg = mk("g", "Berakhot", [["Rashi", "Ramban"], ["Tosafot"]]);
(dg.positions[0].holders[1] as { era: string }).era = "ACHARONIM";
(dg.positions[1].holders[0] as { era: string }).era = "GEONIM";
eq("era timeline order", eraTimeline(dg).map((g) => g.era), ["GEONIM", "RISHONIM", "ACHARONIM"]);
let seed = 7;
const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
for (let k = 0; k < 20; k++) {
  const q = quizQuestion([da, db, dc, dg], rnd)!;
  const d = [da, db, dc, dg].find((x) => x.id === q.disputeId)!;
  const pos = d.positions.find((p) => p.label === q.positionLabel)!;
  const holders = new Set(pos.holders.map((h) => h.slug));
  if (!q.options.some((o) => o.slug === q.answer) || q.options.filter((o) => holders.has(o.slug)).length !== 1 || new Set(q.options.map((o) => o.slug)).size !== q.options.length) {
    eq("quiz valid " + k, q, "valid");
    break;
  }
}
eq("quiz empty", quizQuestion([]), null);
eq("quiz masks names", quizQuestion([mk("m", "X", [["Rashi"], ["Tosafot"]])].map((d) => ({ ...d, positions: d.positions.map((p) => ({ ...p, summary: `לדעת ${p.holders[0].nameHe} כך` })) })), () => 0)!.summary, "לדעת … כך");
const dGen = { ...mk("p", "Genesis", [["Rashi"], ["Ramban"]]), ref: "Genesis.12", segment: 5 } as DisputeDTO;
const dGen2 = { ...dGen, id: "p2", ref: "Genesis.18", segment: 1 } as DisputeDTO;
const lech = PARASHOT.find((p) => p.he === "לך לך")!;
eq("disputes in parasha", disputesInParasha([dGen, dGen2, da], lech).map((d) => d.id), ["p"]);
const st3 = { refs: { "Genesis.1": { heRef: "בראשית א", firstAt: new Date(2026, 11, 3, 9).getTime(), completedAt: new Date(2026, 11, 3, 10).getTime() }, "Genesis.2": { heRef: "בראשית ב", firstAt: new Date(2026, 11, 3, 11).getTime() } }, minutes: { "2026-12-03": 30, "2026-11-30": 5 }, segments: { "2026-12-03": 12 }, hours: { "9": 10, "21": 25 } } as never;
eq("hour profile peak", hourProfile(st3).peak, 21);
eq("hour profile empty", hourProfile({ refs: {}, minutes: {}, segments: {} }).peak, null);
eq("studied on day", studiedOnDay(st3, "2026-12-03").map((x) => x.kind).sort(), ["completed", "started"]);
eq("studied on other day", studiedOnDay(st3, "2026-12-04"), []);
const rep = monthlyReport(st3, "2026-12");
eq("monthly report minutes", rep.includes("30"), true);
eq("monthly report excludes other month", rep.includes("2026-11-30"), false);
const plan = { id: "x", title: "t", emoji: "📖", books: [], units: ["a", "b", "c", "d", "e", "f"], perDay: 1, start: "2026-12-01", manual: { a: true, b: true }, createdAt: 0 } as never;
const pp = planProgress(plan, { refs: {}, minutes: {}, segments: {} }, "2026-12-04");
eq("plan pace", pp.pace, 0.5);
eq("plan pace eta", pp.paceEta, "2026-12-12");
eq("plan pace eta none", planProgress({ ...(plan as object), manual: {} } as never, { refs: {}, minutes: {}, segments: {} }, "2026-12-04").paceEta, null);
const hits = [{ studyRef: "Shabbat.2a", ref: "Shabbat 2a:1" }, { studyRef: "Berakhot.3a", ref: "Berakhot 3a:1" }, { studyRef: "Berakhot.2a", ref: "Berakhot 2a:1" }, { studyRef: "Genesis.1", ref: "Genesis 1:1" }];
eq("hits by book", hitsByBook(hits).map((b) => [b.en, b.n]), [["Berakhot", 2], ["Genesis", 1], ["Shabbat", 1]]);
eq("hits book order", sortHitsByBookOrder(hits).map((h) => h.studyRef), ["Genesis.1", "Berakhot.2a", "Berakhot.3a", "Shabbat.2a"]);
eq("disputes on daf both amudim", disputesOnDaf([{ ...da, ref: "Shabbat.21b" } as DisputeDTO, { ...db, ref: "Shabbat.21a" } as DisputeDTO, { ...dc, ref: "Shabbat.2a" } as DisputeDTO], "Shabbat.21a").map((d) => d.id), ["a", "b"]);
eq("disputes on daf not tanakh", disputesOnDaf([{ ...dGen, ref: "Genesis.21" } as DisputeDTO], "Genesis.21"), []);
eq("error noise", isNoise("ResizeObserver loop limit exceeded"), true);
eq("error not noise", isNoise("TypeError: x is undefined"), false);


// --- 12ה ---
{
  eq("book search: Genesis paths", bookSearchPaths("Genesis"), ["Tanakh/Torah/Genesis", "Tanakh/Prophets/Genesis", "Tanakh/Writings/Genesis"]);
  eq("book search: Midrash path kept", bookSearchPaths("Bereshit Rabbah"), ["Midrash/Aggadah/Midrash Rabbah/Bereshit Rabbah"]);
  eq("book search: Tosefta per seder", bookSearchPaths("Tosefta Shabbat")?.includes("Tosefta/Vilna Edition/Seder Moed/Tosefta Shabbat"), true);
  eq("book search: unknown book", bookSearchPaths("Nope"), null);
  eq("book search: Shulchan Arukh section", bookSearchPaths("Shulchan Arukh, Orach Chayim"), ["Halakhah/Shulchan Arukh/Shulchan Arukh, Orach Chayim"]);
}
{
  const D = 86_400_000;
  const st = { key: "Genesis.1.3", urlRef: "Genesis.1", segment: 3, heRef: "בראשית א ג", label: "ג", excerpt: "", at: 0 };
  eq("review: first after 1 day", nextReviewAt(st), D);
  eq("review: after 2 reviews → 7 days from last", nextReviewAt({ at: 0, reviews: 2, lastReview: 10 * D }), 17 * D);
  eq("review: cap at 60 days", nextReviewAt({ at: 0, reviews: 99, lastReview: 0 }), 60 * D);
  eq("due stars", dueStars({ a: st, b: { ...st, key: "b", at: 5 * D } }, 2 * D).map((x) => x.key), ["Genesis.1.3"]);
  const v1 = addVisit({}, "Genesis.1", "2026-12-01");
  eq("visit dedupe per day", addVisit(v1, "Genesis.1", "2026-12-01"), v1);
  const v2 = addVisit(addVisit(v1, "Genesis.1", "2026-12-02"), "Exodus.1", "2026-12-02");
  eq("most repeated", mostRepeated(v2), [{ urlRef: "Genesis.1", times: 2 }]);
  const gs = [
    { en: "Rashi", comments: [{ bodyHtml: "a", plain: "קצר" }] },
    { en: "Ramban", comments: [{ bodyHtml: "a", plain: "ארוך מאוד מאוד מאוד" }] },
    { en: "Sforno", comments: [{ bodyHtml: "a", plain: "בינוני מאוד" }] },
  ];
  eq("arrange: pinned first, hidden out", arrangeGroups(gs, { pinned: ["Sforno"], hidden: ["Rashi"], sort: "order" }).map((g) => g.en), ["Sforno", "Ramban"]);
  eq("arrange: by length", arrangeGroups(gs, { pinned: [], hidden: [], sort: "length" }).map((g) => g.en), ["Ramban", "Sforno", "Rashi"]);
  eq("length labels", [lengthLabel(10), lengthLabel(80), lengthLabel(400)], ["קצר", "בינוני", "ארוך"]);
  eq("strip nikud", stripNikud("בְּרֵאשִׁית בָּרָא"), "בראשית ברא");
  eq("keywords", keywordsOf("הוא סובר שהמצווה היא דווקא בלילה"), ["שהמצווה", "דווקא", "בלילה", "סובר"]);
  eq("highlight with nikud, not in tags", highlightKeywords('<b class="בלילה">בַּלַּיְלָה</b> בלילה', ["בלילה"]), '<b class="בלילה"><mark class="kw-mark">בַּלַּיְלָה</mark></b> <mark class="kw-mark">בלילה</mark>');
  eq("backup due", [backupDue(0, true, 8 * D), backupDue(5 * D, true, 8 * D), backupDue(0, false, 99 * D)], [true, false, false]);
  eq("tehillim: 30 days cover 1..150", [...new Set(TEHILLIM_MONTH.flat().map((u) => u.split(".")[1]))].length, 150);
  eq("tehillim day 1", tehillimForHebrewDay(1, 30), ["Psalms.1", "Psalms.2", "Psalms.3", "Psalms.4", "Psalms.5", "Psalms.6", "Psalms.7", "Psalms.8", "Psalms.9"]);
  eq("tehillim day 25/26 split 119", [tehillimForHebrewDay(25, 30), tehillimForHebrewDay(26, 30)], [["Psalms.119.1-96"], ["Psalms.119.97-176"]]);
  eq("tehillim 29 in short month adds day 30", tehillimForHebrewDay(29, 29).length, 11);
  eq("unit label range", unitLabel("Psalms.119.97-176"), "תהילים קי״ט, צ״ז–קע״ו");
  eq("unit href range", unitHref("Psalms.119.1-96"), "Psalms.119.1");
  eq("avot 2026: first shabbat after pesach", avotChapterForShabbat(new Date(2026, 3, 11, 12)), 1);
  eq("avot 2026: 7th shabbat cycles", avotChapterForShabbat(new Date(2026, 4, 23, 12)), 1);
  eq("avot 2026: 16th shabbat", avotChapterForShabbat(new Date(2026, 6, 25, 12)), 4);
  eq("avot out of season", [avotChapterForShabbat(new Date(2026, 11, 12, 12)), avotChapterForShabbat(new Date(2026, 8, 12, 12))], [null, null]);
  eq("next shabbat", nextShabbat(new Date(2026, 11, 7)).getDate(), 12);
  eq("bavli from today's daf", bavliFrom("Berakhot.63b").slice(0, 3), ["Berakhot.63b", "Berakhot.64a", "Shabbat.2a"]);
  eq("bavli from daf without amud", bavliFrom("Shabbat.2")[0], "Shabbat.2a");
  const ics = planToIcs({ id: "p1", title: "בדיקה, יומית", emoji: "📌", units: ["Genesis.1", "Genesis.2", "Genesis.3"], perDay: 2, start: "2026-12-07", manual: {} }, { refs: {}, minutes: {}, segments: {} } as never, "2026-12-07");
  eq("ics: 2 events, escaped comma, CRLF", [ics.split("BEGIN:VEVENT").length - 1, ics.includes("בדיקה\\, יומית"), ics.includes("\r\nDTSTART;VALUE=DATE:20261208\r\n")], [2, true, true]);
  eq("word count question", wordCountQuestion("כמה פעמים מופיעה המילה שלום בתנ״ך?"), { word: "שלום", corpus: "TANAKH", where: "בתנ״ך" });
  eq("word count question no corpus", wordCountQuestion("כמה פעמים כתוב אהבה")?.corpus, null);
  eq("halakha question", [halakhaQuestion("מה ההלכה בברכת המזון"), halakhaQuestion("מה הדין לגבי מוקצה?"), halakhaQuestion("מה אומר רש״י")], ["ברכת המזון", "מוקצה", null]);
  eq("diff report", diffReport("בראשית א", "א", "ב", [{ label: "1", diff: { parts: [{ op: "same", text: "בראשית" }, { op: "del", text: "ברא" }, { op: "ins", text: "בורא" }], similarity: 0.5, changed: true } as never, inA: true, inB: true }, { label: "2", diff: null, inA: true, inB: false }]).split("\n").slice(-6, -1), ["## קטע 1 (50% דומה)", "בראשית [-ברא-] {+בורא+}", "", "## קטע 2", "(חסר בנוסח ב׳)"]);
  const now = new Date(2026, 11, 7, 10);
  eq("freeze: missed yesterday after a streak", freezeCandidate(new Set(["2026-12-05"]), [], now), "2026-12-06");
  eq("freeze: not twice a week", freezeCandidate(new Set(["2026-12-05"]), ["2026-12-02"], now), null);
  eq("freeze: nothing to keep", freezeCandidate(new Set(["2026-12-01"]), [], now), null);
  eq("streak keeps through frozen day", streakOf(new Set(["2026-12-04", "2026-12-05", "2026-12-07"]), new Set(["2026-12-06"]), now).streak, 3);
  eq("virtual keyboard", [applyVirtualKey("של", "ו"), applyVirtualKey("שלו", "\b")], ["שלו", "של"]);
}

// --- 12ד ---
eq("who wrote isaiah", whoWrote("מי כתב את ספר ישעיהו")?.en, "Isaiah");
eq("who wrote mishnah", whoWrote("מי חיבר את המשנה")?.en !== undefined, true);
eq("who wrote rashi none", whoWrote("מי כתב את רש״י") ?? undefined, undefined);
eq("difference terms", differenceTerms("מה ההבדל בין ק״ו לגזירה שווה") !== null, true);
eq("difference none", differenceTerms("מה אומר רש״י"), null);
eq("author psalms", bookAuthor({ en: "Psalms", corpus: "TANAKH" }).source?.ref, "Bava_Batra.14b");
eq("author isaiah hezekiah", bookAuthor({ en: "Isaiah", corpus: "TANAKH" }).author.includes("חזקיהו"), true);
eq("author shulchan arukh", bookAuthor({ en: "Shulchan Arukh, Orach Chayim", corpus: "HALAKHA" }).era.includes("1565"), true);
eq("author mishneh torah", bookAuthor({ en: "Mishneh Torah, Shabbat", corpus: "HALAKHA" }).author.includes("רמב״ם"), true);
eq("chanukah day 1 (2026)", holidayOn(new Date(2026, 11, 5), hebrewDateParts)?.holiday.id, "chanukah");
eq("chanukah day 1 number", holidayOn(new Date(2026, 11, 5), hebrewDateParts)?.day, 1);
eq("chanukah day 8", holidayOn(new Date(2026, 11, 12), hebrewDateParts)?.day, 8);
eq("not holiday", holidayOn(new Date(2026, 11, 20), hebrewDateParts), null);
eq("next holiday from dec 1", nextHoliday(new Date(2026, 11, 1), hebrewDateParts)?.inDays, 4);
eq("latin bereshit", latinBooks("bereshit")[0]?.en, "Genesis");
eq("latin tehillim", latinBooks("tehillim")[0]?.en, "Psalms");
eq("latin key", latinKey("B'rachot"), latinKey("brachot"));
{
  const st = { refs: { "Genesis.1": { heRef: "בראשית א", corpus: "TANAKH" as const, seen: [1, 2], total: 2, firstAt: Date.UTC(2026, 0, 3), lastAt: Date.UTC(2026, 0, 3), completedAt: Date.UTC(2026, 0, 3) } }, minutes: { "2026-01-03": 30, "2026-01-04": 10, "2026-01-06": 5, "2025-12-31": 50 }, segments: { "2026-01-03": 2 }, books: { Genesis: 45 } };
  eq("study points", studyPoints(st) > 0, true);
  eq("level 0", levelOf(0).name, "מתחיל");
  eq("level next", levelOf(60).name, "תלמיד");
  eq("mosaic genesis", corpusMosaic(st, "TANAKH").find((c) => c.en === "Genesis")?.completed, 1);
  eq("review 7 days", reviewDue(st, new Date(2026, 0, 10)).map((r) => r.ago), [7]);
  eq("review none", reviewDue(st, new Date(2026, 0, 20)), []);
  eq("avg minutes per unit", avgMinutesPerUnit(st) !== undefined, true);
  eq("minutes by book", minutesByBook(st)[0]?.en, "Genesis");
  const y = yearSummary(st, 2026);
  eq("year minutes", y.minutes, 45);
  eq("year days", y.days, 3);
  eq("year streak", y.longestStreak, 2);
  eq("year best month", y.bestMonth?.month0, 0);
  eq("year completed", y.completed, 1);
  eq("year other", yearSummary(st, 2025).minutes, 50);
}
eq("month grid dec 2026 weeks", monthGrid(2026, 11).length, 5);
eq("month grid starts tuesday", monthGrid(2026, 11)[0].findIndex((d) => d !== null), 2);
eq("deadline per day", perDayForDeadline(30, "2026-12-01", "2026-12-10"), 3);
eq("deadline past", perDayForDeadline(30, "2026-12-10", "2026-12-01"), null);
eq("merge arrays", mergeBackupValue(["a"], ["a", "b"]), ["a", "b"]);
eq("merge objects", mergeBackupValue({ x: 1, y: { a: 1 } }, { x: 3, y: { b: 2 } }), { x: 3, y: { a: 1, b: 2 } });
eq("merge keep current string", mergeBackupValue("a", "b"), "a");
eq("note tags", noteTags("זה #הלכה וגם #אגדה ו-#הלכה"), ["הלכה", "אגדה"]);
eq("note tags none", noteTags("בלי # תגיות"), []);
eq("template items", templateItems("lesson").map((i) => i.title), ["פתיחה", "המקורות", "השיטות", "סיכום ומסקנה"]);
eq("sheet word html", sheetToWordHtml({ title: "דף <1>", items: [{ id: "1", kind: "source", ref: "Genesis 1:1", heRef: "בראשית א א", title: "", html: "<b>בראשית</b>" }] } as never, (h) => h.replace(/<[^>]+>/g, "")).includes("<h1>דף &lt;1&gt;</h1>"), true);
eq("beginners 30 units", PLAN_TEMPLATES.find((t) => t.id === "beginners")?.units?.length, 30);
eq("parasha units", parashaUnits({ book: "Genesis", start: [6, 9], end: [11, 32] }), ["Genesis.6", "Genesis.7", "Genesis.8", "Genesis.9", "Genesis.10", "Genesis.11"]);
eq("suggest parasha typo", suggestParasha("פרשת ויישלח", editDistance)?.parasha.he, "וישלח");
eq("suggest parasha bare", suggestParasha("וישלח", editDistance)?.exact, true);
eq("suggest parasha ambiguous", suggestParasha("שמות", editDistance), null);
eq("suggest parasha none", suggestParasha("תפילין", editDistance), null);
{
  let r = 0.1;
  const rand = () => ((r = (r * 9301 + 49297) % 233280 / 233280), r);
  const q = glossaryQuestion(rand, "abbr");
  eq("glossary quiz 4 options", q.options.length, 4);
  eq("glossary quiz answer", q.options[q.answer], q.entry.meaning);
  eq("glossary quiz unique", new Set(q.options).size, 4);
  eq("glossary has entries", GLOSSARY.length > 20, true);
}
{
  const list = [{ id: "a", ref: "Berakhot.2a", segment: 1, topic: "זמן קריאת שמע" }, { id: "b", ref: "Berakhot.2a", segment: 5, topic: "משהו אחר" }, { id: "c", ref: "Shabbat.2a", segment: 1, topic: "x" }];
  const r = possibleDuplicates(list, { ref: "Berakhot.2a", segment: 3, topic: "קריאת שמע של ערבית" });
  eq("dups same", r.same.map((x) => x.id), ["a"]);
  eq("dups nearby", r.nearby.map((x) => x.id), ["b"]);
  eq("dups exclude", possibleDuplicates(list, { ref: "Berakhot.2a", segment: 1, topic: "" }, "a").same.map((x) => x.id), []);
}
eq("ask cache key", askCacheKey("מה אומר רש״י?"), askCacheKey("מה  אומר רשי"));
eq("global limit under", overGlobalLimit("t1", 1000, 2), false);
overGlobalLimit("t1", 1001, 2);
eq("global limit over", overGlobalLimit("t1", 1002, 2), true);
eq("global limit window", overGlobalLimit("t1", 70_000, 2), false);
{
  // הגנות על נקודות הקצה
  const m = new Map<string, number[]>();
  for (let i = 0; i < 5; i++) countHit(m, "busy", 1000 + i, 60_000, 3);
  countHit(m, "a", 2000, 60_000, 3);
  countHit(m, "busy", 2001, 60_000, 3);
  for (const k of ["b", "c"]) countHit(m, k, 2002, 60_000, 3);
  eq("rate map keeps recent caller", countHit(m, "busy", 2003, 60_000, 3), 7);
  eq("rate map is bounded", m.size, 3);
  const h = (o: Record<string, string>) => new Headers(o);
  eq("cross-site post blocked", isCrossSiteWrite("POST", h({ "sec-fetch-site": "cross-site" })), true);
  eq("same-site subdomain blocked", isCrossSiteWrite("POST", h({ "sec-fetch-site": "same-site" })), true);
  eq("same-origin post ok", isCrossSiteWrite("POST", h({ "sec-fetch-site": "same-origin" })), false);
  eq("get never blocked", isCrossSiteWrite("GET", h({ "sec-fetch-site": "cross-site" })), false);
  eq("origin fallback", [isCrossSiteWrite("DELETE", h({ origin: "https://x.test", host: "y.test" })), isCrossSiteWrite("DELETE", h({ origin: "https://y.test", host: "y.test" }))], [true, false]);
  eq("scripts without headers ok", isCrossSiteWrite("POST", h({})), false);
  eq("ipv6 נספר לפי רשת", [network("2001:db8:1:2:aaaa::1"), network("2001:DB8:1:2:bbbb:1:2:3"), network("2001:db8::1"), network("::ffff:1.2.3.4"), network("::1"), network("5.6.7.8")], ["2001:db8:1:2::/64", "2001:db8:1:2::/64", "2001:db8:0:0::/64", "1.2.3.4", "0:0:0:0::/64", "5.6.7.8"]);
  eq("פרמטר כפול", [singleParams(new URLSearchParams("q=a&q=b&x=1"))?.toString(), singleParams(new URLSearchParams("p=a&q=1"))], ["q=a&x=1", null]);
  eq("מגבלת מקורות", ["/api/text/Genesis.1", "/api/resolve", "/api/health", "/api/disputes", "/study/Genesis.1"].map(asksSefaria), [true, true, false, false, false]);
  eq("תא csv לא מופעל כנוסחה", ["=1+1", "@x", "-5", "שלום", "a=b"].map(csvText), ["'=1+1", "'@x", "'-5", "שלום", "a=b"]);
  eq("קידוד כתובת שבור", [safeDecode("%E0"), safeDecode("%D7%90"), parseUrlRef("%E0"), parseUrlRef("1.".repeat(2000))], ["%E0", "א", null, null]);
}
{
  // כריכות: לכל ספר בתנ״ך ולכל פרשה יש שני גדלים, ובמשקל סביר
  const dir = path.join(process.cwd(), "public", "covers");
  const kb = (f: string) => (fs.existsSync(path.join(dir, f)) ? fs.statSync(path.join(dir, f)).size / 1024 : Infinity);
  const tanakh = BOOKS.filter((b) => b.corpus === "TANAKH");
  eq("cover for every tanakh book", tanakh.filter((b) => !coverOf(b.en)).map((b) => b.en), []);
  eq("cover codes unique", new Set(tanakh.map((b) => coverOf(b.en)?.code)).size, 39);
  const idx = JSON.parse(fs.readFileSync(path.join(process.cwd(), "content", "library", "index.json"), "utf8")) as { sections: { books: { code: string; cover: string; parashot?: { id: string; cover: string }[] }[] }[] };
  const files = idx.sections.flatMap((s) => s.books.flatMap((b) => [b.cover, ...(b.parashot ?? []).map((p) => p.cover)])).map((c) => c.replace("/covers/", ""));
  eq("covers count", files.length, 93);
  eq("covers exist and are light", files.filter((f) => kb(f) > 260 || kb(smallCover(f)) > 70), []);
  eq("small cover path", [smallCover("/covers/book-gn.webp"), smallCover("/covers/gn-noach-s.webp")], ["/covers/book-gn-s.webp", "/covers/gn-noach-s.webp"]);
  eq("no cover art outside tanakh", coverOf("Berakhot"), null);
}
eq("range ref", [parseHebrewRef("בראשית א-ג")?.urlRef, parseHebrewRef("בראשית א-ג")?.rangeEnd], ["Genesis.1", 3]);
eq("range spaced", parseHebrewRef("שמות כ - כב")?.rangeEnd, 22);
eq("range reversed ignored", parseHebrewRef("בראשית ג-א")?.rangeEnd, undefined);
eq("abbr orach chayim", parseHebrewRef("או״ח א")?.urlRef, "Shulchan_Arukh,_Orach_Chayim.1");
eq("abbr moed katan", parseHebrewRef("מו״ק ב")?.book.en, "Moed Katan");
eq("seg num digits", segNumLabel({ n: 12, label: "יב" }, { numerals: "digits" }), "12");
eq("seg num hebrew", segNumLabel({ n: 12, label: "יב" }, {}), "יב");
eq("reminder default text", reminderText({ enabled: true, time: "20:00", text: "  " }), DEFAULT_REMINDER_TEXT);
eq("reminder ics text", reminderIcs("20:00", "https://x", "ללמוד, עכשיו").includes("DESCRIPTION:ללמוד  עכשיו https://x/me"), true);

{
  // מאגר מקומי: מערך בלי migrate (באג שתוקן — החיפושים האחרונים תמיד חזרו ריקים)
  const mem = new Map<string, string>();
  const g = globalThis as unknown as Record<string, unknown>;
  g.window = { addEventListener() {} };
  g.localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) };
  mem.set("t:arr", JSON.stringify(["א", "ב"]));
  eq("local store array", createLocalStore<string[]>("t:arr", []).get(), ["א", "ב"]);
  mem.set("t:obj", JSON.stringify({ a: 2 }));
  eq("local store object merge", createLocalStore("t:obj", { a: 1, b: 5 }).get(), { a: 2, b: 5 });
  mem.set("t:bad", JSON.stringify({ x: 1 }));
  eq("local store array guard", createLocalStore<string[]>("t:bad", []).get(), []);
  delete g.window;
  delete g.localStorage;
}

// ---- 12ו ----
{
  // עזרי קריאה
  eq("12ו tmark", RT.markTalmudStructure("תָּנוּ רַבָּנַן: כך").includes('data-kind="source"'), true);
  eq("12ו tmark prefix", RT.markTalmudStructure("וּמִיתִיבִי מהא").includes('data-kind="objection"'), true);
  eq("12ו tmark no inside word", RT.markTalmudStructure("בתנאי").includes("tmark"), false);
  eq("12ו tmark keeps tags", RT.markTalmudStructure('<b class="x">תיקו</b>'), '<b class="x"><span class="tmark" data-tmark="מסקנה" data-kind="conclusion">תיקו</span></b>');
  eq("12ו parasha mark", RT.markTanakh("סוף {פ}").includes('data-kind="פתוחה"'), true);
  eq("12ו qere ketiv", RT.qereKetivPairs([{ n: 3, label: "ג", html: "וַיֵּצֵא (הוצא) [היצא] אתו" }]), [{ n: 3, label: "ג", ketiv: "הוצא", qere: "היצא" }]);
  eq("12ו heat levels", RT.heatLevels({ 1: 0, 2: 5, 3: 10 }, 3), [0, 2, 4]);
  eq("12ו hot segments need 4", RT.hotSegments({ 1: 9, 2: 1, 3: 1 }), []);
  eq("12ו hot segments", RT.hotSegments({ 1: 20, 2: 1, 3: 1, 4: 2, 5: 1 }), [1]);
  eq("12ו equal gematria", RT.equalGematria("אב בא גד").groups.some((g) => g.value === 3 && g.words.length === 2), true);
  eq("12ו avatar initials", RT.avatarInitials("רבי עקיבא"), RT.avatarInitials("רבי עקיבא"));
  eq("12ו day part", [RT.dayPart(6), RT.dayPart(13), RT.dayPart(23)].every(Boolean), true);
  eq("12ו glossify abbr", RT.glossify("אמר ר\"ל כך", { aramaic: false }).includes("<abbr"), true);
  // ציר זמן
  eq("12ו timeline full", RT.timelineWindow(965, 1), { min: -100, max: 2030 });
  eq("12ו timeline clamp", RT.timelineWindow(2000, 4).max, 2030);
  eq("12ו timeline span", (({ min, max }) => max - min)(RT.timelineWindow(1200, 4)), 532);
  eq("12ו timeline marks", RT.timelineMarks(1000, 1500), [1000, 1100, 1200, 1300, 1400, 1500]);
  eq("12ו clamp zoom", [RT.clampZoom(9), RT.clampZoom(0.1), RT.clampZoom(1.234)], [3, 0.5, 1.23]);
  // קרב
  const bd = { positions: [{ holders: [{ slug: "a", nameHe: "א", quote: "1" }, { slug: "c", nameHe: "ג", quote: "" }] }, { holders: [{ slug: "b", nameHe: "ב", quote: "2" }] }] };
  eq("12ו battle rounds", RT.battleRounds(bd).map((r) => `${r.side}${r.slug}`), ["0a", "1b", "0c"]);
  // עורך
  eq("12ו quote fragments", RT.quoteFragmentsOf('רש״י: "בראשית ברא… שמים וארץ" ועוד "מילה"'), ["בראשית ברא", "שמים וארץ"]);
  eq("12ו live quote ok", RT.liveQuoteCheck('"בְּרֵאשִׁית בָּרָא"', ["בראשית ברא אלהים"]).status, "ok");
  eq("12ו live quote missing", RT.liveQuoteCheck('"ויאמר משה"', ["בראשית ברא"]).status, "missing");
  eq("12ו live quote none", RT.liveQuoteCheck("בלי מירכאות", ["x"]).status, "none");
  eq("12ו move item", RT.moveItem([1, 2, 3], 0, 2), [2, 3, 1]);
  eq("12ו move item bad", RT.moveItem([1, 2], 0, 5), [1, 2]);
  eq("12ו templates", RT.DISPUTE_TEMPLATES.every((t) => t.positions.length >= 2), true);
  // הערות
  const nq = RT.parseNoteQuery('אור "ויהי ערב" -חושך ספר:בראשית');
  eq("12ו note query", nq, { all: ["אור", "ויהי ערב"], none: ["חושכ"], book: "בראשית" });
  eq("12ו note match", RT.noteMatches({ heRef: "בראשית א", excerpt: "וַיְהִי עֶרֶב", note: "אור גדול" }, nq), true);
  eq("12ו note exclude", RT.noteMatches({ heRef: "בראשית א", excerpt: "ויהי ערב", note: "אור וחושך" }, nq), false);
  eq("12ו note book", RT.noteMatches({ heRef: "שמות א", excerpt: "ויהי ערב", note: "אור" }, nq), false);
  // יד מורמת
  const msgs = [
    { name: "דוד", text: RT.HAND_UP, at: 1 },
    { name: "שרה", text: RT.HAND_UP, at: 2 },
    { name: "משה", text: RT.HAND_UP, at: 3 },
    { name: "שרה", text: RT.HAND_DOWN, at: 4 },
    { name: "רב", text: RT.grantText("דוד"), at: 5 },
  ];
  eq("12ו hand queue", RT.handQueue(msgs).map((h) => h.name), ["משה"]);
  // דף בלי מסכת
  eq("12ו bare daf", bareDaf("דף כא"), { daf: 21, amud: null });
  eq("12ו bare daf amud", bareDaf("דף כ״א עמוד ב"), { daf: 21, amud: "b" });
  eq("12ו bare daf colon", bareDaf("ד׳ ה:"), { daf: 5, amud: "b" });
  eq("12ו bare daf not", bareDaf("ברכות דף ב"), null);
  eq("12ו bare daf range", bareDaf("דף א"), null);
  // מילה בספר
  eq("12ו word in book", wordInBook("כל הפסוקים עם המילה אור בבראשית")?.book.en, "Genesis");
  eq("12ו word in book word", wordInBook("פסוקים עם שלום בספר תהילים")?.word, "שלום");
  eq("12ו word in book none", wordInBook("מה אומר רש״י על בראשית"), null);
  // שיתוף
  eq("12ו clip", clip("א ב ג ד ה ו ז", 6), "א ב ג…");
  const sm = shareMessage({ heRef: "בראשית א:א", plain: "בראשית ברא", url: "https://x/y", dedication: "לעילוי נשמת פלוני", greeting: "שלום" });
  eq("12ו share msg", sm.startsWith("שלום\n📖 *בראשית א:א*") && sm.includes("_לעילוי נשמת פלוני_") && sm.endsWith("https://x/y"), true);
  eq("12ו share plain", shareMessage({ heRef: "א", plain: "ב", url: "u" }, false).includes("*"), false);
  eq("12ו wa href", whatsappHref("a b").startsWith("https://wa.me/?text=a%20b"), true);
  eq("12ו tg href", telegramHref("https://x", "טקסט\n\nללמוד עוד: https://x").includes(encodeURIComponent("ללמוד עוד")), false);
  eq("12ו mail href", mailHref("נושא", "גוף").startsWith("mailto:?subject="), true);
  // דף מקורות
  eq("12ו numbering", [sourceNumberLabel(3), sourceNumberLabel(3, "he"), sourceNumberLabel(3, "none"), sourceNumberLabel(23, "he")], ["3", "ג", "", "ת״א"]);
  const sh = { title: "ד", author: "", items: [{ id: "a", kind: "text" as const, html: "" }] };
  const v1 = pushVersion([], sh, "x", 1);
  eq("12ו version push", v1.length, 1);
  eq("12ו version dedupe", pushVersion(v1, sh, "y", 2).length, 1);
  eq("12ו version diff", versionDiff(sh, { ...sh, items: [...sh.items, { id: "b", kind: "text" as const, html: "" }] }), { added: 1, removed: 0, titleChanged: false });
  eq("12ו safe image", [safeSheetImage("data:image/png;base64,AAAA"), safeSheetImage("javascript:alert(1)"), safeSheetImage("data:image/svg+xml;base64,AAAA")], ["data:image/png;base64,AAAA", undefined, undefined]);
  // בלי רשת
  const day = 86_400_000;
  const meta = { "/a": { savedAt: 0, openedAt: 50 * day }, "/b": { savedAt: 0 }, "/c": { savedAt: 95 * day } };
  eq("12ו stale paths", stalePaths(meta, ["/a", "/b", "/c", "/d"], 30, 100 * day), ["/a", "/b"]);
  eq("12ו stale off", stalePaths(meta, ["/a"], 0, 100 * day), []);
  eq("12ו refresh paths", refreshPaths(meta, ["/a", "/c"], 100 * day), ["/a"]);
  eq("12ו intact", [pageLooksIntact(200, "text/html", "x".repeat(3000) + "</html>"), pageLooksIntact(404, "text/html", "</html>"), pageLooksIntact(200, "text/html", "<html></html>")], [true, false, false]);
  // תזכורות מרובות
  const rs = { enabled: true, time: "20:00", extraTimes: ["07:30", "13:00"] };
  eq("12ו reminder times", reminderTimes(rs), ["07:30", "13:00", "20:00"]);
  const at = (h: number, m = 0) => new Date(2026, 11, 7, h, m);
  eq("12ו reminder slot morning", dueReminderSlot(rs, false, at(8)), "07:30");
  eq("12ו reminder slot none", dueReminderSlot(rs, false, at(7)), null);
  eq("12ו reminder learned", dueReminderSlot(rs, true, at(21)), null);
  const shown = markReminderShown(rs, at(8));
  eq("12ו reminder shown", dueReminderSlot(shown, false, at(9)), null);
  eq("12ו reminder next", dueReminderSlot(shown, false, at(13, 5)), "13:00");
  eq("12ו reminder legacy", dueReminderSlot({ enabled: true, time: "20:00", lastShown: "2026-12-07" }, false, at(21)), null);
  // שניים מקרא
  const smp = shnayimMikraPlan({ book: "Genesis", start: [1, 1], end: [6, 8] });
  eq("12ו shnayim mikra", [smp.units.length, smp.perDay], [6, 1]);
  eq("12ו shnayim mikra long", shnayimMikraPlan({ book: "Genesis", start: [28, 10], end: [32, 3] }).perDay, 1);
  eq("12ו snippet cut tag", cleanSnippet("x".repeat(410) + " <b>בִּרְכַּת</b>").endsWith("</b>"), true);
  const menu = [{ label: "מילון" }, { label: "לוח שנה וזמנים" }, { label: "חידון מחלוקות" }, { label: "סטטיסטיקת מחלוקות" }];
  eq("12ו menu filter", filterMenu(menu, "מחלוקות").length, 2);
  eq("12ו menu filter words", filterMenu(menu, "חידון מחלוקות").map((x) => x.label), ["חידון מחלוקות"]);
  eq("12ו menu filter nikud", filterMenu(menu, "מִילוֹן").map((x) => x.label), ["מילון"]);
  eq("12ו menu filter empty", filterMenu(menu, "  ").length, 4);
  eq("12ו snippet balanced", cleanSnippet("<b>א</b> ב <b>ג"), "<b>א</b> ב <b>ג</b>");
  eq("12ו snippet half tag", cleanSnippet("y".repeat(418) + "<b>"), "y".repeat(418));
  eq("12ו snippet stray close", cleanSnippet("א</b> <i>ב</i>"), "א ב");

  // 12ז
  {
    eq("12ז teamim colored", RT.colorTeamim("<b>בְּרֵאשִׁ֖ית</b>").includes('<span class="teamim">'), true);
    eq("12ז teamim tags intact", RT.colorTeamim('<i class="x">א</i>'), '<i class="x">א</i>');
    eq("12ז partial nikud short word", RT.partialNikud("אֶת הַשָּׁמַ֖יִם").startsWith("את "), true);
    eq("12ז comment lang aramaic", RT.commentLang("מאי קסבר הכא דאמר רבי הני מילי דהא תנן ליה"), "aramaic");
    eq("12ז comment lang hebrew", RT.commentLang("אמר הרב כי הדבר הזה נאמר בפרשה לפי שהוא ענין גדול מאד"), "hebrew");
    eq("12ז picked groups", RT.pickedGroups([{ en: "x" }, { en: "y" }], ["y"]).map((g) => g.en), ["y"]);
    eq("12ז picked groups empty=all", RT.pickedGroups([{ en: "x" }, { en: "y" }], []).length, 2);
    eq("12ז daf sides dedupe", RT.resolveDafSides(["a", "b", "c"], { inner: "b", outer: "b" }, { inner: "a", outer: "c" }), { inner: "b", outer: "a" });
    eq("12ז long swipe", [RT.isLongSwipe(300, 400), RT.isLongSwipe(100, 400)], [true, false]);
    eq("12ז quick daf", [RT.quickDafJump("כא:", fromHebrewNumeral), RT.quickDafJump("ב.", fromHebrewNumeral), RT.quickDafJump("abc", fromHebrewNumeral)], [{ daf: 21, amud: "b" }, { daf: 2, amud: "a" }, null]);
    const ops = SO.parseSearchOps('מפרש:רש"י שורש:אמר בר*');
    eq("12ז ops parsed", [ops.commentator?.en, ops.root, ops.wildcards.length, ops.text], ["Rashi", true, 1, "אמר בר"]);
    eq("12ז ops proximity", SO.parseSearchOps('"אמר רבי"~3').slop, 3);
    eq("12ז wildcard", [SO.wildcardRegex("בר*ת").test("ברכות"), SO.wildcardRegex("בר*ת").test("שבת")], [true, false]);
    eq("12ז commentator of ref", SO.commentatorOfRef("Rashi on Genesis 1:1"), "Rashi");
    eq("12ז relative scores", SO.relativeScores([4, 2]), [1, 0.5]);
    eq("12ז week key stable in week", DE.weekKey(new Date("2026-03-04")), DE.weekKey(new Date("2026-03-05")));
    eq("12ז dispute of week deterministic", DE.disputeOfWeek([{ id: "a" }, { id: "b" }], new Date("2026-03-04"))?.id, DE.disputeOfWeek([{ id: "a" }, { id: "b" }], new Date("2026-03-06"))?.id);
    eq("12ז dispute tags", DE.disputeTags({ topic: "שבת ועירוב", question: "האם מותר לטלטל", nafkaMina: "", bookHe: "שבת" } as never).includes("שבת"), true);
    eq("12ז halakha links", DE.halakhaSourceLinks("שולחן ערוך אורח חיים רמ״ב א").length >= 1, true);
  }

  // 12ח
  eq("12ח shabbat fri evening", [RT.isShabbatNow(new Date(2026, 11, 11, 17)), RT.isShabbatNow(new Date(2026, 11, 11, 12))], [true, false]);
  eq("12ח shabbat saturday", [RT.isShabbatNow(new Date(2026, 11, 12, 10)), RT.isShabbatNow(new Date(2026, 11, 12, 21)), RT.isShabbatNow(new Date(2026, 11, 13, 10))], [true, false, false]);
  eq("12ח sefaria 404 message", sefariaStatusMessage(404).includes("לא נמצא"), true);
  eq("12ח sefaria 504 message", sefariaStatusMessage(504).includes("504"), true);
  eq("12ח sefaria 503 message", sefariaStatusMessage(503).includes("זמני"), true);
  {
    const mk = (n: number) => Array.from({ length: n }, (_, i) => ({ i }) as unknown as HTMLElement);
    const l = mk(3);
    eq("12ח trap forward wrap", trapTarget(l, l[2], false, false), l[0]);
    eq("12ח trap backward wrap", trapTarget(l, l[0], true, false), l[2]);
    eq("12ח trap middle free", trapTarget(l, l[1], false, false), null);
    eq("12ח trap from root", trapTarget(l, null, false, true), l[0]);
    eq("12ח trap outside focus", trapTarget(l, {} as Element, true, false), l[2]);
    eq("12ח trap empty", trapTarget([], null, false, true), null);
  }
  eq("12ח highlight terms no nikud", SO.highlightTerms("בְּרֵאשִׁית בָּרָא", "בראשית"), "<b>בְּרֵאשִׁית</b> בָּרָא");
}

// סבב 9
{
  const marked = (t: string) => [...markSages(t).matchAll(/data-sage="([^"]+)"/g)].map((m) => m[1]);
  eq("ר9 sages basic", marked("אָמַר רַבִּי עֲקִיבָא וַחֲכָמִים"), ["Rabbi Akiva", "Chakhamim"]);
  eq("ר9 rav only near amar", [marked("אמר רב"), marked("רב הונא"), marked("רב אמר")], [["Rav"], [], ["Rav"]]);
  eq("ר9 longer names skipped", [marked("רבי יהודה הנשיא"), marked("תלמידי חכמים")], [[], []]);
  eq("ר9 chazal only", [isChazal("BAVLI"), isChazal("TANAKH"), isChazal("HALAKHA")], [true, false, false]);
  eq("ר9 base offsets", [toBase("בָּ רא", 3), toRaw("בָּ רא", 1)], [1, 3]);
  eq("ר9 mark overlap", addMark([{ start: 0, end: 10, color: "yellow" }], { start: 3, end: 5, color: "pink" }).map((m) => [m.start, m.end, m.color]), [[0, 3, "yellow"], [3, 5, "pink"], [5, 10, "yellow"]]);
  eq("ר9 erase", eraseRange([{ start: 2, end: 6, color: "green" }], 0, 4), [{ start: 4, end: 6, color: "green" }]);
  eq("ר9 quoted words", quotedWords("שנאמר ויהי ערב ויהי בקר", "וַיְהִי־עֶרֶב וַיְהִי־בֹקֶר יוֹם אֶחָד"), "ויהי ערב ויהי בקר");
  eq("ר9 no quote", quotedWords("מאימתי קורין", "בראשית ברא"), "");
}

// הלכה יומית — עזרי תאריך
{
  eq('הל1 addDays גבול חודש', addDays('2026-12-31', 1), '2027-01-01');
  eq('הל2 addDays אחורה', addDays('2026-03-01', -1), '2026-02-28');
  eq('הל3 parseIso לא תקין', parseIso('2026-02-30'), null);
  eq('הל4 parseIso תקין', toIso(parseIso('2026-12-25')!), '2026-12-25');
  eq('הל5 ימי חודש', monthDays('2026-02-10').length, 28);
  eq('הל6 טווח', inRange('2026-12-25', new Date(2026, 11, 20)), true);
  eq('הל7 מחוץ לטווח', inRange('2030-01-01', new Date(2026, 11, 20)), false);
  eq('הל8 todayIso פורמט', /^\d{4}-\d{2}-\d{2}$/.test(todayIso()), true);
}

{
  // 12י
  eq("י1 פרקי ברכות", perakimOf("Berakhot").length, 9);
  eq("י2 פרק ראשון בברכות", perekAt("Berakhot", "2a")?.n, 1);
  const p2 = perakimOf("Berakhot")[1];
  eq("י3 גבול פרק באמצע עמוד", [perekAt("Berakhot", p2.section, p2.segment)?.n, p2.segment > 1 ? perekAt("Berakhot", p2.section, p2.segment - 1)?.n : 1], [2, 1]);
  eq("י4 פרק שמתחיל בעמוד", perakimStartingIn("Berakhot", p2.section).map((p) => p.n), [2]);
  eq("י5 כל פרק במקום קיים", BOOKS.filter((b) => b.corpus === "BAVLI").flatMap((b) => perakimOf(b.en).filter((p) => !listAmudim(b).includes(p.section)).map((p) => b.en + p.section)), []);
  eq("י6 מאות", [centuryOf(1105), centuryOf(1200), centuryOf(1201), centuryOf(null)], [12, 12, 13, null]);
  eq("י7 מבנה סוגיה", sugyaOutline([{ n: 1, label: "א", html: "<b>תָּא שְׁמַע</b> דתניא כך" }, { n: 2, label: "ב", html: "סתם דברים" }]).map((x) => [x.n, x.kind]), [[1, "proof"]]);
  eq("י8 תורות בזוג", [1, 2, 3, 4].map((s) => pairTurn(["א", "ב"], 1, s, 2).name), ["א", "א", "ב", "ב"]);
  eq("י9 ציר חיים", [lifeBar(null, null), lifeBar(1400, 1400)?.start], [null, 50]);
  eq("י10 אותיות שוליים", [marginMark(0), marginMark(10)], ["א", "יא"]);
  eq("י11 סוגי שוליים", [marginKind("ein mishpat / ner mitsvah", "Halakhah"), marginKind("mesorat hashas", "Talmud"), marginKind("quotation", "Tanakh"), marginKind("commentary", "Commentary")], ["ein", "mesorat", "torah", null]);
  eq("י12 קיצור שהוחלף", [resolveKey("m", { b: "m" }), resolveKey("b", { b: "m" }), resolveKey("j", { b: "m" })], ["b", "", "j"]);
  eq("י13 מקש תפוס", "error" in remapKey({}, "b", "j"), true);
  eq("י14 מקש שמור", "error" in remapKey({}, "b", "/"), true);
  eq("י15 חזרה למקש המקורי", remapKey({ b: "m" }, "b", "b"), { map: {} });
  eq("י16 יארצייט רש״י", yahrzeitsOn({ monthEn: "Tamuz", day: 29 }).map((y) => y.he), ["רש״י"]);
  eq("י17 אדר ב׳ בלבד", [yahrzeitsOn({ monthEn: "Adar I", day: 22 }).length, yahrzeitsOn({ monthEn: "Adar II", day: 22 }).length], [0, 1]);
  const months = new Set<string>();
  for (let i = 0; i < 800; i++) months.add(hebrewDateParts(new Date(2026, 8, 1 + i))!.monthEn);
  eq("י18 כל יארצייט נמצא בלוח", YAHRZEITS.filter((y) => ![...months].some((m) => yahrzeitsOn({ monthEn: m, day: y.day }).includes(y))).map((y) => y.he), []);
  eq("י19 ציר ריק", chapterTimeline({ segments: [], commentary: {}, pending: {}, commentators: [] } as never), []);
  eq("י20 מראי מקום חדשים", ["משנה ברורה א", "ספרי במדבר ה", "פרקי דרבי אליעזר ג", "מסילת ישרים ב", "קיצור שולחן ערוך א"].map((q) => findRef(parseQuestion(q)) ?? null).filter((x) => !x), []);
  eq("י21 פרק חסר במדרש תהילים", bookUnits(BOOKS.find((b) => b.en === "Midrash Tehillim")!).some((u) => u.endsWith(".43")), false);
}

{
  // 12יא
  const qr = qrMatrix("https://example.com/disputes/abc")!;
  eq("יא1 QR גודל", [qr.length, qr[0][0], qr[7][7], qr[qr.length - 8][8]], [29, true, false, true]);
  eq("יא2 QR ארוך מדי", [qrMatrix("a".repeat(QR_MAX_BYTES + 1)), qrMatrix("a".repeat(QR_MAX_BYTES))?.length], [null, 177]);
  const msg = (name: string, text: string, segment: number | null = null, urlRef = "Genesis.1") => ({ name, text, segment, urlRef });
  const sig = roomSignals([msg("א", LEAD_ON), msg("ב", titleText("חבורה")), msg("א", markText("mint"), 3), msg("א", markText("sky"), 4), msg("ב", markText(null), 4), msg("א", markText("sun"), 5, "Genesis.2")], "Genesis.1");
  eq("יא3 אותות חדר", [sig.leader, sig.title, [...sig.marks]], ["א", "חבורה", [[3, "mint"]]]);
  eq("יא4 סיום הובלה", roomSignals([msg("א", LEAD_ON), msg("א", LEAD_OFF)], "x").leader, null);
  eq("יא5 הודעה רגילה אינה אות", [isSignal("שלום"), isSignal(LEAD_ON)], [false, true]);
  const conn = [{ ref: "Rashi on Genesis 1:1:1", heRef: "רש״י על בראשית א׳:א׳:א׳" }, { ref: "Rashi on Genesis 1:2:1", heRef: "רש״י על בראשית א׳:ב׳:א׳" }, { ref: "Berakhot 2a:1", heRef: "ברכות ב׳ א:א׳" }];
  eq("יא6 קשרים לפי ספר", groupByBook(conn).map(([k, v]) => [k, v.length]), [["Rashi on Genesis", 2], ["Berakhot", 1]]);
  eq("יא7 שם הספר", bookHe(conn.slice(0, 2)), "רש״י על בראשית");
  eq("יא8 סריקות מ-Sefaria בלבד", slimScans([{ page_id: "1", image_url: "https://evil.example/x.jpg" }, { page_id: "2", image_url: "https://manuscripts.sefaria.org/x.jpg", manuscript: { he_title: "דפוס", source: "javascript:x" } }]), [{ title: "דפוס", page: "2", image: "https://manuscripts.sefaria.org/x.jpg", source: null, credit: null }]);
  let log = {};
  for (let i = 0; i < 60; i++) log = recordVital(log, "/", "LCP", i);
  eq("יא9 מדדי מהירות", (log as Record<string, unknown[]>).LCP.length, 50);
  eq("יא14 רווחים מיוחדים", stripHtml("א&thinsp;׀&thinsp;ב&nbsp;ג"), "א ׀ ב ג");
  // רכיבי React (רינדור לשרת)
  const html = renderToStaticMarkup(createElement(QrCode, { value: "https://example.com", label: "קוד" }));
  eq("יא10 רכיב QR", [html.startsWith("<svg"), html.includes('aria-label="קוד"'), html.includes('role="img"')], [true, true, true]);
  eq("יא11 רכיב QR ארוך", renderToStaticMarkup(createElement(QrCode, { value: "a".repeat(3000), label: "קוד" })).includes("ארוך מדי"), true);
  const crumbs = renderToStaticMarkup(createElement(Breadcrumbs, { items: [{ href: "/disputes", label: "מחלוקות" }, { label: "כאן" }] }));
  eq("יא12 רכיב פירורי לחם", [crumbs.includes('href="/disputes"'), crumbs.includes('aria-current="page"')], [true, true]);
  const chips = renderToStaticMarkup(createElement(WebVitalsPanel));
  eq("יא13 רכיב מהירות", [chips.includes("אין עדיין מדידות"), (chips.match(/<li/g) ?? []).length], [true, 4]);
}

{
  // 12יב: סידור ומצפן
  const has = (d: string, ...f: string[]) => { const r = siddurDay(new Date(d + "T12:00:00"))!; return f.map((x) => r.flags.has(x as never)); };
  eq("יב1 עשרת ימי תשובה", [has("2026-09-12", "ten")[0], has("2026-09-21", "ten")[0], has("2026-09-22", "ten")[0]], [true, true, false]);
  eq("יב2 גשם משמיני עצרת, טל מפסח", [has("2026-10-02", "winter")[0], has("2026-10-03", "winter")[0], has("2027-04-21", "winter")[0], has("2027-04-22", "winter")[0]], [false, true, true, false]);
  eq("יב3 ברך עלינו מז׳ בחשוון בארץ", [has("2026-10-17", "dewWinter")[0], has("2026-10-18", "dewWinter")[0]], [false, true]);
  const abroad = (d: string) => siddurDay(new Date(d + "T12:00:00"), false)!.flags.has("dewWinter");
  eq("יב4 ברך עלינו בחו״ל", [abroad("2026-12-04"), abroad("2026-12-05"), abroad("2027-12-05"), abroad("2027-12-06")], [false, true, false, true]);
  eq("יב5 חנוכה שמונה ימים", [has("2026-12-04", "chanukah")[0], has("2026-12-05", "chanukah")[0], has("2026-12-12", "chanukah")[0], has("2026-12-13", "chanukah")[0]], [false, true, true, false]);
  eq("יב6 ראש חודש", [has("2026-12-10", "rc")[0], has("2026-12-11", "rc")[0], has("2026-09-12", "rc")[0]], [true, true, false]);
  eq("יב7 פורים באדר ב׳ בשנה מעוברת", [has("2027-02-21", "purim")[0], has("2027-03-23", "purim", "noTachanun")], [false, [true, true]]);
  eq("יב8 צום ביום רגיל ותענית אסתר מוקדמת", [has("2026-12-20", "fast", "tevet"), has("2024-03-21", "esther")[0], has("2024-03-23", "esther")[0]], [[true, true], true, false]);
  eq("יב9 הוראות", ["בעשרת ימי תשובה אומרים:", "בקיץ:", "בחוה\"מ פסח:", "מזמור ליום שני", "ועונים"].map(condOf), ["ten", "summer", "chmPesach", "d1", null]);
  const jer = SD_CITIES[0];
  eq("יב10 התפילה של עכשיו", ["2026-12-24T07:00Z", "2026-12-24T11:00Z", "2026-12-24T16:30Z", "2026-12-25T15:30Z", "2026-12-26T07:00Z", "2026-12-26T15:30Z"].map((t) => serviceNow(new Date(t), jer).id), ["weekday-shacharit", "weekday-mincha", "weekday-arvit", "shabbat-arvit", "shabbat-shacharit", "havdalah"]);
  eq("13ל המצפן: שוכב, זקוף, פונה למזרח, ומעט מעבר לזקוף", [facing(0, 0, 0), facing(0, 90, 0), facing(270, 45, 0), facing(270, 100, 0)].map((x) => Math.round(x) % 360), [0, 0, 90, 90]);
  eq("יב11 כיוון מתל אביב, מבאר שבע ומניו יורק", [windOf(bearingTo(32.085, 34.781)), windOf(bearingTo(31.252, 34.791)), Math.round(bearingTo(40.713, -74.006))], ["דרום-מזרח", "צפון-מזרח", 54]);
  eq("יב12 מרחק וסיבוב קצר", [Math.round(distanceKm(32.794, 34.99) / 10) * 10, turn(350, 10), turn(10, 350)], [120, 20, -20]);
}

{
  // 12יג: הפונקציות החדשות
  eq("יג1 קישורים חיצוניים", [outsideLinks("Genesis.1").length > 0, outsideLinks("Tamid.25b").some((l) => /hadran/i.test(l.href)), outsideLinks("Genesis.1").every((l) => l.href.startsWith("https://"))], [true, false, true]);
  eq("יג2 מילים קרובות", [synonymsOf("שמחה").length > 1, synonymsOf("קשקושבלבול")], [true, []]);
  eq("יג3 אנגלית", [englishToHebrew("What does Rashi say on Genesis 1:1?"), englishToHebrew("שלום")].map((x) => (x === null ? null : /רש״י/.test(x))), [true, null]);
  const src = "ויאמר אלהים יהי אור ויהי אור";
  eq("יג4 דיבור בלי הדגשה", [splitDibur("ויאמר אלהים יהי הכוונה בזה שעלה ברצונו", "X", src).dibur, splitDibur("הכוונה בזה שעלה ברצונו לברוא", "X", src).dibur, splitDibur("יהי אור הוא האור הראשון", "X", src).dibur], ["ויאמר אלהים יהי", null, null]);
  eq("יג5 גוף הפירוש נשמר", splitDibur("ויאמר אלהים יהי הכוונה בזה שעלה ברצונו", "X", src).body, "הכוונה בזה שעלה ברצונו");
  eq("יג6 פקודות קוליות", ["הבא", "הפרק הבא", "פסוק 7", "פתח תהילים כג", "שאל מה זה שבת", "הקרא", "בננה כחולה"].map((s) => { const c = parseVoice(s); return c ? (c.do === "goto" ? c.urlRef : c.do === "segment" ? c.n : c.do === "ask" ? c.q : c.do) : null; }), ["next", "nextChapter", 7, "Psalms.23", "מה זה שבת", "read", null]);
  eq("יג7 מקומות", [placeOf("Troyes, France")?.he, placeOf("Poznań")?.he, placeOf("Nowhere"), placeOf(null)], ["טרואה, צרפת", "פוזנן, פולין", null, null]);
  eq("יג8 סמל לכל ספר ולכל מפרש", [BOOKS.every((b) => ICON_NAMES.includes(bookMotif(b))), personMotif("Rashi"), personMotif("Nobody")], [true, "bulb", undefined]);
  eq("יג9 ספרא והגדה", LIVE_BOOKS.map((b) => [b.id, b.parts.length, new Set(b.parts.map((p) => p[0])).size === b.parts.length]), [["sifra", 278, true], ["haggadah", 31, true], ["chafetz-chaim", 39, true], ["ben-ish-hai", 154, true]]);
  const diffs = diffWords("בראשית ברא אלהים", "בראשית יצר אלהים", "major");
  eq("יג10 הבדלים משמעותיים", [diffs.changed, diffWords("שָׁלוֹם", "שלום", "major").changed], [true, false]);
  eq("יג11 תמונת שיתוף", [ogImage("bavli").url, ogImage("אין כזה", "disputes").url], ["/og/bavli.png", "/og/disputes.png"]);
  const got: string[] = [];
  const off = subscribeRoom("room0001", "aaaaaa", (e) => got.push(e.type));
  publishRoom("room0001", { type: "change" });
  publishRoom("room0001", { type: "signal", from: "x", to: "bbbbbb", data: {} });
  publishRoom("room0001", { type: "signal", from: "x", to: "aaaaaa", data: {} });
  off!();
  publishRoom("room0001", { type: "change" });
  eq("יג12 עדכוני חדר מגיעים רק לנמען", got, ["change", "signal"]);
  eq("יג14 שם מול מילה רגילה", ["עֵשָׂ֔ו", "עָשׂ֣וּ", "נָתָן", "נָתַן", "לְעֵשָׂו", "מֹשֶׁה", "קֹ֥רַח"].map((w) => isName(w)), [true, false, true, false, true, true, true]);
  eq("יד1 כתובת להגבלת קצב", [clientIp(new Headers({ "x-forwarded-for": "1.1.1.1, 2.2.2.2" }), false), clientIp(new Headers({ "cf-connecting-ip": "3.3.3.3", "x-forwarded-for": "1.1.1.1" }), true), clientIp(new Headers(), false)], ["2.2.2.2", "3.3.3.3", "local"]);
  eq("יד3 ספירה", [countOf(1, "מחלוקות"), countOf(3, "מחלוקות"), countOf(0, "תוצאות")], ["מחלוקת אחת", "3 מחלוקות", "0 תוצאות"]);
  const longPrayer = ("<b>ברוך</b> אתה ה׳ אלהינו מלך העולם. ".repeat(4) + "והכל יודוך: ").repeat(9) + "<small>הוראה</small> סוף (א: ב)";
  eq("יד4 פסקאות של תפילה ארוכה", [splitLong(longPrayer).length > 4, splitLong(longPrayer).join(" ") === longPrayer, splitLong(longPrayer).every((x) => (x.match(/<b>/g) ?? []).length === (x.match(/<\/b>/g) ?? []).length), splitLong("קצר: מאוד")], [true, true, true, ["קצר: מאוד"]]);
  eq("יד6 מחזור לפי התאריך", ([["Elul", 1], ["Elul", 2], ["Elul", 29], ["Tishri", 1], ["Tishri", 5], ["Tishri", 10], ["Tishri", 11], ["Tishri", 15], ["Nisan", 15], ["Tevet", 10], ["Av", 9]] as [string, number][]).map(([m, d]) => machzorNow(m, d)?.id ?? null), [null, "selichot", "rosh-hashana", "rosh-hashana", "selichot", "yom-kippur", null, "shalosh-regalim", "shalosh-regalim", "selichot", "tisha-beav"]);
  eq("יד7 מחזור למועדים", ([["Kislev", 25], ["Tevet", 2], ["Shevat", 15], ["Adar", 14], ["Adar II", 15], ["Nisan", 3], ["Iyar", 1], ["Kislev", 30], ["Iyar", 10]] as [string, number][]).map(([m, d]) => machzorNow(m, d)?.id ?? null), ["moadim", "moadim", "moadim", "moadim", "moadim", "moadim", "moadim", "moadim", null]);
  eq("יד11 קישור ליום", ([["Nisan", 15], ["Sivan", 6], ["Tishri", 16], ["Tishri", 22], ["Kislev", 26], ["Tevet", 1], ["Iyar", 1], ["Adar", 14], ["Tishri", 10], ["Iyar", 9]] as [string, number][]).map(([m, d]) => machzorLink(m, d)?.href ?? null), ["/machzor/shalosh-regalim#g1", "/machzor/shalosh-regalim#g2", "/machzor/shalosh-regalim#g3", "/machzor/shalosh-regalim#g4", "/machzor/moadim/chanukah", "/machzor/moadim/chanukah", "/machzor/moadim/rosh-chodesh", "/machzor/moadim/purim", "/machzor/yom-kippur", null]);
  eq("יד8 מיקום פרק במאגר הפירושים", [chapterIndex("3", false), chapterIndex("2a", true), chapterIndex("2b", true), chapterIndex("2a", false), chapterIndex("3", true)], [2, 2, 3, null, null]);
  eq("יד9 פירוש שאינו שמור", localComment("Nobody on Genesis 1:1:1"), undefined);
  eq("יד10 פירוש שמור", String(localComment("Rashi on Genesis 1:1:1")).includes("בראשית"), true);
  eq("יד5 מחזורים", MACHZORIM.map((b) => [b.id, b.services.length, b.services.every((s) => s.parts.length > 0 && s.parts.every((p) => p[0] && p[1]))]), [["rosh-hashana", 11, true], ["yom-kippur", 10, true], ["shalosh-regalim", 39, true], ["moadim", 5, true], ["selichot", 5, true], ["tisha-beav", 3, true]]);
  eq("יד2 ניקוי טקסט", [sanitizeHtml("א < ב"), sanitizeHtml("<b class=x>שלום</b><br/>")], ["א &lt; ב", "<b>שלום</b><br>"]);
  eq("יז-ע1 שבע עליות לכל 54 הפרשות, ברצף בלי פסוק חסר בגבולות", PARASHOT.map((p, n) => {
    const [key, l] = Object.entries(aliyotData as unknown as Record<string, number[][]>)[n];
    const ok = l.length === 7 && l[0].slice(0, 2).join() === p.start.join() && l[6].slice(2).join() === p.end.join() && l.every(([c, v], i) => !i || (c === l[i - 1][2] ? v === l[i - 1][3] + 1 : c === l[i - 1][2] + 1 && v === 1));
    return ok ? "" : key;
  }).filter(Boolean), []);
  const marked = toggleShnayim(toggleShnayim({}, "gn/noach", 2, 4), "gn/noach", 2, 1);
  eq("יז-ע2 סימון שניים מקרא ואחד תרגום", [marked["gn/noach"], shnayimCount(marked["gn/noach"]), shnayimCount(toggleShnayim(marked, "gn/noach", 2, 4)["gn/noach"]), shnayimCount(undefined)], [[0, 0, 5, 0, 0, 0, 0], 2, 1, 0]);
  const grp = (en: string, order: number, ...ids: string[]) => ({ en, he: en, era: "rishon", order, comments: ids.map((id) => ({ id, sourceRef: id })) }) as unknown as CommentatorGroup;
  const merged = mergeCommentary({ 1: [grp("Rashi", 1, "R 1:1", "R 1:10")] }, { 1: [grp("Onkelos", 0, "O 1:1"), grp("Rashi", 1, "R 1:2", "R 1:10")], 2: [grp("Ramban", 2, "N 2:1")] });
  eq("יז-ע3 פירושים שהתעכבו מצטרפים במקומם ובלי כפילות", Object.values(merged).map((l) => l.map((g) => [g.en, g.comments.map((c) => c.id)])), [[["Onkelos", ["O 1:1"]], ["Rashi", ["R 1:1", "R 1:2", "R 1:10"]]], [["Ramban", ["N 2:1"]]]]);
  const seeds = [...SEED_ALL];
  eq("יג13 לכל מחלוקת יש מדריך עם תשובה לכל שיטה", seeds.filter((d) => { const g = guideFor(d.topic); return !g || g.answers.length !== d.positions.length; }).map((d) => d.topic), []);
}

{
  const at = (h: number, m = 0) => new Date(2026, 11, 23, h, m);
  const dt = { alot: at(5, 12), sunrise: at(6, 34), sunset: at(16, 40), tzeit: at(16, 58) } as unknown as DayTimes;
  eq("סבב 1: צבע השמיים לפי השעה", [at(3), at(6), at(7, 10), at(12), at(16), at(20)].map((d) => skyPhase(d, dt)), ["night", "dawn", "dawn", "day", "dusk", "night"]);
  const sh = { candles: new Date(2026, 11, 25, 16, 1), havdalah: new Date(2026, 11, 26, 17, 21) } as unknown as ShabbatTimes;
  eq("סבב 1: שבוע, ערב שבת, שבת ומוצאי שבת", [at(12), new Date(2026, 11, 25, 11), new Date(2026, 11, 26, 9), new Date(2026, 11, 26, 18)].map((d) => shabbatPhase(d, sh)), ["week", "eve", "shabbat", "after"]);
  eq("סבב 1: זמן שנותר במילים", [72, 60, 1, 2 * 1440 + 240, 1440 + 60].map((m) => untilText(m * 60_000)), ["שעה ו-12 דקות", "שעה", "דקה", "יומיים ו-4 שעות", "יום ושעה"]);
  eq("סבב 1: שעון החול בתחילת השבוע ובסופו", [weekShare(new Date(2026, 11, 19, 17, 21), sh), weekShare(new Date(2026, 11, 25, 16, 1), sh)], [0, 1]);
}

{
  const pk = PARASHOT.map((_, i) => parashaPack(i + 1));
  eq("סבב 2: לכל פרשה חמש שאלות רש״י שקיימות במקור", pk.flatMap((k, i) => (k && k.rashi.length === 5 ? k.rashi.filter((r) => !localComment(`Rashi on ${PARASHOT[i].book} ${r.r}`)).map((r) => `${i + 1} ${r.r}`) : [String(i + 1)])), []);
  eq("סבב 2: לכל פרק בתנ״ך יש תקציר ושאלה", TANAKH.flatMap((b) => (localBook(b.en) ?? []).flatMap((_, i) => { const x = bookBriefs(b.en)[i]; return x?.s && x.q ? [] : [`${b.en} ${i + 1}`]; })), []);
  eq("סבב 2: לכל מסכת מבוא, ולכל פרק משפט", TRACTATES.filter((x) => { const k = tractateNotes(x); return !k?.i || k.k.length !== 3 || k.ch.length !== mishnahText(x).length; }).map((x) => x.en), []);
  const bk = questionBank(), flat = Object.entries(bk).flatMap(([b, l]) => l.map((x) => ({ b, ...x })));
  eq("סבב 2: מאגר של אלף שאלות לפחות", flat.length >= 1000, true);
  eq("סבב 2: כל תשובה מופיעה בפסוק", flat.filter((x) => x.a !== "ה׳" && !characters(x.b).some((c) => c.name === x.a && c.ch[x.c - 1] > 0)).map((x) => `${x.b} ${x.c}:${x.v} ${x.a}`).slice(0, 5), []);
}

{
  // RFC 6238, נספח ב
  const key = base32("GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ");
  eq("קוד חד־פעמי לפי התקן", [codeAt(key, 1), codeAt(key, Math.floor(1111111109 / 30)), codeAt(key, Math.floor(20000000000 / 30))], ["287082", "081804", "353130"]);
  process.env.ADMIN_TOTP_SECRET = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ";
  eq("קוד נכון מתקבל פעם אחת בלבד", [checkTotp("287082", 59_000), checkTotp("287082", 59_000), checkTotp("000000", 59_000), checkTotp("", 59_000)], [true, false, false, false]);
  delete process.env.ADMIN_TOTP_SECRET;
  const k = Buffer.alloc(32, 7), rows = [1, 2, 3].reduce<AuditRow[]>((l, seq) => { const r = { seq, at: new Date(seq * 1000), action: "x", targetId: null, summary: `פעולה ${seq}` }; return [...l, { ...r, hash: rowHash(l[l.length - 1]?.hash ?? "", r, k) }]; }, []);
  eq("יומן שלם, יומן ששונה ויומן שנמחקה ממנו שורה", [verifyRows(rows, k).ok, verifyRows(rows.map((r) => (r.seq === 2 ? { ...r, summary: "אחר" } : r)), k).bad, verifyRows([rows[0], rows[2]], k).bad], [true, 2, 2]);
  eq("סוגיות: לכל מהלך יש מסקנה ומקום בדף", SUGYOT.filter((x) => !x.n || x.s[x.s.length - 1][0] !== "ס" || !parseUrlRef(x.r)?.book).map((x) => x.r), []);
}

{
  const pics = [...HALLS.flatMap((h) => h.l), ...PAINTED.flatMap((h) => h.l), ...PLANTS, ...MIDDOT24];
  eq("אטלס: לכל ציור שם, הסבר וציור או תמונה", pics.filter((x) => !x.n || !x.x || !(x.a || ("img" in x && existsSync(`public/items/${x.img}.webp`)))).map((x) => x.n), []);
  eq("אטלס: כל פסוק קיים", pics.filter((x) => x.v && !kitText(x.v)?.v.length).map((x) => x.v), []);
  eq("שערים: חפץ לכל מסכת", TRACTATES.filter((b) => !MOTIF[b.he.replace(/^משנה /, "")]).map((b) => b.he), []);
  eq("מיקרוגרפיה: תמונה לכל ציור", MICRO.filter((m) => !existsSync(`public/micro/${m.id}.webp`)).length, 0);
  eq("ציור לשבת ולתפילין", [mitzvaArt("לשבות בשבת").length > 0, halachaArt("Genesis.1") === null || typeof halachaArt("Genesis.1") === "string"], [true, true]);
  eq("תיאור לכל נוף", readdirSync("public/scenes").filter((x) => /-s\.webp$/.test(x) && !(SCENE_ALT as Record<string, string>)[x.slice(0, -7)]), []);
  eq("הדף היומי: חמש שאלות וארבע פסקאות", Object.entries(DAF_NOTES).filter(([k, v]) => !parseUrlRef(`${k}a`)?.book || v.q.length !== 5 || v.s.length < 4).map(([k]) => k), []);
  const q = dafQuiz([{ amud: "a", l: [{ n: 1, t: "אָמַר אַבָּיֵי: אין לוקין על לאו שבכללות." }, { n: 2, t: "אמר רב פפא אמר רבא: דבר אחד בשם חבירו." }, { n: 3, t: "רבי מאיר אומר: נמכרת לצרכי עולות ודמיה חולין." }] }]);
  eq("מי אמר: נחתך מן הדף, ושרשרת מסירה מדולגת", q.map((x) => [x.right, x.quote, x.options.includes(x.right)]), [["אביי", "אין לוקין על לאו שבכללות", true], ["רבי מאיר", "נמכרת לצרכי עולות ודמיה חולין", true]]);
  eq("כיוון במפה", [windTo([35, 31], [35, 33]), windTo([35, 31], [37, 31]), windTo([35, 31], [33, 29.3])], ["צפון", "מזרח", "דרום־מערב"]);
  eq("לכל מפה תיאור מלא במילים", ALL_MAPS.filter((m) => mapWords(m).length !== m.p.length || mapWords(m).some((x) => /NaN|undefined/.test(x))).map((m) => m.id), []);
}

if (fail) {
  console.error(`${fail} בדיקות נכשלו`);
  process.exit(1);
}
console.log("כל הבדיקות עברו");
