# ספר הקודש — פלטפורמת ספריית קודש

## מטרה
אתר ספריית קודש מודרני בעברית מלאה (RTL) המרכז תנ״ך, משנה, תלמוד בבלי ותלמוד ירושלמי, תוספתא, מדרש רבה, משנה תורה ושולחן ערוך עם המפרשים הקלאסיים,
ופיצ׳ר ייחודי: **מפת מחלוקות לפי מפרש**.

## טכנולוגיה
- Next.js (App Router) + TypeScript + Tailwind CSS v4. `<html lang="he" dir="rtl">`.
- פונטים: `Frank Ruhl Libre` (400–900) לטקסט מקור מנוקד (`line-height: 1.9`), `Heebo` לממשק, `Noto Rashi Hebrew` (`--font-rashi`, `.font-rashi`) לכתב רש״י —
  כולם מ-Google Fonts ב-`<link>` ב-layout.
- ערכות נושא: **לילה = ברירת המחדל** (עור וזהב: רקע `#14100B`, זהב `#E2B65C`), יום `#FAF8F5`, ספיה/קלף `#F4ECD8` — משתני CSS על `html[data-theme]`, נשמר ב-`localStorage`.
  `--gold` כהה יותר ביום/קלף (ניגודיות AA לטקסט). מחלקות עיטור ב-globals.css: `orn-title`, `orn-h`, `orn-rule`, `sefer-frame`, `tevah`, `gilt`, `seal`, `daf-*`.
- מסד נתונים: Prisma 7 + SQLite (`file:./dev.db`), דרך המתאם `@prisma/adapter-libsql` (`src/lib/db-client.ts`; הכתובת ב-`prisma.config.ts` וב-`prisma/url.ts`). הסכמה ללא תכונות ייחודיות ל-SQLite (ללא enum, מחרוזות בלבד) — מעבר ל-PostgreSQL = שינוי `provider`, המתאם ו-`DATABASE_URL` (ראו `DEPLOY.md`).

## מקורות נתונים (Sefaria, ללא AI)
- דף יומי: `https://www.sefaria.org/api/calendars` → הפריט שבו `title.en === "Daf Yomi"` (`displayValue.he`, `url`).
  פריטי לוח שאינם מספרי הספרייה (רמב״ם יומי, הלכה יומית...) מסוננים.
- טקסטים ומפרשים — שלושה שלבים (נבדק מול ה-API החי; `texts?commentary=1` מחזיר מגה-בייטים של הלכה/חסידות ונופל ב-504 בפרקים עמוסים):
  1. טקסט המקור: `/api/texts/{ref}?context=0&pad=0` → `he` משוטח לקטעים ממוספרים 1..N (ירושלמי: עומק 3).
  2. רשימת המפרשים: `/api/links/{ref}?with_text=0`, מסונן ל-`category` ∈ {`Commentary`, `Targum`}, מוצמד לקטע לפי `anchorRef`
     (טווח → תחילתו; עוגן עמוק מהקטע → הקטע המכיל). פירוש המקושר לכמה פסוקים מופיע בכל אחד מהם (כמו ב-Sefaria).
  3. טקסטי הפירושים: `/api/bulktext/{ref1|ref2|...}` לפי ה-`sourceRef` המדויק, במנות של ~1800 תווים, מקביליות 4.
     המפרשים המרכזיים (`PRIMARY` ב-`commentators.ts`) + המצוטטים במפת המחלוקות נטענים מראש; השאר — לפי דרישה דרך `/api/commentary/{ref}?segment=N&names=...`.
- Sefaria מגבילה קצב (429): `getJson` מגביל ל-4 בקשות במקביל, ממתין ומנסה שוב (`Retry-After`), ומדווח על פירושים שלא נטענו (`failedRefs`, `warning`) — לא מסתיר.
- דיבור המתחיל: `splitDibur` ב-`text-utils.ts` — הדגשה, מקף, תוויות מיקום (בד״ה, במשנה), כותרות פרק, ונקודה (רק באימות מול טקסט המקור).
  התאמת טקסט: `normalizeHebrew` / `diburMatches` (ניקוד, מקף עליון, שם ה׳, אותיות סופיות, חילופי נוסח).
- מקורות חיצוניים במפת המחלוקות (משנה תורה, סוגיה אחרת): `/api/quote?ref=` — רק refs שרשומים במסד.
- כל הלוגיקה ב-`src/lib/sefaria.ts` (ללא תלות ב-Next, משמשת גם את הסקריפטים).
- מצב בדיקה ללא רשת: `SEFARIA_MOCK=1` קורא תשובות אמיתיות מוקלטות מ-`fixtures/http/` (הקלטה: `npm run fixtures:record`, שמפעיל `SEFARIA_RECORD=1`).

