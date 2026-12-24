import { within } from "../src/lib/within";
/**
 * בדיקת צנרת Sefaria מול הקלטות אמיתיות (fixtures/http, הוקלטו מ-Sefaria עם SEFARIA_RECORD=1) — ללא רשת.
 *   npx tsx scripts/selftest-process.ts
 * לבדיקה מול האתר החי: npx tsx scripts/verify-live.ts
 */
process.env.SEFARIA_MOCK = "1";
import assert from "node:assert/strict";
import { getStudyText, getDailyLearning } from "../src/lib/sefaria";
import { splitDibur, diburMatches } from "../src/lib/text-utils";
import { citedCommentators } from "./record-fixtures";

let passed = 0;
function check(name: string, fn: () => void) {
  fn();
  passed++;
  console.log("✓", name);
}

(async () => {
  // --- פיצול דיבור המתחיל לפי הפורמטים האמיתיים ---
  check("ד״ה מודגש (משנה)", () => assert.equal(splitDibur("<b>מאימתי.</b> פירוש").dibur, "מאימתי"));
  check("ד״ה עם מקף (רש״י בש״ס)", () => assert.equal(splitDibur("מאימתי קורין - משעה שהכהנים").dibur, "מאימתי קורין"));
  check("קידומת מתני׳ לפני הדגשה", () => assert.equal(splitDibur("מתני' <b>שנים אוחזין</b> בטלית").dibur, "שנים אוחזין"));
  check("תווית מיקום (פני יהושע)", () => assert.equal(splitDibur('<b>בד"ה</b> עד סוף כו\' ומשם ואילך').dibur, 'בד"ה עד סוף כו\''));
  check("כותרת פרק לפני הדיבור (ריטב״א)", () => assert.equal(splitDibur("<b>פרק ראשון</b><br><b>מאימתי</b> קורין").dibur, "מאימתי"));
  check("שטיינזלץ — ללא דיבור", () => assert.equal(splitDibur("<b>מאימתי</b> קורין", "Steinsaltz").dibur, null));
  check("דיבור עם נקודה — רק באימות מול המקור", () => {
    assert.equal(splitDibur("בערבין. הא דהוצרך לומר").dibur, null);
    assert.equal(splitDibur("בערבין. הא דהוצרך לומר", "X", "מאימתי קורין את שמע בערבין").dibur, "בערבין");
  });
  check("עיטור פתיחה אינו דיבור (אור החיים)", () => assert.equal(splitDibur("<b>אָכֵן</b> יש לדעת", "Or HaChaim", "בראשית ברא אלהים").dibur, null));
  check("התאמה עם מקף עליון ושם ה׳", () => {
    assert.ok(diburMatches("את כל הדברים", "אֵ֛ת כׇּל־הַדְּבָרִ֥ים הָאֵ֖לֶּה"));
    assert.ok(diburMatches("חטאתי לה׳", "חָטָ֖אתִי לַֽיהוָ֑ה"));
    assert.ok(diburMatches("בראשית ברא", "<big>בְּ</big>רֵאשִׁ֖ית בָּרָ֣א"));
  });

  // --- עמוד גמרא אמיתי ---
  const t = await getStudyText("Berakhot.2a", { alsoLoad: citedCommentators("Berakhot.2a") });
  check("ברכות ב. — 14 קטעים, ניווט", () => {
    assert.equal(t.segments.length, 14);
    assert.equal(t.isTalmud, true);
    assert.equal(t.next, "Berakhot.2b");
  });
  check("רש״י ותוספות מוצמדים לקטע הנכון לפי sourceRef", () => {
    for (const [n, gs] of Object.entries(t.commentary))
      for (const g of gs)
        for (const c of g.comments) {
          const m = c.sourceRef.match(/^(?:Rashi|Tosafot) on Berakhot (2a:\d+):\d+$/);
          if (m) assert.equal(t.segments[Number(n) - 1].ref, `Berakhot ${m[1]}`, c.sourceRef);
        }
  });
  check("כל דיבור של רש״י ותוספות מצוטט בגמרא", () => {
    for (const [n, gs] of Object.entries(t.commentary))
      for (const g of gs.filter((g) => g.en === "Rashi" || g.en === "Tosafot"))
        for (const c of g.comments) {
          assert.ok(c.dibur, c.sourceRef);
          const around = [n, +n - 1, +n + 1].map((k) => t.segments[+k - 1]?.html ?? "").join(" ");
          assert.ok(diburMatches(c.dibur!, around), `${c.sourceRef}: ${c.dibur}`);
        }
  });
  check("מפרשים לא-מרכזיים ממתינים לטעינה לפי דרישה", () => {
    const pend = Object.values(t.pending).flat();
    assert.ok(pend.some((p) => p.en === "Meiri"));
    assert.ok(!Object.values(t.commentary).flat().some((g) => g.en === "Meiri"));
  });

  // --- פרק תנ״ך עמוס (2,900+ קישורים) ---
  const g = await getStudyText("Genesis.1", { alsoLoad: citedCommentators("Genesis.1") });
  check("בראשית א — 31 פסוקים, אונקלוס בכל פסוק", () => {
    assert.equal(g.segments.length, 31);
    for (let n = 1; n <= 31; n++) assert.ok(g.commentary[n]?.some((x) => x.en === "Onkelos"), `פסוק ${n}`);
  });
  check("רמב״ן 1:1:4 זמין למפת המחלוקות", () =>
    assert.ok(Object.values(g.commentary).flat().some((x) => x.comments.some((c) => c.sourceRef === "Ramban on Genesis 1:1:4"))));

  // --- לוח יומי ---
  const d = await getDailyLearning();
  check("לוח יומי — רק פריטים מספרי הספרייה", () => {
    assert.ok(d.dafYomi?.studyRef);
    for (const i of d.items) assert.ok(i.studyRef, i.titleEn);
  });

  const quick = await within(Promise.resolve(7), 1000);
  const slow = await within(new Promise((r) => setTimeout(r, 300)), 20).then(() => "הגיע", () => "נדחה");
  check("תקרת המתנה לנתון חיצוני", () => assert.deepEqual([quick, slow], [7, "נדחה"]));

  console.log(`\n✓ ${passed} בדיקות עברו`);
})().catch((e) => {
  console.error("✗", e.message);
  process.exit(1);
});
