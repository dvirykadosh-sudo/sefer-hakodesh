/**
 * בדיקת אמת מול Sefaria החי: האם כל המפרשים ודיבור המתחיל מתחברים לקטע הנכון.
 *
 *   npx tsx scripts/verify-live.ts                 # רשימת הבדיקה המלאה + הדף היומי
 *   npx tsx scripts/verify-live.ts Shabbat.21b     # מראי מקום מסוימים
 *
 * לכל מראה מקום נבדק:
 *  1. כל קישורי Commentary/Targum שהגיעו מ-/api/links הוצמדו לקטע (אין עוגנים יתומים).
 *  2. בדיקה צולבת: לפירושים במבנה "X on Book N:M:k" (פירוש k על קטע N:M) — הקטע שנגזר מה-sourceRef
 *     זהה לקטע שהוצמד. (מפרשים עם מספור עצמאי, כמו מאירי "2a:5", אינם נבדקים כך — העוגן שלהם הוא anchorRef.)
 *  3. לכל פירוש שהתבקש התקבל טקסט (אין refs חסרים ב-bulktext).
 *  4. דיבור המתחיל: שיעור החילוץ לכל מפרש, ושיעור הדיבורים שמילותיהם נמצאות בפועל בטקסט הקטע.
 */
import { getDailyLearning, getStudyText, getCommentaryLinks, getRawText, buildSegments } from "../src/lib/sefaria";
import { diburMatches, normalizeHebrew, REFERS_TO_COMMENTARY } from "../src/lib/text-utils";

const DEFAULT_REFS = [
  "Genesis.1",
  "Exodus.20",
  "Isaiah.40",
  "Psalms.23",
  "Mishnah_Berakhot.1",
  "Mishnah_Bava_Metzia.1",
  "Pirkei_Avot.1",
  "Berakhot.2a",
  "Bava_Metzia.2a",
  "Shabbat.21b",
  "Jerusalem_Talmud_Berakhot.1",
  "Tosefta_Berakhot.1",
  "Bereshit_Rabbah.1",
  "Ruth_Rabbah.1",
  "Mishneh_Torah,_Sabbath.1",
  "Shulchan_Arukh,_Orach_Chayim.1",
];

const diburInText = diburMatches;

/** התאמה קפדנית: 3 המילים הראשונות של הדיבור ברצף מדויק */
function strictIn(dibur: string, text: string): boolean {
  const words = normalizeHebrew(dibur).split(" ").filter((w) => w.length > 1 && !/^(וכו|כו|וגו|גו)$/.test(w)).slice(0, 3);
  return words.length >= 2 && (" " + normalizeHebrew(text) + " ").includes(" " + words.join(" ") + " ");
}

interface Report {
  ref: string;
  ok: boolean;
  lines: string[];
}