## מבנה
- `src/app/page.tsx` — דף הבית (דף יומי, קפיצה למראה מקום, מדפי ספרייה, "המשך מאיפה שעצרת").
- `src/app/study/[ref]/page.tsx` — מסך לימוד: ניווט | טקסט (נקי/צורת הדף) | חלונית עומק (מפת מחלוקות / כל המפרשים).
- `src/app/disputes/page.tsx` — חקר מחלוקות רוחבי + השוואת זוגות מפרשים.
- `src/lib/catalog.ts` — קטלוג כל הספרים (שמות Sefaria, שמות עבריים, מספר פרקים/דפים). ארבעת הקורפוסים הראשונים ידניים;
  תוספתא/מדרש/הלכה ב-`src/data/catalog-extra.json`, שנוצר ב-`scripts/gen-catalog-extra.ts` (ספרים מורכבים → הצומת הראשי, פרקים ריקים בסוף מושמטים).
- `src/lib/refs.ts` — המרת מראי מקום (עברית ↔ Sefaria), גימטריה, נרמול כתובות.
- `src/lib/commentators.ts` — סיווג מפרשים (ראשונים/אחרונים/תרגומים).
- `prisma/schema.prisma`, `prisma/seed.ts`, `src/data/disputes-seed.ts` — מחלוקות מוכנות מראש.
- `scripts/extract-disputes.ts` — CLI: משיכת קטעים ומפרשים ממראה מקום, פלט JSON מובנה, וייבוא למסד.
- מחלוקות מהקהילה: `/disputes/new` → `Suggestion` → אישור ב-`/admin` (cookie HMAC לפי `ADMIN_PASSWORD`; בלי סיסמה: פתוח בפיתוח, חסום בייצור).
  אימות חי משותף: `src/lib/dispute-validate.ts` (עורך, הצעות, verify-seed).
- התקדמות ונתונים אישיים — בדפדפן בלבד (`createLocalStore`): `stats.ts`, `plans.ts`, `reminders.ts`, `reader.ts` (הגדרות, הערות, דף מקורות).
- חברותא: `ChavrutaRoom`/`ChavrutaMessage` + `/api/chavruta` (סקירה כל 2.5 שניות; נוכחות בזיכרון המופע). דף מקורות: `/sheet`, שיתוף דחוס ב-`#s=`.
- PWA: `public/sw.js` (נרשם רק בייצור), `src/app/manifest.ts`, `/offline`. שינוי באסטרטגיית המטמון → לשנות את שמות ה-caches ב-sw.js.
- השוואת נוסחים: `/compare/[ref]?a=&b=` — `src/lib/versions.ts` (ניקוי, LCS על מילים, 3 רמות) + `getHebrewVersions`/`getVersionSegments` ב-`sefaria.ts`
  (`/api/texts/versions/{index}`, `/api/texts/{ref}?vhe=`; בלי תרגומים ובלי מהדורות Copyright). כל המהדורות ב-Sefaria חולקות את מבנה האינדקס — מיישרים לפי path.
- "שאל" (`/ask`, `/api/ask`, Ctrl+K): `src/lib/ask.ts` — **בלי AI**. ניתוח טהור (`parseQuestion`, `findRef`, `scoreDispute`, נבדק ב-selftest) מזהה מפרשים
  (שמות KNOWN + כינויים, גם עם אותיות שימוש), מראה מקום (חלון מילים שמתחיל בשם ספר; שם ספר לבד = מקום רק אם הוא כל השאלה), ומילות תוכן.
  התשובה: טקסט + `getSegmentCommentary`, מחלוקות (לפי מקום / שני מפרשים בשיטות שונות / מילים), פרופיל מפרש, נושא Sefaria (`getNameInfo` → `/api/name`,
  `getTopic` → `/api/v2/topics/{slug}?with_refs=1`, נשמר מצומצם), `lookupWord`, `searchLibrary`. כל חלק נכשל בנפרד ומדווח ב-`problems`.
- שלב 11 (`UPGRADES.md`): `src/lib/extras.ts` (עזרים טהורים: זמן קריאה, פריט היום, יחידה אקראית, ברכה), `src/lib/toast.ts` + `<Toaster/>`
  (הודעות; `copyText`), `src/lib/bookmarks.ts` (`sefer:bookmarks`), `/random` (פרק/מחלוקת אקראיים), `src/components/ui/*` (BackToTop, OnlineStatus,
  GlobalPrefs — `reduce-motion` על html, BookLoader). `applyTheme`/`cycleTheme` ב-ThemeSwitcher. שאל: `specialIntent` (לימוד יומי/אקראי, שימו לב — `askNorm`
  ממיר אותיות סופיות, לכן בביטויים רגולריים כותבים "דפ", "רמבמ"), `segmentNoun`, `relatedQuestions`. כותרות אבטחה ב-`next.config.ts`.
