// כלי טקסט טהורים — בטוחים לשימוש גם בדפדפן

export const SEFARIA_BASE = "https://www.sefaria.org";

const ALLOWED_TAGS = /^(b|strong|i|em|br|big|small|u)$/i;

/** ניקוי HTML: משאיר תגיות עיצוב בסיסיות בלבד, ללא מאפיינים */
export function sanitizeHtml(html: string): string {
  return html
    .replace(/<sup[^>]*>[\s\S]*?<\/sup>/gi, "")
    .replace(/<i[^>]*class="footnote"[^>]*>[\s\S]*?<\/i>/gi, "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<\/?([a-z0-9]+)[^>]*>/gi, (tag, name: string) => {
      if (!ALLOWED_TAGS.test(name)) return name.toLowerCase() === "p" ? " " : "";
      const closing = tag.startsWith("</");
      return name.toLowerCase() === "br" ? "<br>" : `<${closing ? "/" : ""}${name.toLowerCase()}>`;
    })
    // מה שנשאר ואינו תגית מותרת (תגית לא סגורה, או כזו שנוצרה מהסרת תגית שבתוכה) הופך לטקסט
    .replace(/<(?!\/?(?:b|strong|i|em|br|big|small|u)>)/g, "&lt;")
    .replace(/&(?:nbsp|thinsp|ensp|emsp);/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * חלוקת קטע ארוך לפסקאות לקריאה בטלפון, בלי לשנות אף מילה: רק אחרי נקודתיים, מחוץ לתגיות,
 * לפני פתיחה מודגשת או הוראה, או כשהפסקה כבר ארוכה
 */
export function splitLong(html: string): string[] {
  if (html.length < 700) return [html];
  const out: string[] = [];
  let cur = "", depth = 0;
  for (const t of html.match(/<[^>]+>|[^<]*?[:׃](?=\s|<|$)|[^<]+/g) ?? []) {
    if (t.startsWith("<") && t !== "<br>") {
      const open = !t.startsWith("</");
      if (open && !depth && /[:׃]\s*$/.test(cur.replace(/<[^>]+>/g, "")) && cur.length > 120) { out.push(cur.trim()); cur = ""; }
      depth += open ? 1 : -1;
    } else if (!depth && cur.length > 520 && /[:׃]\s*$/.test(cur.replace(/<[^>]+>/g, "")) && t.trim() && !/^\s*[\])]/.test(t)) { out.push(cur.trim()); cur = ""; }
    cur += t;
  }
  if (cur.trim()) out.push(cur.trim());
  return depth === 0 ? out : [html];
}

