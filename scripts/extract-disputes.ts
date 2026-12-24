#!/usr/bin/env tsx
/**
 * סקריפט הרחבה למפת המחלוקות.
 *
 * שימוש:
 *   npm run extract -- "ברכות ב עמוד ב"            # משיכה מ-Sefaria והכנת קובץ טיוטה
 *   npm run extract -- Shabbat.21b --min 3         # רק קטעים עם 3 מפרשים ומעלה
 *   npm run extract -- Genesis.2 --out my.json     # קובץ פלט מותאם
 *   npm run extract -- --import data/extracted/Genesis.2.json   # ייבוא המחלוקות שמולאו למסד
 *
 * הפלט כולל:
 *   - segments: כל הקטעים עם הטקסט והפירושים, מקובצים לפי מפרש;
 *   - candidates: מחלוקות מוצעות (במבנה SeedDispute) בקטעים שבהם כמה מפרשים
 *     דנים באותו עניין או מופיעים בהם סימני מחלוקת ("ופליגי", "ואין נראה", "ר״ת" וכו׳).
 *     יש להשלים topic / question / nafkaMina / summary, למזג מפרשים לשיטות, ואז לייבא.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { createPrisma } from "../src/lib/db-client";
import { getStudyText, stripHtml, type CommentatorGroup, type StudyText } from "../src/lib/sefaria";
import { parseHebrewRef, parseUrlRef, heRefFromUrl } from "../src/lib/refs";
import type { SeedDispute } from "../src/data/disputes-seed";
import { importDispute, validateDispute } from "../src/data/import";

const DISPUTE_MARKERS: [RegExp, string][] = [
  [/ופליגי|פליגי|פליג/, "פליגי"],
  [/מחלוקת/, "מחלוקת"],
  [/ואין נראה|ולא נראה|ואינו נראה/, "אין נראה"],
  [/ואינו נכון|ולא נהירא|לא נהירא/, "לא נהירא"],
  [/ותימה|וקשה|קשיא/, "קושיה"],
  [/פירש[״"]?י|פרש[״"]?י|כפירוש רש/, "מתייחס לרש״י"],
  [/ר[״"]ת|רבינו תם|רבנו תם/, "ר״ת"],
  [/יש מפרשים|ויש אומרים|וי[״"]א|ויש מי שפירש/, "יש מפרשים"],
  [/ולי נראה|ונראה לי|ונ[״"]ל/, "חידוש המפרש"],
  [/ורבותי|ורבינו|ומורי/, "בשם רבותיו"],
];

interface Args {
  ref?: string;
  out?: string;
  min: number;
  importFile?: string;
}

function parseArgs(argv: string[]): Args {
  const args: Args = { min: 2 };
  const rest: string[] = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--out") args.out = argv[++i];
    else if (a === "--min") args.min = Math.max(1, Number(argv[++i]) || 2);
    else if (a === "--import") args.importFile = argv[++i];
    else if (a === "--help" || a === "-h") {
      printHelp();
      process.exit(0);
    } else rest.push(a);
  }
  if (rest.length) args.ref = rest.join(" ");
  return args;
}

function printHelp() {
  console.log(`שימוש:
  npm run extract -- <מראה מקום> [--min N] [--out file.json]
  npm run extract -- --import <file.json>

דוגמאות:
  npm run extract -- "ברכות ב עמוד ב"
  npm run extract -- Bava_Metzia.2b --min 3
  npm run extract -- --import data/extracted/Bava_Metzia.2b.json`);
}

function resolveRef(input: string): string {
  const he = parseHebrewRef(input);
  if (he) return parseUrlRef(he.urlRef)!.base;
  const p = parseUrlRef(input);
  if (p?.book) return p.base;
  throw new Error(`לא הצלחתי לזהות את מראה המקום "${input}"`);
}

function truncate(s: string, n: number): string {
  return s.length > n ? `${s.slice(0, n).trimEnd()}…` : s;
}

function markersIn(groups: CommentatorGroup[]): string[] {
  const found = new Set<string>();
  for (const g of groups) for (const c of g.comments) for (const [re, label] of DISPUTE_MARKERS) if (re.test(c.plain)) found.add(label);
  return [...found];
}

/** כמה מפרשים דנים באותו דיבור המתחיל */
function sharedDiburim(groups: CommentatorGroup[]): string[] {
  const norm = (s: string) => s.replace(/[֑-ׇ״׳"'.:]/g, "").trim().split(/\s+/).slice(0, 2).join(" ");
  const by = new Map<string, Set<string>>();
  for (const g of groups)
    for (const c of g.comments) {
      if (!c.dibur) continue;
      const k = norm(c.dibur);
      if (!k) continue;
      (by.get(k) ?? by.set(k, new Set()).get(k)!).add(g.en);
    }
  return [...by].filter(([, s]) => s.size >= 2).map(([k]) => k);
}

function buildOutput(text: StudyText, min: number) {
  const segments = text.segments.map((s) => {
    const groups = text.commentary[s.n] ?? [];
    return {
      n: s.n,
      ref: s.ref,
      label: s.label,
      text: stripHtml(s.html),
      commentators: groups.map((g) => ({
        slug: g.en,
        nameHe: g.he,
        era: g.era,
        comments: g.comments.map((c) => ({ sourceRef: c.sourceRef, dibur: c.dibur, text: stripHtml(c.bodyHtml) })),
      })),
    };
  });

  const candidates: (SeedDispute & { signals: { commentators: number; markers: string[]; sharedDiburim: string[]; score: number } })[] = [];
  for (const s of text.segments) {
    const groups = (text.commentary[s.n] ?? []).filter((g) => g.era !== "OTHER");
    if (groups.length < min) continue;
    const markers = markersIn(groups);
    const shared = sharedDiburim(groups);
    const score = groups.length + markers.length * 2 + shared.length * 3;
    const plain = stripHtml(s.html);
    candidates.push({
      ref: text.urlRef,
      segment: s.n,
      anchorText: plain.replace(/[֑-ׇ]/g, "").split(/\s+/).slice(0, 5).join(" "),
      topic: "",
      question: "",
      nafkaMina: "",
      positions: groups.map((g) => ({
        summary: "",
        holders: [
          {
            slug: g.en,
            dibur: g.comments[0].dibur ?? undefined,
            sourceRef: g.comments[0].sourceRef || undefined,
            quote: truncate(stripHtml(g.comments[0].bodyHtml), 320),
          },
        ],
      })),
      signals: { commentators: groups.length, markers, sharedDiburim: shared, score },
    });
  }
  candidates.sort((x, y) => y.signals.score - x.signals.score);

  return {
    ref: text.urlRef,
    heRef: heRefFromUrl(text.urlRef),
    source: "Sefaria API",
    fetchedAt: new Date().toISOString(),
    instructions:
      "השלימו topic, question, nafkaMina ו-summary בכל מועמד שרוצים לשמור, מזגו מפרשים שמחזיקים באותה שיטה לאותו positions[i].holders, מחקו מועמדים לא רלוונטיים, ואז הריצו: npm run extract -- --import <קובץ זה>",
    commentators: text.commentators,
    segments,
    candidates,
  };
}

async function runExtract(args: Args) {
  const urlRef = resolveRef(args.ref!);
  console.log(`⏳ מושך את ${heRefFromUrl(urlRef)} (${urlRef}) מ-Sefaria…`);
  // כל המפרשים (לא רק המרכזיים) — מועמדים למחלוקת מכל הספרות שעל הקטע
  const text = await getStudyText(urlRef, { loadAll: true });
  const out = buildOutput(text, args.min);
  const file = args.out ?? path.join("data", "extracted", `${urlRef}.json`);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, JSON.stringify(out, null, 2), "utf8");

  const totalComments = Object.values(text.commentary).reduce((s, gs) => s + gs.reduce((t, g) => t + g.comments.length, 0), 0);
  console.log(`✓ ${text.segments.length} קטעים · ${text.commentators.length} מפרשים · ${totalComments} פירושים`);
  console.log(`✓ ${out.candidates.length} מועמדים למחלוקת (מינימום ${args.min} מפרשים בקטע):`);
  for (const c of out.candidates.slice(0, 10)) {
    const names = c.positions.map((p) => p.holders[0].slug).join(", ");
    console.log(`   קטע ${c.segment} · ציון ${c.signals.score} · ${names}${c.signals.markers.length ? ` · סימנים: ${c.signals.markers.join(", ")}` : ""}`);
  }
  console.log(`📄 נכתב: ${file}`);
}

async function runImport(file: string) {
  const raw = JSON.parse(await readFile(file, "utf8")) as { disputes?: SeedDispute[]; candidates?: SeedDispute[] } | SeedDispute[];
  const list: SeedDispute[] = Array.isArray(raw) ? raw : raw.disputes ?? raw.candidates ?? [];
  const ready = list.filter((d) => d.topic?.trim());
  const skipped = list.length - ready.length;
  const errors = ready.flatMap((d, i) => validateDispute(d, i));
  if (errors.length) {
    console.error("✗ הקובץ אינו תקין:\n  " + errors.join("\n  "));
    process.exit(1);
  }
  const prisma = createPrisma();
  try {
    let created = 0;
    let updated = 0;
    for (const d of ready) {
      // מסירים שדות עזר של הטיוטה
      const { ref, segment, anchorText, topic, question, nafkaMina, positions } = d;
      const r = await importDispute(prisma, { ref, segment, anchorText, topic, question, nafkaMina, positions });
      if (r.result === "created") created++;
      else updated++;
    }
    console.log(`✓ יובאו ${created} מחלוקות חדשות, ${updated} עודכנו${skipped ? `, ${skipped} דולגו (ללא topic)` : ""}.`);
  } finally {
    await prisma.$disconnect();
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.importFile) return runImport(args.importFile);
  if (!args.ref) {
    printHelp();
    process.exit(1);
  }
  await runExtract(args);
}

main().catch((e) => {
  console.error(`✗ ${e instanceof Error ? e.message : e}`);
  process.exit(1);
});