- שלב 12 (`ROADMAP-700.md`, בסבבים — `[x]` רק למה שבוצע ונבדק): `src/lib/lashon.ts` (גימטריה, אתב״ש/אלב״ם, תעתיק, תאריך עברי ועומר דרך Intl,
  `suggestBooks` — מרחק עריכה), `src/data/glossary.ts` (מילון מובנה, עריכתי), `src/lib/dispute-extras.ts` (דומות, שאלות לדיון, CSV, RSS),
  `src/lib/achievements.ts`, `src/lib/library-prefs.ts` (מועדפים, "לקרוא אחר כך"). דפים: `/tools`, `/dictionary`, `/library`, `/book/[name]`,
  `/disputes/[id]`, `/about`, `/help`, `/accessibility`, `/credits`; API: `/api/disputes` (JSON/CSV, CORS), `/disputes/feed.xml`, `/api/health`.
  שאל: `toolIntent` (חישוב מקומי — חוזר מיד, בלי רשת), ראשי תיבות מהמילון, תיקון כתיב בשם ספר לפני סימן. `SiteFooter` מוסתר במסך הלימוד/ההשוואה.
  `DisputeDTO.createdAt` (ISO, אופציונלי). `tooMany(sec)` שולח Retry-After.
- 12ב: `src/lib/zmanim.ts` (שקיעה/צאת הכוכבים באלגוריתם Almanac, 15 ערים, `shabbatTimes`), `applyDivineName` ב-`reader.ts` (שם הוי״ה → ה׳/ד׳, בכל `SourceText`),
  הגדרות חדשות ב-`ReaderSettings` (godName, letterSpacing, ruler, warm, autoNight, gilt, uiScale) שמוחלות ב-`GlobalPrefs` (data-gilt, warm-eyes, --reader-ls, סרגל קריאה);
  `/settings`, `/disputes/stats` (`pairStats`, `commentatorStats`, `rivalsOf`), `/changelog` (`src/data/changelog.ts` — לעדכן בכל סבב),
  `components/search/SearchExtras.tsx` (ספרים/מחלוקות/מפרשים/הערות/סימניות/דף מקורות בחיפוש). `src/proxy.ts` (Next 16 — במקום middleware):
  `MAINTENANCE_MODE=1`, `ACCESS_LOG=1`. `src/instrumentation.ts`: `envWarnings` בעלייה + `onRequestError`. `scripts/check-links.ts` (`npm run check:links -- <url>`),
  `.github/workflows/ci.yml`, `Dockerfile`, `DEVELOPERS.md`. manifest `share_target` → `/ask?q=`.
  `createLocalStore`: מערך בלי migrate נשמר כמערך (באג שתוקן — קודם חזר תמיד ריק); אובייקט מתמזג עם ברירת המחדל.
- 12ג: `src/data/parashot.ts` (`parashaOf`, `parashotInChapter`, `findParasha` — דורש המילה פרשת/פרשה), `src/data/holidays.ts` (`findHoliday`; כל ref חייב לעבור `parseUrlRef`),
  `dayTimes`/`DAY_TIME_LABELS` ב-`zmanim.ts` (שעות זמניות גר״א), `parseDateExpr` ב-`extras.ts`, `getDailyLearning(date?)` (בלי תאריך — אותו URL, ה-fixtures תקפים).
  שאל: `AskAnswer.brief` (`briefOf`), סוג סעיף `sources`, `search.exact`, `whereWritten`, כוונת `daytimes`; `askMetaStore` (`sefer:ask-meta`) לזמן ולשאלות פופולריות.
  `dispute-extras`: `eraTimeline`, `quizQuestion` (rand מוזרק לבדיקות), `disputesInParasha`, `disputesOnDaf`. `/disputes/quiz` (`sefer:quiz`).
  `stats.hours` + `hourProfile`/`studiedOnDay`/`monthlyReport`; `PlanProgress.paceEta`; `src/lib/search-utils.ts`; `src/lib/error-log.ts` (`sefer:client-errors`, מאזינים ב-`GlobalPrefs`).
  הגדרות חדשות: `celebrate`, `toastLong`.