async function verify(urlRef: string): Promise<Report> {
  const lines: string[] = [];
  let ok = true;
  const fail = (m: string) => {
    ok = false;
    lines.push("  ✗ " + m);
  };
  const t0 = Date.now();
  const [raw, links] = await Promise.all([getRawText(urlRef), getCommentaryLinks(urlRef)]);
  const { segments, ref } = buildSegments(raw, urlRef);
  const text = await getStudyText(urlRef, { loadAll: true });
  const ms = Date.now() - t0;

  const uniqueSources = new Set(links.map((l) => l.sourceRef));
  // פירוש אחד יכול להיות מקושר לכמה קטעים (למשל ספורנו על בראשית א:ז מקושר לפסוקים ז–ט)
  const attached = new Map<string, Set<number>>();
  const entryOf = new Map<string, { dibur: string | null }>();
  for (const [n, groups] of Object.entries(text.commentary))
    for (const g of groups)
      for (const c of g.comments) {
        (attached.get(c.sourceRef) ?? attached.set(c.sourceRef, new Set()).get(c.sourceRef)!).add(Number(n));
        entryOf.set(c.sourceRef, c);
      }

  const segOf = new Map(segments.map((s) => [s.ref, s.n]));
  let orphans = links.filter((l) => {
    const a = l.anchorRef.split("-")[0];
    return !segOf.has(a) && !segments.some((s) => a.startsWith(s.ref + ":"));
  });
  const failedSet = new Set(text.failedRefs ?? []);
  const missingText = [...uniqueSources].filter((r) => !attached.has(r) && !failedSet.has(r) && !orphans.some((o) => o.sourceRef === r));
  lines.push(`  ${text.heRef} · ${segments.length} קטעים · ${links.length} קישורים · ${text.commentators.length} מפרשים · ${(ms / 1000).toFixed(1)}s`);
  const beyond = orphans.filter((o) => {
    const last = Number(o.anchorRef.split("-")[0].split(":").pop());
    return Number.isFinite(last) && last > segments.length + 5;
  });
  if (beyond.length) lines.push(`  ⚠ ${beyond.length} קישורים עם עוגן פגום בנתוני Sefaria (מחוץ לטווח הפרק, לא ניתנים להצמדה): ${beyond.slice(0, 2).map((o) => `${o.anchorRef} (${o.sourceRef})`).join("; ")}`);
  orphans = orphans.filter((o) => !beyond.includes(o));
  if (orphans.length) fail(`${orphans.length} עוגנים שלא נמצא להם קטע: ${orphans.slice(0, 3).map((o) => `${o.anchorRef} (${o.sourceRef})`).join("; ")}`);

  if (failedSet.size) fail(`${failedSet.size} פירושים לא נטענו (רשת/עומס): ${[...failedSet].slice(0, 3).join("; ")}`);
  // טקסט ריק אמיתי ב-Sefaria (למשל פירוש שקיים כקישור אך אין לו נוסח עברי) אינו שגיאת הצמדה, אך מדווח
  if (missingText.length) {
    const sample = missingText.slice(0, 4).join("; ");
    lines.push(`  ⚠ ${missingText.length} פירושים ללא טקסט עברי ב-Sefaria (מוסתרים): ${sample}`);
  }

  // בדיקה צולבת לפי מבנה ה-sourceRef
  let cross = 0;
  let crossBad = 0;
  let independent = 0;
  const bad: string[] = [];
  const book = ref.replace(/ \d+[ab]?$|(:\d+)+$/, "").replace(/ \d+$/, "");
  // בשולחן ערוך מפרשי הדף ממוספרים לפי סעיף קטן (ס״ק), לא לפי סעיף — "X on SA 1:2:1" הוא ס״ק ב׳ בסימן א׳,
  // ולכן המבנה אינו מלמד על הסעיף; שם סומכים על anchorRef של Sefaria בלבד.
  const seifKatan = /^Shulchan Arukh, /.test(book);
  for (const [src, ns] of attached) {
    const m = src.match(/^.+? on (.+)$/);
    if (seifKatan || !m || !m[1].startsWith(book)) continue;
    const target = m[1].split("-")[0];
    // הקטע המיועד = הקידומת הארוכה ביותר של target שהיא ref של קטע
    let best: number | null = null;
    // רק כשה-sourceRef עמוק מהקטע (פירוש מספר k על הקטע), לא מספור עצמאי
    for (const s of segments) if (target.startsWith(s.ref + ":")) best = s.n;
    if (best === null) continue;
    cross++;
    if (ns.has(best)) continue;
    // מספור עצמאי של המפרש (יכין על אבות ממספר את פירושיו ברצף) — אינו טעות כשהדיבור מצוטט בקטע שהוצמד
    const dib = entryOf.get(src)?.dibur;
    const where = [...ns];
    if (dib && where.some((n) => diburInText(dib, segments[n - 1].html))) {
      independent++;
      continue;
    }
    crossBad++;
    if (bad.length < 4) bad.push(`${src} → קטע ${where.join(",")} (לפי ה-ref: ${best}${dib ? `, ד״ה "${dib.slice(0, 30)}"` : ""})`);
  }
  if (crossBad) fail(`${crossBad}/${cross} פירושים בקטע שונה ממה שעולה מה-sourceRef, ובלי ראיה מהדיבור: ${bad.join("; ")}`);
  else lines.push(`  ✓ בדיקה צולבת: ${cross} פירושים — כולם בקטע הנכון${independent ? ` (${independent} מהם במספור עצמאי של המפרש, אומתו לפי הדיבור)` : ""}`);

  // דיבור המתחיל
  const stats = new Map<string, { he: string; n: number; dh: number; hit: number; refs: number; onComm: number; miss: string[] }>();
  for (const [n, groups] of Object.entries(text.commentary)) {
    const seg = segments[Number(n) - 1];
    const neighborhood = [segments[Number(n) - 2]?.html ?? "", seg.html, segments[Number(n)]?.html ?? ""].join(" ");
    // נושאי כלים (שפתי חכמים, מזרחי, גור אריה...) מצטטים את רש״י ולא את הפסוק — בודקים גם מול שאר הפירושים על הקטע
    const baseComm = groups
      .filter((g) => ["Rashi", "Tosafot", "Bartenura"].includes(g.en))
      .map((g) => g.comments.map((c) => `${c.dibur ?? ""} ${c.plain}`).join(" "))
      .join(" ");
    for (const g of groups) {
      const st = stats.get(g.en) ?? { he: g.he, n: 0, dh: 0, hit: 0, refs: 0, onComm: 0, miss: [] };
      stats.set(g.en, st);
      for (const c of g.comments) {
        st.n++;
        if (!c.dibur) continue;
        st.dh++;
        if (REFERS_TO_COMMENTARY.test(c.dibur)) {
          st.refs++;
          continue;
        }
        if (diburInText(c.dibur, seg.html) || diburInText(c.dibur, neighborhood)) st.hit++;
        else if (g.en !== "Rashi" && strictIn(c.dibur, baseComm)) {
          st.hit++;
          st.onComm++;
        }
        else if (st.miss.length < 2) st.miss.push(`[${c.sourceRef}] "${c.dibur.slice(0, 40)}"`);
        if (c.dibur.length > 140 || /<|>/.test(c.dibur)) fail(`דיבור חשוד ב-${c.sourceRef}: ${c.dibur.slice(0, 60)}`);
      }
    }
  }
  const rows = [...stats.entries()].sort((a, b) => b[1].n - a[1].n);
  for (const [en, s] of rows.slice(0, 14)) {
    const quoted = s.dh - s.refs;
    const rate = quoted ? Math.round((s.hit / quoted) * 100) : null;
    lines.push(
      `    ${s.he.padEnd(18)} ${String(s.n).padStart(4)} פירושים · ד״ה ${String(s.dh).padStart(4)}${s.refs ? ` (${s.refs} על רש״י/תוס׳)` : ""}${rate !== null ? ` · נמצא בטקסט ${rate}%${s.onComm ? ` (${s.onComm} מהם בפירוש שעליו הוא נושא כלים)` : ""}` : ""}${rate !== null && rate < 70 ? `  ← ${s.miss.join(" ")}` : ""}  (${en})`,
    );
  }
  if (rows.length > 14) lines.push(`    … ועוד ${rows.length - 14} מפרשים`);
  return { ref: urlRef, ok, lines };
}

async function main() {
  const args = process.argv.slice(2);
  const refs = args.length ? args : [...DEFAULT_REFS];
  if (!args.length) {
    const daily = await getDailyLearning();
    console.log(`לוח יומי (${daily.date}): ${daily.items.map((i) => `${i.titleHe}=${i.studyRef}`).join(" | ")}`);
    for (const i of daily.items) if (i.studyRef && !refs.includes(i.studyRef.split(".").slice(0, 2).join("."))) refs.unshift(i.studyRef);
  }
  let failed = 0;
  for (const r of refs) {
    console.log(`\n▶ ${r}`);
    try {
      const rep = await verify(r);
      console.log(rep.lines.join("\n"));
      if (!rep.ok) failed++;
      await new Promise((r) => setTimeout(r, 3000)); // נימוס כלפי Sefaria
    } catch (e) {
      failed++;
      console.log(`  ✗ שגיאה: ${(e as Error).message}`);
    }
  }
  console.log(`\n${failed ? `✗ ${failed} מראי מקום עם בעיות` : "✓ כל הבדיקות עברו"} (${refs.length} נבדקו)`);
  process.exit(failed ? 1 : 0);
}

main();