export function stripHtml(html: string): string {
  return html
    .replace(/<(?:br|\/?p|\/?div)[^>]*>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&(?:nbsp|thinsp|ensp|emsp);/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

/** מפרשים שאין בהם "דיבור המתחיל" (ההדגשה אצלם היא עיצוב או תרגום) */
const NO_DIBUR = /^(Steinsaltz|Meiri|Rif|Rosh|Kehati|English Explanation|German Commentary|Mishnat Eretz Yisrael)/;

const Q = `['׳"״]`;
/** קידומות מיקום לפני הדיבור: מתני׳, גמ׳, [מתני׳]:, גמרא:, שם., משנה., ז״ל */
const LEAD_PREFIX = new RegExp(`^\\s*\\[?(?:מתני${Q}?|מתניתין|משנה|גמ${Q}?|גמרא|שם)\\]?\\s*[.:]?\\s*(?:ז${Q}ל\\s*)?`);
/** אותן קידומות, רק כשאחריהן נקודה/נקודתיים (כדי לא לחתוך "שם" שהוא חלק מהדיבור) */
const LEAD_LABEL = new RegExp(`^\\s*\\[?(?:מתני${Q}?|מתניתין|משנה|גמ${Q}?|גמרא|שם)\\]?\\s*[.:]\\s*(?:ז${Q}ל\\s*)?`);
/** תוויות מיקום מודגשות שאחריהן בא הדיבור עצמו (פני יהושע ועוד): "<b>בד״ה</b> עד סוף כו׳" */
const LOCATION_LABEL = new RegExp(
  `^(?:ב?משנה|במתני${Q}?|ב?גמ${Q}?|בגמרא|שם|בפרש${Q}י|ברש${Q}י|בתוס${Q}?|בתוספות|בד${Q}ה|בא${Q}ד|רש${Q}י|תוס${Q}?|ד${Q}ה)(?:\\s+(?:ד${Q}ה|בא${Q}ד))?$`,
);
/** כותרת פרק מודגשת בראש פירוש: "<b>פרק ראשון</b><br>" */
const CHAPTER_HEADING = /^\s*<(b|strong)>\s*(?:פרק|הדרן)[^<]{0,30}<\/\1>\s*(?:<br>\s*)*/i;
/** דיבור שמפנה לפירוש אחר ("רש״י ד״ה", "תוס׳ ד״ה", "בד״ה") — אינו ציטוט מהמקור עצמו */
export const REFERS_TO_COMMENTARY = new RegExp(`^(?:ב?פרש${Q}י|ב?רש${Q}י|ב?תוס${Q}?|בתוספות|ב?ד${Q}ה|בא${Q}ד|ב?ת(?:ו)?ד${Q}ה|ב?תוי${Q}ט|ב?רע${Q}ב|ב?מהרש${Q}א|ב?ר${Q}ע|בפי${Q}?|ב?הר${Q}ב)(?:\\s|$)`);

const TRAIL = /[\s.:,;–-]+$/;
const LEAD = /^[\s.:,;–-]+/;

/** מילת מיקום בראש דיבור ("במשנה או שיש להם עדים") — אינה חלק מהציטוט */
const LOCATION_WORD = new RegExp(`^(?:במשנה|במתני${Q}?|במתניתין|בגמ${Q}?|בגמרא|בברייתא)\\s+(?=\\S)`);

function cleanDibur(s: string): string {
  return stripHtml(s).replace(LEAD_PREFIX, "").replace(LOCATION_WORD, "").replace(TRAIL, "").trim();
}

/** נרמול להשוואת דיבור לטקסט: בלי ניקוד, טעמים, פיסוק ואותיות סופיות */
export function normalizeHebrew(s: string): string {
  return stripHtml(s)
    // מקף עליון, פסק וסוף פסוק מפרידים מילים — לפני הסרת הניקוד (הם באותו טווח תווים)
    .replace(/[\u05BE\u05C0\u05C3\u05C6]/g, " ")
    .replace(/[\u0591-\u05C7]/g, "")
    // שם ה׳: "יהוה" בפסוק מול "ה׳"/"ה'" בפירוש
    .replace(/([ולבכמשה]?)יהוה|(^|[\s־])([ולבכמש]?)ה['׳](?=[\s.,:;־]|$)/g, (_m, p1?: string, pre?: string, p2?: string) =>
      p1 !== undefined ? `${p1}השם` : `${pre ?? ""}${p2 ?? ""}השם`,
    )
    .replace(/[״"׳'.,:;!?()[\]{}\-–—־]/g, " ")
    .replace(/[ךםןףץ]/g, (c) => ({ ך: "כ", ם: "מ", ן: "נ", ף: "פ", ץ: "צ" })[c]!)
    .replace(/\s+/g, " ")
    .trim();
}

const FILLER = /^(וכו|וגו|כו|גו|וכולי|וגומר|עכ"?ל|ז"?ל)$/;

/** האם הדיבור המתחיל מצוטט בטקסט המקור (2–3 המילים הראשונות ברצף; סבילות לכתיב מלא/חסר) */
export function diburMatches(dibur: string, sourceHtml: string): boolean {
  const words = normalizeHebrew(dibur)
    .split(" ")
    .filter((w) => w.length > 1 && !FILLER.test(w))
    .slice(0, 3);
  if (!words.length) return false;
  const text = " " + normalizeHebrew(sourceHtml) + " ";
  const loose = (w: string) => w.replace(/[וי]/g, "");
  if (text.includes(" " + words.join(" ") + " ")) return true;
  const looseText = " " + text.split(" ").map(loose).join(" ") + " ";
  if (looseText.includes(" " + words.map(loose).join(" ") + " ")) return true;
  // דילוג על מילה ("שהכהנים וכו׳ נכנסים"), קיצורים וחילופי נוסח ("תנא"/"תני"):
  // המילים הארוכות מופיעות לפי הסדר בחלון של 8 מילים, ומותר שאחת מתוך שלוש תהיה שונה
  const long = words.filter((w) => w.length > 2).map(loose);
  if (long.length < 2) return false;
  const need = long.length >= 3 ? long.length - 1 : long.length;
  const tokens = looseText.trim().split(" ");
  for (let start = 0; start < long.length - need + 1; start++) {
    for (let i = 0; i < tokens.length; i++) {
      if (tokens[i] !== long[start]) continue;
      let got = 1;
      let k = start + 1;
      for (let j = i + 1; j < Math.min(tokens.length, i + 8) && k < long.length; j++) {
        if (tokens[j] === long[k]) {
          got++;
          k++;
        } else if (k + 1 < long.length && tokens[j] === long[k + 1]) {
          got++;
          k += 2;
        }
      }
      if (got >= need) return true;
    }
  }
  return false;
}

export interface DiburResult {
  dibur: string | null;
  body: string;
}

/**
 * פיצול "דיבור המתחיל" מגוף הפירוש. נבנה לפי הפורמטים האמיתיים של Sefaria (נבדק על דפים חיים):
 *  - דיבור מודגש: "<b>בראשית.</b> אמר רבי יצחק..." (תנ״ך, משנה, אבות, ריטב״א, רשב״א)
 *    כולל קידומת לפני ההדגשה: "מתני׳ <b>...</b>", "גמרא: <b>...</b>", וכותרת פרק "<b>פרק ראשון</b><br>"
 *  - תווית מיקום מודגשת ואחריה הדיבור: "<b>בד״ה</b> עד סוף כו׳ ..." (פני יהושע)
 *  - דיבור עם מקף: "מאימתי קורין וכו׳ – פי׳ רש״י..." (רש״י ותוספות על הש״ס, רשב״ם)
 *  - דיבור שמסתיים בנקודה: "בערבין. הא דהוצרך..." (אחרונים) — מתקבל רק אם `sourceHtml` ניתן
 *    והמילים אכן מופיעות בטקסט המקור, כדי לא לחתוך משפט רגיל בטעות.
 *  - מפרשים ללא דיבור המתחיל (שטיינזלץ, מאירי, רי״ף, רא״ש)
 */
export function splitDibur(html: string, commentator?: string, sourceHtml?: string): DiburResult {
  if (commentator && NO_DIBUR.test(commentator)) return { dibur: null, body: html };

  let h = html.trim().replace(CHAPTER_HEADING, "");
  const pre = LEAD_PREFIX.exec(h);
  if (pre && pre[0].length > 0 && /^\s*<(b|strong)>/i.test(h.slice(pre[0].length))) h = h.slice(pre[0].length);

  const bold = /^\s*<(b|strong)>([\s\S]*?)<\/\1>([\s\S]*)$/i.exec(h);
  if (bold) {
    let dib = cleanDibur(bold[2]);
    let rest = bold[3];
    // "<b>...וכו</b>' המשך" — הגרש שייך לדיבור
    if (/וכו$/.test(dib) && /^['׳]/.test(rest)) {
      dib += "׳";
      rest = rest.slice(1);
    }
    if (LOCATION_LABEL.test(stripHtml(bold[2]).replace(TRAIL, "").trim())) {
      // התווית מציינת היכן; הדיבור עצמו בא אחריה עד "כו׳" או נקודה
      const label = stripHtml(bold[2]).replace(TRAIL, "").trim();
      const after = sentenceHead(rest.replace(LEAD, ""));
      if (after) {
        const isRef = REFERS_TO_COMMENTARY.test(label);
        return { dibur: isRef ? `${label} ${after.head}` : after.head, body: after.body };
      }
      return { dibur: null, body: html };
    }
    // מילה מודגשת אחת שאינה מופיעה במקור היא עיטור פתיחה ("אָכֵן", "וּבָזֶה" באור החיים) ולא דיבור המתחיל
    const decorative = sourceHtml !== undefined && !/\s/.test(dib) && !diburMatches(dib, sourceHtml);
    if (dib.length > 0 && dib.length <= 140 && !decorative) return { dibur: dib, body: rest.replace(LEAD, "").trim() };
  }

  const plainStart = h.replace(LEAD_LABEL, "");
  const plain = stripHtml(plainStart);
  const dash = / [-–] /.exec(plain);
  if (dash && dash.index > 0 && dash.index <= 120) {
    const head = plain.slice(0, dash.index);
    const htmlDash = plainStart.search(/ [-–] /);
    if (htmlDash > 0 && !/<[^>]+>/.test(plainStart.slice(0, htmlDash))) {
      return { dibur: cleanDibur(head), body: plainStart.slice(htmlDash + 3).trim() };
    }
  }

  // דיבור שמסתיים בנקודה — רק באימות מול טקסט המקור, או כשהוא מפנה במפורש לרש״י/תוס׳
  const s = sentenceHead(plainStart);
  if (s) {
    if (REFERS_TO_COMMENTARY.test(s.head) || (sourceHtml && diburMatches(s.head, sourceHtml))) return { dibur: s.head, body: s.body };
  }
  // פתיחה בלי סימן הפרדה: רצף של שלוש מילים ומעלה מהמקור עצמו הוא הדיבור
  const run = sourceHtml ? sourceRun(plainStart, sourceHtml) : null;
  return run ?? { dibur: null, body: html };
}

function sourceRun(html: string, sourceHtml: string): DiburResult | null {
  const lead = /^[^<]*/.exec(html)![0];
  const src = normalizeHebrew(stripHtml(sourceHtml)).split(" ").filter(Boolean);
  const tokens = [...lead.matchAll(/\S+/g)].slice(0, 14);
  const words = tokens.map((t) => normalizeHebrew(t[0]));
  let best = 0;
  for (let i = 0; i < src.length; i++) {
    let n = 0;
    while (n < words.length && n < 12 && words[n] && words[n] === src[i + n]) n++;
    best = Math.max(best, n);
  }
  if (best < 3 || tokens.length < best + 3) return null;
  const end = tokens[best - 1].index + tokens[best - 1][0].length;
  return { dibur: cleanDibur(lead.slice(0, end)), body: html.slice(end).replace(LEAD, "").trim() };
}

/** ראש משפט קצר (עד 14 מילים) שמסתיים בנקודה, נקודתיים או "כו׳" */
function sentenceHead(html: string): { head: string; body: string } | null {
  if (/^\s*</.test(html) && !/^\s*<br>/i.test(html)) return null;
  const h = html.replace(/^\s*(?:<br>\s*)+/i, "");
  const m = new RegExp(`^([^<]{2,110}?(?:\\s(?:וכו|כו)${Q}|[.:]))(?=\\s|<|$)`).exec(h);
  if (!m) return null;
  const head = m[1].replace(TRAIL, "").trim();
  if (!head || head.split(/\s+/).length > 14) return null;
  return { head, body: h.slice(m[1].length).replace(LEAD, "").trim() };
}

export function sefariaSiteUrl(ref: string): string {
  const m = /^(.*?) (\d+[ab]?(?::\d+)*(?:-[\d:ab]+)?)$/.exec(ref.trim());
  const path = m ? `${m[1].replace(/ /g, "_")}.${m[2].replace(/:/g, ".")}` : ref.replace(/ /g, "_");
  return `${SEFARIA_BASE}/${encodeURI(path)}?lang=he`;
}