- 12ד: `src/data/authors.ts` (`bookAuthor`), `whoWrote`/`differenceTerms` ב-`ask.ts`, `src/lib/ask-cache.ts` (`cachedAnswer` — דף שאל ו-`/api/ask` עוברים דרכו), `src/lib/progress-extras.ts` (טהור: רמות, פסיפס, חזרות, `yearSummary`, `noteTags`, `mergeBackupValue`…),
  `src/lib/sheet-extras.ts`, `holidayOn`/`nextHoliday`/`ORDINAL_DAY` ב-`holidays.ts` (לוח ארץ ישראל), `suggestParasha` (מקבל פונקציית מרחק — `editDistance`), `glossaryQuestion`, `possibleDuplicates` ב-`dispute-extras`, `latinBooks` ב-`search-utils`.
  `parseHebrewRef` מחזיר `rangeEnd` לטווח פרקים; `normalizeHebrew` משמר מקף אחרון. `/calendar`, `/open` (protocol handler), `/embed/disputes/[id]` (ב-`next.config.ts` רק `/embed/` בלי XFO), `/disputes/cards`, `/api/admin/suggestions/export`, `/api/daily?date=`.
  `src/proxy.ts`: `overGlobalLimit` לכל `/api/` חוץ מ-health. הגדרות חדשות: `uiFont`, `colorblind`, `bigTargets`, `haptics`, `autoFocus`, `numerals` (`segNumLabel`). `haptic()` ב-`reader.ts`.
  מאגרים חדשים: `sefer:journal`, `sefer:dispute-cards`, `sefer:fav-pairs`, `sefer:sheets`, `sefer:search-meta`, `sefer:jump-history`, `sefer:dedications`, `sefer:library-view`, `sefer:glossary-quiz-best`, `sefer:install-dismissed`, `sefer:dispute-draft` (localStorage ישיר). `Bookmark.note`, `ReminderSettings.text`, `stats.books`.
- 12ה: `src/lib/study-extras.ts` (כוכבים + חזרה מרווחת `nextReviewAt`/`dueStars`, מחברת `chapterNotesStore`, ביקורים `visitsStore`/`mostRepeated`, העדפות `commentPrefsStore`/`depthTabStore`/`lastSegmentStore`/`scaleByViewStore`/`viewByCorpusStore`, `highlightKeywords`, `mySuggestionsStore`, `backupDue`),
  ב-`plans.ts`: `TEHILLIM_MONTH`/`hebrewMonthDays`, `avotChapterForShabbat`, `skipToday`, `planToIcs`; ב-`progress.ts`: הקפאת רצף (`freezeCandidate`, `streakOf`); `wordCountQuestion`/`halakhaQuestion` ב-`ask.ts`; `diffReport` ב-`versions.ts`; `bookSearchPaths` ב-`search.ts` (חיפוש בספר — `book=`).
  API: `GET /api/suggestions?ids=` (מצב הצעות), `POST /api/admin/disputes/import`. CSP ב-`src/proxy.ts`. `npm run db:backup`, `npm run test:e2e` (`BASE_URL`).
  חיפוש Sefaria מדפדף לפי `start` (שולחים גם `from`). שמות קבצים להורדה — באותיות לטיניות (בדפדפנים מסוימים שם עברי הופך ל-"download").
- 12י: `study-maps.ts` (ציר דורות, מבנה סוגיה, תורות; טהור) + `components/study/StudyMaps.tsx`, `perakim.ts`, `shortcuts.ts`, `data/yahrzeits.ts`, `CommentTools.tsx`. API: `/api/margins/[ref]`, `/api/page/[ref]`, `/api/comment-links`. ספרים נוספים: `scripts/gen-catalog-more.ts` → `data/catalog-more.json` (שתי בקשות במקביל לכל היותר, Sefaria מחזירה 429). חלונות: `InfoDialog` (portal ל-body).
- 12יא: `qr.ts` (מקודד QR, הושווה מול qrcode-terminal) + `ui/QrCode.tsx`, `/api/scans/[ref]` + `ScanDialog.tsx`, `recordings.ts` (IndexedDB) + `SegmentRecorder.tsx`, `room-signals.ts` (מוביל, שם והדגשות עוברים כהודעות בחדר; חדר עם שם נשמר 183 יום), `suggestion-queue.ts` (תור בלי רשת), `web-vitals.ts` (מוצג ב-/admin), `SwitchScan.tsx`, `DafLineNumbers.tsx`, `connection-groups.ts`. בדיקות רכיבים ב-selftest עם `renderToStaticMarkup`.
- 12ז: `src/lib/search-ops.ts` (אופרטורי חיפוש), `src/lib/audit.ts` (יומן פעולות מנהל), `reading-tools.ts` (`colorTeamim`, `partialNikud`, `commentLang`, `quickDafJump`…), `dispute-extras.ts` (תחומים/תגיות/רשת/מחלוקת השבוע); מודלים חדשים `AuditLog`, `Report`; מחיקת מחלוקת היא הסתרה (`?hard=1` למחיקה סופית),
- 12ו: `src/lib/reading-tools.ts` (טהור: `glossify`, `markTalmudStructure`, `markTanakh`, `heatLevels`, `timelineWindow`, `battleRounds`, `liveQuoteCheck` — מרכאות ASCII בלבד כמו בשרת, `DISPUTE_TEMPLATES`, `parseNoteQuery`, `handQueue`…),
  `src/lib/share-links.ts`, `src/lib/dispute-prefs.ts` (`sefer:dispute-parchment`), ב-`offline.ts`: `offlineMetaStore`/`offlinePrefsStore` ו-`offlineMaintenance` (רץ מ-`PwaRegister`), ב-`sheet-extras.ts`: `safeSheetImage`/`versionDiff`, ב-`reminders.ts`: `reminderTimes`/`dueReminderSlot`.
  API: `/api/context?ref=&n=`, `/api/admin/verify`. `QuickAsk` מרונדר מ-`SiteHeader` (Ctrl+K). `bareDaf` ב-`refs.ts`; "חיפוש: …" בשאל = חיפוש בלי זיהוי. `filterMenu` ב-`search-utils.ts` (תפריט טלפון).
  `cleanSnippet` (search.ts) חייב להחזיר HTML מאוזן — `<b>` פתוח שובר hydration ברשימות. `highlightMatches` (browser-tools) מתאים על פני כמה צמתי טקסט.
- פריסה: `DEPLOY.md`.

## כתובות (refs)
- פורמט URL של Sefaria: רווחים → `_`, הנקודה הראשונה מפרידה ספר/סימן (ונקודות נוספות = מיקוד בפסוק/קטע): `Bava_Metzia.2a`, `Genesis.1`, `Jerusalem_Talmud_Berakhot.1`.
- מחלוקות נשמרות לפי `ref` ברמת פרק/עמוד + מספר `segment`.

## הנחיות עבודה
- בסוף כל שלב: `npx tsc --noEmit` ו-`npm run build` חייבים לעבור; סימון `[x]` ב-`PROGRESS.md`; `git commit`.
- דפים שתלויים ב-Sefaria הם דינמיים (לא נשלפים בזמן build).
- אין קוד חלקי או TODO. כל שגיאת רשת מוצגת למשתמש בצורה ידידותית עם אפשרות לנסות שוב.
- תוכן מחלוקות הוא סיכום עריכתי; הציטוט המלא נטען חי מ-Sefaria לפי `sourceRef`.
- בדיקות ללא רשת: `npm test` (מנתח מראי מקום + צנרת Sefaria מול הקלטות אמיתיות). שינוי בצורת הבקשות ל-Sefaria מחייב
  `SEFARIA_PERSIST=0 npm run fixtures:record` (בלי המטמון הקבוע, אחרת לא מוקלט כלום).
- שינויי סכמה: רק `npx prisma db push` (תוספתי). לא להריץ `db:reset` / `--force-reset` בלי אישור המשתמש.
- בדיקות חיות מול Sefaria: `npm run verify:live` (הדף היומי ו-16 פרקים/דפים מכל הקורפוסים: עוגנים, בדיקה צולבת מול sourceRef,
  טקסטים חסרים, ושיעור הדיבורים המצוטטים בפועל בטקסט) ו-`npm run verify:seed` (עיגון המחלוקות המוכנות ומקורותיהן, וכל טקסט בתוך מירכאות בציטוט — אות באות מול ה-sourceRef או הדיבור הסמוך, `checkQuotes`).
- מאחורי פרוקסי (סביבות ענן): `NODE_USE_ENV_PROXY=1` כדי ש-`fetch` של Node יכבד את `HTTPS_PROXY`.

## סקילים קבועים ו-PROGRESS.md
- אחרי שינוי קוד או תוכן: להריץ את הסקיל `sefer-hakodesh-qa`.
- עבודה כבדה (סריקות, טסטים, סקירה): `multi-agent-orchestrator`. מחקר ברשת: `agent-reach-research`. אבטחה (לפי בקשה בלבד): `strix-security-audit`.
- לקרוא את `PROGRESS.md` לפני עבודה ולעדכן בסוף (`[x]` רק למה שבוצע ונבדק).
- הסקילים נמצאים ב-`~/.claude/skills/`.
- 12יב: **העיצוב הוחלף** (מה שכתוב למעלה על עור, זהב ו-Heebo אינו עדכני): Frank Ruhl Libre לכותרות ולטקסט, IBM Plex Sans Hebrew לממשק, משטחים שטוחים,
  אייקוני קו בלבד (`components/ui/Icon.tsx`, בלי אימוג׳י). שלושה מצבים: night (כחול לילה), day (תכלת בוקר), sepia (קלף).
  ספרים: אחרי כל שינוי ב-`../book` מריצים `npm run library` (הטקסט, הפסוקים והמפתחות) ומפעילים מחדש את השרת, כי הספריות שומרות את ה-JSON בזיכרון.
  `src/lib/sifrei-enrich.ts` (מפתחות, נושאים, חיפוש), `components/sifrei/*` (UnitReader, BookMode), `components/book3d/PageFlip.tsx` (דפדוף).
  סידור: `content/siddur` (CC0), `src/lib/siddur.ts`, `siddur-day.ts` (מה נאמר היום, נבדק ב-selftest). מצפן: `src/lib/compass.ts`.
  `npm run test:e2e` עם `PW_CHANNEL=chrome` משתמש בכרום המותקן. כתובת חיצונית שה-Service Worker מביא חייבת להופיע ב-connect-src.
- 12יג: הגופנים מקומיים (`public/fonts`, `scripts/fetch-fonts.mjs`). תמונות שיתוף ומסכי פתיחה: `scripts/gen-og.mjs` (להריץ אחרי הוספת מחלוקת). תמונות המדריך: `scripts/gen-guide.mjs`. נגישות: `npm run test:axe`. ספרים בעלי מבנה מיוחד: `src/data/live-texts.ts`. חברותא: `src/lib/room-bus.ts` חי בזיכרון של מופע אחד. בדף סטטי (`revalidate`) קריאה ל-Sefaria חייבת לעבור ב-`unstable_cache`, אחרת הדף נופל ב-500.
- 12טז: רכיבים משותפים לדפים: `ui/BookCover.tsx` (כריכה ב-CSS לפי תחום), `ui/EmptyState.tsx` (`EmptyState`, `NextSteps`), `ui/InfoPage.tsx` (כותרת, תוכן עניינים בצד, דפים קרובים). מראה מקום קריא (סימן, סעיף, משנה): `src/lib/ref-text.ts`. מספר ושם עצם: `src/lib/count.ts`.
- 12יז: הכריכות האמיתיות. `scripts/gen-covers.mjs` בונה את `public/covers` ואת `src/data/covers.json` (קורא מ-`../book`, דורש Playwright). כריכת פרשה חדשה: לשמור ב-`art/parashot/<id>.jpg`, להריץ `npm run covers:parashot` ואז `scripts/gen-og.mjs`; ההנחיות לפרשות החסרות ב-`art/parashot/README.md`. רכיבים: `ui/BookCover`, `ui/MiniCover`, `ui/CoverZoom`, `library/CoverWall`; עזרים: `src/lib/covers.ts`. הגנות: `src/lib/request-guard.ts` (מקור הבקשה, הגבלת קצב), `npm run check:secrets`. `apiError` מציג רק הודעות בעברית; השאר ביומן השרת. רשימת הרעיונות: `IDEAS-100.md`. ציורי המקור ב-`art/parashot` אינם בגיט; בלעדיהם לא להריץ את `gen-covers` המלא, כי הוא יחליף את כריכות הפרשות בכריכת החומש. אחרי בנייה מחדש של קובצי ה-PDF מ-`../book` מריצים `npm run covers:pdf`. דף השבוע: `/week` (`src/lib/week-parasha.ts`, `getWeekReading` לפי ארץ ישראל ומנהג הספרדים), העליות ב-`src/data/aliyot.json` (`scripts/gen-aliyot.mjs`), הסימון ב-`sefer:shnayim`. סרגל תחתון: `ui/TabBar.tsx`, רק בדפים שב-`SHOW`.
- טעינת מפרשים: `fetchTexts` שולף לבד (v3) את ארבעת הראשיים ואת הארוכים, ומאחד את השאר ל-bulktext, כדי לחסוך בקשות (429 של Sefaria = המתנה של 10 שניות, משותפת לכל הבקשות דרך `coolUntil`). מסך הלימוד מקבל שני גלים: `streamCommentary` → `first`, `late`; המיזוג ב-`commentary-merge.ts`.
- כריכות 39 ספרי התנ״ך: `npm run covers:books` (מצייר על הציורים מ-`../book` פס תחתון אחיד, פסוק וגוון לכל אחד מתרי עשר), ואז `node scripts/gen-og.mjs books <קודים>`. הפסוקים ב-`src/data/cover-verses.json`, נבנים ומאומתים מול Sefaria ב-`scripts/cover-verses.mjs`. ציורי הנביאים שמורים ב-`art/nevim` (לא בגיט) ומשמשים את `gen-scenes`.
- משנה, תלמודים, תוספתא, מדרש, הלכה, מוסר, מחשבה, זוהר וסידור: כריכה לכל סדר או קבוצה (`SEDER` ב-`gen-covers.mjs`) (`public/covers/seder-*.webp`, `src/data/seder-covers.json`), ובגרסת ‎`-b`‎ בלי שם ש-`ui/BookCover` כותב עליה את שם הספר (`sederCover`, `coverText` ב-`covers.ts`). ציורי המקור ב-`art/mishnah` (לא בגיט).
- לרוב ספרי הנביאים והכתובים (מקור הכתובים ב-`art/ketuvim`, לא בגיט) יש ציור מורכב ב-`art/tanakh` (לא בגיט): שמיים ועיגול מציור אחד, סצנה מציור אחר, וחפצי הפינה. הטבלה `SCENES` ב-`scripts/gen-scenes.mjs`; `npm run covers:scenes`, ואז `covers:books`. בלי הקבצים האלה הכריכה חוזרת לציור המקורי מ-`../book`.
- החלפת כריכה באותו שם קובץ מחייבת להעלות את מספר `COVERS` ב-`public/sw.js`.
- 12יח: מחזור, סליחות ותשעה באב: `/machzor`. תוכן העניינים ב-`src/data/machzor.json` (`node scripts/gen-machzor.mjs`), קטעים שנטענים חי ב-bulktext דרך `getLiveParts` (המהדורה של ראש השנה ב-Sefaria: רישיונה אינו ידוע ואין לשמור אותה), והסליחות (נחלת הכלל) ב-`content/siddur/selichot.json`. `splitLong` מחלק קטע ארוך לפסקאות בלי לשנות מילה. הסידור והמחזור חולקים את `SiddurReader` ו-`PrayerPart`; בטלפון ובמצב תפילה הכלים ב-`PrayerDock` (`daily={false}` = בלי סימון לפי היום). `PDF`: אחרי שינוי כריכות הספרים, `node scripts/gen-covers.mjs volumes && node scripts/pdf-volumes.mjs`. מפתחות כריכה מיוחדים: MACHZOR, REGALIM, SELICHOT, KINOT, CHAFETZCHAIM, BENISHHAI (הקישורים שלהם ב-`OWN` שבקיר הכריכות). ב-`live-texts.ts` שתי כתובות מופרדות ב-`|` מוצגות ברצף.
- 12יט: יום הכיפורים, שלוש רגלים, הצומות ותשעה באב נשמרים ב-`content/siddur/machzor.json` מוויקיטקסט (CC BY-SA 4.0, חובה לשמור את הייחוס בתחתית הדף וב-/credits); ההמרה ב-`scripts/wikisource-siddur.mjs`. חפץ חיים ובן איש חי ב-`content/texts` (`scripts/gen-texts.mjs`, `src/lib/local-texts.ts`). `searchMachzor` מחפש בכל המחזורים. "יאהדונהי" נעטף ב-`.sd-kav` ומוסתר עד שמדליקים את כוונת השם. `instrumentation.ts` מכין את הקטעים החיים של ראש השנה ברקע רק כשאין בקשות אחרות ל-Sefaria (`globalThis.sefariaAt`).
- 12כ: `content/comments` (`scripts/gen-comments.mjs [תיקיית ביניים] [--cached]`, `src/lib/comment-store.ts`): טקסטי המפרשים המרכזיים שרישיונם פתוח, קובץ לכל חיבור עם פרקים דחוסים; `fetchTexts`/`bulkText` קוראים משם קודם, והשאר (CC-BY-NC, זכויות יוצרים) חי מ-Sefaria. `SEFARIA_LOCAL=0` מכבה; ב-mock וב-record המאגר אינו פעיל. מחזור ראש השנה מוויקיטקסט, חוץ משלושה קטעים חיים (מפתח שמתחיל באות לטינית). מפתח `sid:<קבוצה>:<n>` ב-`machzor.json` מפנה לחלק מהסידור. `g` בתפילה = שם החג. תיקוני הדפסה במקור: `FIX` ב-`gen-machzor.mjs`. הבדלי נוסח לבדיקה בספר: `HAGAHA-MACHZOR.md`.
- תוכנת Windows: `npm run dist` (כ-3 דקות). פורט קבוע 47613 ב-`electron/main.cjs`, כי הנתונים האישיים ב-localStorage שייכים לכתובת; אין לחזור לפורט אקראי. קובצי ה-PDF אינם נארזים: `setupPdfDownloads` מוריד כל אחד מהאתר החי. מסד הזרע הנקי נבנה ב-`prep-standalone`. תיקיית תוכן חדשה ב-`content` חייבת להתווסף גם שם וגם ב-`outputFileTracingIncludes`.

## עלונים, סיפורים ושערים
- `src/data/kids.json` (54 פרשות: `a` סיפור לקטנים, `b` המשך, `q` שאלות, `w` מילים, `mo` שמות ציורים מ-`kid-art.ts`), `story-halacha.json`, `gates.json`. הפסוקים והגמרא נחתכו מהמקור ולא הוקלדו: לא לערוך ציטוט ביד.
- `hebrew-year.ts`: לוח עברי וסדר הפרשות בארץ ישראל, במכשיר בלבד. תאריך לידה לא נשלח ולא נשמר.
- `families.json`: שמות עם פסוק; בשער, `r` הוא מקור שאינו פסוק.
- `holidays.json`: 11 חגים באותו מבנה, עם `essay` ו-`story`. `quiz-data.ts` משותף ל-`/learn` ול-`/teach/game`.
- עמוד `/alon` הוא A4 קבוע. אחרי שינוי עיצוב לבדוק שאין גלישה בכל הגילים, ולהדפיס ל-PDF. `<header>` ו-`<nav>` נעלמים בהדפסה, לכן כותרת של דף מודפס היא `div`.
- בציורים אין פני אדם. בדפים מודפסים השם נכתב ה׳ (`softName`).

## דפי לימוד (12כא)
- שערי לימוד: `src/data/gates.json`, מזהה ייחודי לכל שער. ציטוט נחתך מהמקור ולא מוקלד. שער בלי פסוקים מסומן `plain`.
- הדפסה תמיד בצבעי יום (סוף `globals.css`). ב-`header` מודפס הכותרת נעלמת, לכן משתמשים ב-`div`.
- רשימת הנושאים והמצב: `TOPICS-80.md`.
- חק לישראל: `content/chok/*.json` נבנה מראש. אין להשלים פרקים חסרים בלי מקור.
- שפות, מפות וציורים: `src/data/world/*.json`, `src/data/maps.json` (ציור ב-`src/lib/maps.ts`, מסגרת לפי `f`), `src/data/gate-art.ts` (המפתח הוא כותרת הפריט ב-`gates.json`), `src/data/sages-list.json`, `src/data/teamim.json`, `src/data/remembrance.json` (נוסח הסידור המקומי ותורת אמת, CC-BY-NC).
- 13ב: התנ״ך המלא ב-`content/tanakh` (`src/lib/tanakh-local.ts`), משמש את `/pesukim`, `/parallels`, `/kings`, מפת המילה בחיפוש, וגיבוי ל-`getRawText`. לא להשתמש שם ב-`normalizeHebrew`. דף חדש: להוסיף ל-`MORE_PAGES` ול-`MENU_GROUPS` ב-`SiteHeader`, ל-`new-pages.ts` ול-`sitemap-data.ts`.
- 13כו: CSP בלי `unsafe-inline` לסקריפטים. `src/lib/csp-hashes.ts`: דף שנבנה מראש מקבל טביעות אצבע מקובץ ה-HTML שלו, ודף דינמי מקבל nonce. לכן אין `generateStaticParams` ריק (דף שנבנה בביקור הראשון ונשמר): או רשימה מלאה עם `dynamicParams = false`, או `force-dynamic`. אחרי בנייה: `npm run check:csp`. סיכומי הדף היומי: `src/data/daf-notes.json`.

- 13כח: אולמות הציורים הצבועים ב-`src/data/atlas-painted.ts` (חיתוך מגיליונות: `scripts/gen-items.mjs`, המקור ב-`art/foods`, לא בגיט; תיקוני כתב בציור: `scripts/fix-art.mjs`, לפני החיתוך). מאפיין `data-board` שייך גם ללוח הקיר וגם לחידונים: לכתוב תמיד בורר מלא. בהדפסה הצבעים של מצב היום נקבעים בבלוק האחרון של `globals.css`.
- 13ל: `@property` תופס את שם המשתנה בכל האתר: `--h` שהוגדר כאחוזים איפס את גובה הספרים במדף. לתת תמיד שם עם קידומת. שדרה וגב לספרים: `ui/Binding.tsx`, `binding.css`, הצבע ב-`--bc`. כללי מגע כלליים ב-`@layer base`, אחרת הם דורסים את Tailwind. החלפת קובץ ב-`public/scenes` או `public/items` באותו שם מחייבת להעלות את `PICS` ב-`public/sw.js`. `/library` ו-`/sifrei` סטטיים: לא לקרוא בהם `searchParams`.
- 13לא: אחרי שינוי בטקסט של פרשה: `npx tsx --conditions=react-server scripts/gen-word.ts <תיקייה> [ids]` (`ART` = תיקיית art), ואז `scripts/gen-word.ps1 <תיקייה>` (צריך Word) (הוא מריץ בסוף את `word-private.mjs`, שמסיר מהקובץ את שם המשתמש במחשב), ואז `gen-word.ts --sizes`. קובץ PDF של פרשה כבר לא נבנה מ-`../book`, ולכן לא מריצים עליו `covers:pdf`. תיקוני טקסט קבועים ומאמרים שאינם ב-`../book`: `scripts/library-fixes.mjs`, `scripts/library-extra.txt`.
- 13לב: איחוד מאמרים דומים וקיצור חזרות: `scripts/library-merge.json` (`merge` ואחריו `merge2`, לפי חתימת הנוסח הישן, מוחל ב-`fixBlocks`; הרצה חוזרת אינה משנה דבר). שינוי במאמר ב-`../book` שאוחד משנה את החתימה, והאיחוד שלו לא יחול. כרכי ה-PDF של הספרים נבנים מן האתר ולא מ-`../book`: `gen-word.ts <תיקייה> --volumes [שמות]`, ואז `gen-word.ps1 <תיקייה> <תיקייה זמנית ל-Word> public/pdf`, ואז `--sizes`. הטווחים ב-`VOLUMES` תואמים לכריכות ב-`art/volumes`. לא להריץ עליהם `pdf-volumes.mjs`.
