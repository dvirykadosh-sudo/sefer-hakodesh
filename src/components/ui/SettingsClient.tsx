"use client";

import { sure } from "@/lib/sure";
import OwnWords from "./OwnWords";
import { useEffect, useState } from "react";
import { applyTheme, THEMES, type Theme } from "@/components/ThemeSwitcher";
import { DEFAULT_SETTINGS, HIGHLIGHT_COLORS, settingsStore, type ReaderSettings } from "@/lib/reader";
import { remapKey, STUDY_KEYS } from "@/lib/shortcuts";
import { copyText, toast } from "@/lib/toast";
import { hebrewVoices } from "@/lib/browser-tools";
import { errorLogStore, errorLogText } from "@/lib/error-log";

const box = "rounded-3xl border border-line bg-surface p-5";

function Toggle({ k, label, hint }: { k: keyof ReaderSettings; label: string; hint?: string }) {
  const s = settingsStore.use();
  const on = !!s[k];
  return (
    <label className="flex cursor-pointer items-start gap-3 py-1.5">
      <input type="checkbox" checked={on} onChange={(e) => settingsStore.set((x) => ({ ...x, [k]: e.target.checked }))} role="switch" className="swt" />
      <span>
        <span className="font-semibold">{label}</span>
        {hint && <span className="block text-sm text-muted">{hint}</span>}
      </span>
    </label>
  );
}

function Choice<K extends keyof ReaderSettings>({ k, label, options }: { k: K; label: string; options: [ReaderSettings[K], string][] }) {
  const s = settingsStore.use();
  return (
    <fieldset className="py-1.5">
      <legend className="font-semibold">{label}</legend>
      <div className="mt-1 flex flex-wrap gap-1.5">
        {options.map(([v, l]) => (
          <label key={String(v)} className={`press cursor-pointer rounded-lg border px-3 py-1 text-sm ${(s[k] ?? DEFAULT_SETTINGS[k]) === v ? "border-accent bg-accent-soft font-bold" : "border-line"}`}>
            <input type="radio" name={String(k)} className="sr-only" checked={(s[k] ?? DEFAULT_SETTINGS[k]) === v} onChange={() => settingsStore.set((x) => ({ ...x, [k]: v }))} />
            {l}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Slider({ k, label, min, max, step, fmt }: { k: "uiScale" | "letterSpacing" | "scale" | "leading" | "commentScale" | "mobileCommentScale" | "dafCenter" | "ttsRate" | "ttsPause" | "ttsCommentRate"; label: string; min: number; max: number; step: number; fmt: (v: number) => string }) {
  const s = settingsStore.use();
  const v = (s[k] as number) ?? (DEFAULT_SETTINGS[k] as number);
  const id = `set-${k}`;
  return (
    <div className="py-1.5">
      <label htmlFor={id} className="flex justify-between font-semibold">
        {label} <span className="font-normal text-muted">{fmt(v)}</span>
      </label>
      <input id={id} type="range" min={min} max={max} step={step} value={v} onChange={(e) => settingsStore.set((x) => ({ ...x, [k]: Number(e.target.value) }))} className="w-full accent-[var(--color-accent)]" aria-valuetext={fmt(v)} />
    </div>
  );
}

/** ארבעה צבעים לאייקון של האתר המותקן */
function AppIconPick() {
  const s = settingsStore.use(), cur = s.appIcon ?? "blue";
  return (
    <fieldset className="py-2">
      <legend className="font-semibold">האייקון של האפליקציה</legend>
      <p className="text-sm text-muted">בוחרים לפני ההתקנה במסך הבית. אם האתר כבר מותקן, מתקינים אותו שוב.</p>
      <div className="mt-2 flex flex-wrap gap-4">{([["blue", "כחול"], ["gold", "זהב"], ["olive", "זית"], ["wine", "יין"]] as const).map(([c, t]) => <label key={c} className="grid cursor-pointer justify-items-center gap-1 text-sm"><input type="radio" name="appIcon" className="peer sr-only" checked={cur === c} onChange={() => settingsStore.set((x) => ({ ...x, appIcon: c }))} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/icons/app-${c}-192.png`} alt="" width={72} height={72} className="rounded-2xl outline-offset-4 peer-checked:outline-3 peer-checked:outline-accent peer-focus-visible:outline-3 peer-focus-visible:outline-gold" /><span>{t}</span></label>)}</div>
    </fieldset>
  );
}

function ThemeCards() {
  const [t, setT] = useState<Theme | null>(null);
  useEffect(() => {
    const read = () => setT(document.documentElement.getAttribute("data-theme") as Theme);
    read();
    window.addEventListener("sefer:theme-change", read);
    return () => window.removeEventListener("sefer:theme-change", read);
  }, []);
  return (
    <div role="group" aria-label="מצב התצוגה" className="my-4 grid grid-cols-3 gap-3">
      {THEMES.map((x) => (
        <button key={x.id} type="button" aria-pressed={t === x.id} onClick={() => applyTheme(x.id)} className="press thc" data-theme={x.id} data-theme-card={x.id}>
          <span className="thc-t">בראשית</span>
          <span className="thc-l" /><span className="thc-l" /><span className="thc-l" />
          <b>{x.label}</b>
        </button>
      ))}
    </div>
  );
}

/** גופן לקריאה וגופן לממשק, יחד. כל כפתור כתוב בגופנים שלו */
const PAIRS: { t: string; font: ReaderSettings["font"]; ui: ReaderSettings["uiFont"]; a: string; b: string }[] = [
  { t: "ספר מודרני", font: "serif", ui: "heebo", a: "Frank Ruhl Libre", b: "IBM Plex Sans Hebrew" },
  { t: "דפוס עתיק", font: "david", ui: "serif", a: "David Libre", b: "Frank Ruhl Libre" },
  { t: "ברור ופשוט", font: "sans", ui: "system", a: "Heebo", b: "system-ui" },
  { t: "ספר לימוד", font: "noto", ui: "heebo", a: "Noto Serif Hebrew", b: "IBM Plex Sans Hebrew" },
];
function FontPairs() {
  const s = settingsStore.use();
  return <fieldset className="py-1.5"><legend className="font-semibold">זוג גופנים</legend><div className="mt-2 grid gap-2 sm:grid-cols-2">{PAIRS.map((p) => <button key={p.t} type="button" className="pair press" aria-pressed={s.font === p.font && s.uiFont === p.ui} onClick={() => settingsStore.set((x) => ({ ...x, font: p.font, uiFont: p.ui }))}><b style={{ fontFamily: `"${p.a}", serif` }}>בְּרֵאשִׁית בָּרָא</b><small style={{ fontFamily: `"${p.b}", sans-serif` }}>{p.t}</small></button>)}</div></fieldset>;
}

export default function SettingsClient() {
  const s = settingsStore.use();
  return (
    <div className="mt-6 grid items-start gap-5 md:grid-cols-2">
      <section className={box} aria-labelledby="st-look">
        <h2 id="st-look" className="font-serif text-2xl font-bold">
          מראה
        </h2>
        <ThemeCards />
        <Choice k="gilt" label="צבע ההדגשה במצב לילה" options={[["gold", "זהב"], ["silver", "כסף"], ["copper", "נחושת"], ["tekhelet", "תכלת"]]} />
        <Choice k="accent" label="צבע הכפתורים והקישורים" options={[["blue", "כחול"], ["olive", "זית"], ["wine", "יין"], ["plum", "שזיף"], ["sea", "ים"]]} />
        <Toggle k="shabbatTheme" label="גוון תכלת בשבת" hint="בערב שבת ובשבת העיטורים הופכים לתכלת, אוטומטית (קירוב: שישי מ-16:00 עד מוצאי שבת 20:00)." />
        <Toggle k="hcTheme" label="ניגודיות גבוהה מלאה" hint="שחור ולבן עם הדגשות צהובות, בכל אחד מהמצבים." />
        <Toggle k="hcText" label="ניגודיות גבוהה בטקסט בלבד" hint="שחור על לבן, או לבן על שחור, רק באזור הלימוד." />
        <Toggle k="hcSide" label="ניגודיות גבוהה במפרשים" hint="רק בחלונית המפרשים." />
        <Toggle k="hcMenu" label="ניגודיות גבוהה בתפריטים" hint="רק בכותרת, בתפריט ובסרגל התחתון." />
        <Toggle k="aaa" label="ניגודיות AAA (7:1)" hint="טקסט משני כהה יותר, לעמידה בתקן AAA." />
        <Toggle k="oled" label="שחור מלא" hint="במצב לילה הרקע שחור לגמרי. חוסך סוללה במסכי OLED." />
        <Toggle k="eink" label="מסך נייר אלקטרוני" hint="שחור על לבן, בלי צללים ובלי תנועה." />
        <Toggle k="pocket" label="מצב ספר כיס" hint="שוליים צרים וטקסט גדול יותר, לטלפון קטן." />
        <Slider k="uiScale" label="גודל הממשק כולו" min={0.85} max={1.3} step={0.05} fmt={(v) => `${Math.round(v * 100)}%`} />
        <Toggle k="autoNight" label="החלפה אוטומטית" hint="מצב לילה מ-19:00 עד 06:00, ומצב אור בשאר השעות." />
        <Toggle k="warm" label="עיניים עייפות" hint="גוון חם ופחות אור כחול — נעים בלילה." />
        <Toggle k="motion" label="אנימציות" hint="כבו אם התנועה מפריעה." />
        <Choice k="motionLevel" label="עוצמת התנועה" options={[[undefined, "מלאה"], ["gentle", "עדינה"]]} />
        <Toggle k="dusk" label="ירידה הדרגתית בערב" hint="משש בערב ועד עשר המסך מתכהה לאט, עד שליש מהדרך." />
        <Toggle k="twilight" label="גוון דמדומים" hint="במצב לילה, מחמש בערב עד תשע: סגול כהה וכתום רך במקום הכחול." />
        <Toggle k="stam" label="פסוקים מיוחדים בכתב סת״ם" hint="שמע, עשרת הדיברות ושירת הים במסך הלימוד." />
        <Toggle k="handNotes" label="ההערות שלי בכתב יד" hint="כל מה שכתבתם לעצמכם מופיע בגופן של כתב יד." />
        <Toggle k="celebrate" label="חגיגות סיום" hint="קונפטי בסיום פרק, תוכנית או תעודה. כבוי = מצב שקט." />
        <Toggle k="toastLong" label="הודעות ארוכות יותר" hint="הודעות קופצות (״הועתק״, ״נשמר״) נשארות 6 שניות במקום 2.4." />
        <Choice k="numerals" label="מספור פסוקים וקטעים" options={[["hebrew", "אותיות (א, ב, ג)"], ["digits", "ספרות (1, 2, 3)"]]} />
        <FontPairs />
        <Choice k="uiFont" label="גופן הממשק" options={[["heebo", "חֶבּוֹ (ברירת מחדל)"], ["serif", "פרנק רוהל"], ["system", "גופן המכשיר"]]} />
      </section>

      <section className={box} aria-labelledby="st-access">
        <h2 id="st-access" className="font-serif text-2xl font-bold">
          נגישות ונוחות
        </h2>
        <Toggle k="colorblind" label="צבעים לעיוורי צבעים" hint="צבעי השיטות במחלוקות בפלטה שמובחנת גם בעיוורון צבעים (כחול, כתום, ירוק-טורקיז, ורוד)." />
        <Toggle k="noLimit" label="מבחנים בלי הגבלת זמן" hint="מבטל את השעון בכל מבחן וחידון." />
        <Toggle k="shortHome" label="דף בית קצר" hint="רק מה שצריך בכל יום: חיפוש, השולחן שלכם, הפרשה, התפילה והלימוד היומי." />
        <Toggle k="bigTargets" label="כפתורים גדולים" hint="אזורי לחיצה של 44 פיקסלים לפחות — נוח בטלפון ולמי שמתקשה לדייק." />
        <Toggle k="minimal" label="מצב מינימלי" hint="בלי צבע הדגשה משני ובלי התגית ״קטע חם״. רק הטקסט והצבע המוביל." />
        <Choice k="floatSide" label="צד הכפתורים הצפים" options={[["left", "שמאל"], ["right", "ימין"]]} />
        <Toggle k="lefty" label="מראה לשמאליים" hint="הכותרת, הסרגל התחתון, הכפתורים הצפים וחלונית המפרשים עוברים לצד השני." />
        <Choice k="breakMin" label="הצעה להפסקה אחרי קריאה רצופה" options={[[0, "כבוי"], [20, "20 דקות"], [40, "40 דקות"], [60, "שעה"]]} />
        <Toggle k="dataSaver" label="חיסכון בגלישה" hint="בלי ציורי הנוף הגדולים בראש הדפים. מתאים לחבילה קטנה או לרשת איטית." />
        <Toggle k="dropCap" label="אות פותחת מעוטרת" hint="האות הראשונה של הפרק בגדול." />
        <Toggle k="parchment" label="מרקם קלף עתיק" hint="גרעיניות וכתמים עדינים ברקע, כמו דף ישן (יפה במיוחד במצב קלף)." />
        <Toggle k="hourTint" label="רקע לפי שעות היום" hint="גוון עדין שמשתנה: שחר, יום, בין הערביים ולילה." />
        <Toggle k="seasonal" label="צבעי עונה" hint="פס צבע עדין בראש המסך לפי הלוח העברי: ימים נוראים, סוכות, חנוכה, פסח, שבועות ובין המצרים." />
        <Toggle k="softSounds" label="צלילים רכים" hint="רשרוש נייר בדפדוף, וצליל עדין בסיום פרק." />
        <Toggle k="tilt" label="ציור שזז עם הטלפון" hint="הציור שבראש הדף נע מעט כשמטים את המכשיר." />
        <AppIconPick />
        <Toggle k="clickSound" label="צליל בלחיצה" hint="קליק שקט ועדין בלחיצה על כפתורים." />
        <Toggle k="dyslexia" label="קריאה נוחה לדיסלקציה" hint="ריווח אותיות ומילים, שורות מרווחות ובלי יישור לשני הצדדים." />
        <Toggle k="magnify" label="זכוכית מגדלת למילה" hint="במחשב: המילה שמתחת לעכבר מוצגת בגדול." />
        <Choice k="switchScan" label="שליטה במתג אחד או במקש אחד" options={[[0, "כבוי"], [1.5, "מהיר"], [2.5, "רגיל"], [4, "איטי"]]} />
        <Choice k="depthSide" label="צד חלונית המפרשים (במחשב)" options={[["end", "שמאל"], ["start", "ימין"]]} />
        <Toggle k="haptics" label="רטט קל" hint="רטט שונה לסימנייה, לסיום ולטעות (אם המכשיר תומך)." />
        <Toggle k="oneHand" label="יד אחת" hint="בטלפון: הלשוניות, התפריט, החיפוש והחזרה יורדים לתחתית המסך." />
        <Choice k="swipe" label="החלקה שמאלה על הטקסט בטלפון" options={[["comments", "פותחת את המפרשים"], ["move", "חוזרת לקטע הקודם"]]} />
        <Toggle k="dotBar" label="סרגל שמצטמצם" hint="בטלפון: בגלילה למטה הסרגל התחתון הופך לנקודה אחת." />
        <Toggle k="adaptTap" label="כפתורים שלומדים את היד" hint="אם מפספסים כפתורים לעיתים קרובות, הם גדלים מעט. הכול נשאר במכשיר." />
        <Toggle k="roundLens" label="זכוכית מגדלת עגולה" hint="עדשה שעוקבת אחרי הסמן או האצבע ומגדילה את הדף כולו." />
        <Toggle k="handCursor" label="סמן בצורת יד" hint="במחשב: הסמן הופך ליד מצביעה, כמו זו שקוראים בה בתורה." />
        <Toggle k="tv" label="מצב טלוויזיה" hint="ניווט בכל האתר בחיצים ובשלט, עם אותיות גדולות ומסגרת ברורה." />
        <Toggle k="autoFocus" label="מיקוד אוטומטי" hint="הסמן קופץ לתיבת החיפוש או השאלה בכניסה לדף. כבו אם זה מפריע לקורא מסך או פותח מקלדת בטלפון." />
      </section>

      <section className={box} aria-labelledby="st-read">
        <h2 id="st-read" className="font-serif text-2xl font-bold">
          קריאה
        </h2>
        <Slider k="scale" label="גודל טקסט המקור" min={0.8} max={3} step={0.05} fmt={(v) => `${Math.round(v * 100)}%`} />
        <Slider k="leading" label="ריווח שורות" min={1.6} max={2.6} step={0.1} fmt={(v) => v.toFixed(1)} />
        <Slider k="letterSpacing" label="ריווח אותיות" min={0} max={0.12} step={0.01} fmt={(v) => (v ? `+${Math.round(v * 100)}` : "רגיל")} />
        <Slider k="commentScale" label="גודל הפירושים" min={0.8} max={1.5} step={0.05} fmt={(v) => `${Math.round(v * 100)}%`} />
        <Slider k="mobileCommentScale" label="גודל הפירושים בטלפון (בנוסף)" min={0.8} max={1.5} step={0.05} fmt={(v) => `${Math.round(v * 100)}%`} />
        <Slider k="dafCenter" label="רוחב הגמרא במרכז צורת הדף" min={1.2} max={2.4} step={0.1} fmt={(v) => `×${v.toFixed(1)}`} />
        <Toggle k="margins" label="שולי הדף בגמרא" hint="עין משפט, מסורת הש״ס ותורה אור מתחת לצורת הדף." />
        <Toggle k="hideBrief" label="בלי שאלת פתיחה" hint="בראש כל פרק בתנ״ך יש שאלה ותקציר קצר. סמנו כדי להסתיר." />
        <Toggle k="openBook" label="ספר פתוח" hint="במסך רחב: הפרק או העמוד הבא מוצג ליד הנוכחי. במסך בינוני עוזר לעבור גם למצב ריכוז (z)." />
        <Toggle k="dafLines" label="מספרי שורות בצורת הדף" hint="מספר ליד כל שורה חמישית. לפי הפריסה במסך שלך, לא לפי דפוס וילנא." />
        <Toggle k="englishSide" label="תרגום אנגלי בצד" hint="כשהתרגום האנגלי פתוח: ליד המקור במקום מתחתיו. במסך צר יותר הוא נשאר מתחת." />
        <Toggle k="segHeadings" label="כותרת לכל קטע (לקורא מסך)" hint="מאפשר לעבור בין הקטעים בניווט לפי כותרות. אין שינוי במראה." />
        <Toggle k="softNikud" label="ניקוד בגוון רך" hint="האותיות בולטות, והניקוד עדין מהן." />
        <Toggle k="teamimColor" label="טעמי המקרא בצבע" hint="הטעמים מוצגים בגוון עדין, כך שקל להבדיל בינם לבין הניקוד (בניקוד וטעמים מלא)." />
        <Choice k="nikud" label="ניקוד" options={[["full", "ניקוד וטעמים"], ["no-teamim", "ניקוד בלבד"], ["hard", "ניקוד חלקי (רק מילים קשות)"], ["none", "בלי ניקוד"]]} />
        <Choice k="godName" label="שם ה׳ (הוי״ה) בטקסט" options={[["plain", "כפי שבמקור"], ["hey", "ה׳"], ["dalet", "ד׳ (להדפסה)"]]} />
        <Toggle k="ruler" label="סרגל קריאה" hint="פס שעוקב אחרי העכבר ומבליט את השורה שקוראים." />
        <Choice k="font" label="גופן המקור" options={[["serif", "פרנק רוהל"], ["sans", "מודרני"], ["noto", "נוטו סריף"], ["david", "דוד"]]} />
        <Toggle k="publicReading" label="קריאה בציבור" hint="אותיות גדולות במיוחד וטקסט ממורכז — להקרנה או לקריאה מרחוק." />
        <Toggle k="compact" label="תצוגה צפופה" hint="פחות רווח בין הקטעים בתצוגה הנקייה." />
        <Toggle k="readDots" label="סימון קטעים שנקראו" hint="נקודה ירוקה ליד מספר של קטע שכבר עברתם עליו." />
        <Toggle k="rashi" label="פירושים בכתב רש״י" />
        <Toggle k="justify" label="יישור לשני הצדדים" />
        <Toggle k="contrast" label="ניגודיות גבוהה" />
      </section>

      <TtsSection />
      <HighlightNames />
      <KeysSection />

      <section className={`${box} md:col-span-2`} aria-labelledby="st-reset">
        <h2 id="st-reset" className="font-serif text-xl font-bold">
          ↺ איפוס
        </h2>
        <p className="text-sm text-muted">מחזיר את כל הגדרות התצוגה והקריאה לברירת המחדל. ההתקדמות, ההערות והסימניות לא נמחקות.</p>
        <button
          type="button"
          onClick={() => {
            settingsStore.set(DEFAULT_SETTINGS);
            toast("ההגדרות אופסו", "↺");
          }}
          disabled={JSON.stringify(s) === JSON.stringify(DEFAULT_SETTINGS)}
          className="press mt-2 rounded-lg border border-line px-4 py-1.5 hover:border-accent disabled:opacity-60"
        >
          איפוס הגדרות
        </button>
      </section>
      <ErrorLog />
      <StorageManager />
    </div>
  );
}

/** שם אישי לכל צבע הדגשה, כדי לסמן לפי נושא */
function HighlightNames() {
  const s = settingsStore.use();
  return (
    <section className={box} aria-labelledby="st-hl">
      <h2 id="st-hl" className="font-serif text-2xl font-bold">
        צבעים לפי נושא
      </h2>
      <p className="text-sm text-muted">תנו שם לכל צבע (״קושיות״, ״הלכה״, ״מוסר״). השם מופיע במסך הלימוד וב״הלימוד שלי״.</p>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2" data-highlight-names>
        {HIGHLIGHT_COLORS.map((c) => (
          <li key={c.id} className="flex items-center gap-2">
            <span aria-hidden className="h-6 w-6 shrink-0 rounded-full border border-line" style={{ background: c.css }} />
            <input
              aria-label={`שם לצבע ${c.label}`}
              value={s.hlLabels?.[c.id] ?? ""}
              placeholder={c.label}
              maxLength={24}
              onChange={(e) => settingsStore.set((x) => ({ ...x, hlLabels: { ...x.hlLabels, [c.id]: e.target.value || undefined } }))}
              className="min-w-0 flex-1 rounded-lg border border-line bg-bg px-2 py-1 text-sm outline-none focus:border-accent"
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** החלפת קיצורי המקלדת של מסך הלימוד */
function KeysSection() {
  const s = settingsStore.use();
  const changed = Object.keys(s.keys ?? {}).length > 0;
  return (
    <section className={box} aria-labelledby="st-keys">
      <h2 id="st-keys" className="font-serif text-2xl font-bold">
        קיצורי מקלדת בלימוד
      </h2>
      <p className="text-sm text-muted">לחצו על תיבה והקישו את המקש הרצוי.</p>
      <ul className="scrollbar-thin mt-3 max-h-80 space-y-1 overflow-y-auto" data-shortcut-editor>
        {STUDY_KEYS.map(([action, label]) => (
          <li key={action} className="flex items-center justify-between gap-3 text-sm">
            <label htmlFor={`key-${action}`}>{label}</label>
            <input
              id={`key-${action}`}
              readOnly
              dir="ltr"
              value={s.keys?.[action] ?? action}
              onKeyDown={(e) => {
                if (e.key === "Tab" || e.ctrlKey || e.metaKey || e.altKey || e.key === "Shift") return;
                e.preventDefault();
                e.stopPropagation();
                const r = remapKey(settingsStore.get().keys, action, e.key);
                if ("error" in r) toast(r.error, "⚠️");
                else settingsStore.set((x) => ({ ...x, keys: r.map }));
              }}
              className={`w-12 rounded-lg border bg-bg px-2 py-1 text-center font-bold outline-none focus:border-accent ${s.keys?.[action] ? "border-gold" : "border-line"}`}
            />
          </li>
        ))}
      </ul>
      <button type="button" disabled={!changed} onClick={() => settingsStore.set((x) => ({ ...x, keys: {} }))} className="press mt-3 rounded-lg border border-line px-4 py-1 text-sm hover:border-accent disabled:opacity-60">
        חזרה לקיצורים הרגילים
      </button>
    </section>
  );
}

/** יומן השגיאות המקומי — כדי לצרף לדיווח על תקלה */
function ErrorLog() {
  const list = errorLogStore.use();
  return (
    <section className={`${box} md:col-span-2`} aria-labelledby="st-errors" data-error-log>
      <h2 id="st-errors" className="font-serif text-xl font-bold">
        יומן תקלות
      </h2>
      <p className="text-sm text-muted">שגיאות שקרו בדפדפן שלכם באתר (נשמר רק אצלכם, לא נשלח לשום מקום). אם משהו לא עבד — אפשר להעתיק ולצרף לדיווח.</p>
      {list.length === 0 ? (
        <p className="mt-2 text-sm">✓ אין תקלות רשומות.</p>
      ) : (
        <>
          <ul className="mt-2 max-h-48 space-y-1 overflow-y-auto text-sm" dir="auto">
            {list.map((e) => (
              <li key={e.at + e.message} className="rounded-lg bg-surface-2 px-2 py-1">
                <span className="text-xs text-muted">{new Date(e.at).toLocaleString("he-IL")} · {e.path}</span>
                <span className="block break-words">{e.message}</span>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex gap-2">
            <button type="button" onClick={() => copyText(errorLogText(list), "היומן הועתק")} className="press rounded-lg border border-line px-3 py-1 text-sm hover:border-accent">
              ⧉ העתקה
            </button>
            <button type="button" onClick={() => errorLogStore.set([])} className="press rounded-lg border border-line px-3 py-1 text-sm hover:border-accent">
              ניקוי
            </button>
          </div>
        </>
      )}
    </section>
  );
}

/** ניהול אחסון: כמה מקום האתר תופס בדפדפן, ופינוי מטמון הקריאה בלי למחוק נתונים אישיים */
function StorageManager() {
  const [info, setInfo] = useState<{ usage: number; quota: number; local: number; caches: string[] } | null>(null);
  const load = async () => {
    let local = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i) ?? "";
      local += (k.length + (localStorage.getItem(k)?.length ?? 0)) * 2;
    }
    const est = (await navigator.storage?.estimate?.().catch(() => null)) ?? null;
    const names = typeof caches !== "undefined" ? await caches.keys().catch(() => []) : [];
    setInfo({ usage: est?.usage ?? 0, quota: est?.quota ?? 0, local, caches: names });
  };
  useEffect(() => {
    load();
  }, []);
  const mb = (n: number) => (n / 1024 / 1024).toFixed(n > 10 * 1024 * 1024 ? 0 : 1);
  return (
    <section className={`${box} md:col-span-2`} aria-labelledby="st-storage" data-storage>
      <h2 id="st-storage" className="font-serif text-xl font-bold">
        אחסון בדפדפן
      </h2>
      {!info ? (
        <p className="text-sm text-muted">בודק…</p>
      ) : (
        <>
          <p className="text-sm">
            נתונים אישיים (התקדמות, הערות, סימניות, הגדרות): <b>{(info.local / 1024).toFixed(0)} KB</b>
            {info.quota > 0 && (
              <>
                {" "}· סך הכול באתר: <b>{mb(info.usage)} MB</b> מתוך {mb(info.quota)} MB פנויים לאתר
              </>
            )}
          </p>
          <LocalUsage />
          <p className="mt-1 text-xs text-muted">מטמון לקריאה בלי רשת: {info.caches.length ? `${info.caches.length} מאגרים` : "ריק"}</p>
          <button
            type="button"
            disabled={!info.caches.length}
            onClick={async () => {
              if (!await sure("לפנות את מטמון הקריאה? ההתקדמות וההערות נשארות. דפים שנשמרו לקריאה בלי רשת יירדו שוב בפעם הבאה.")) return;
              await Promise.all(info.caches.map((n) => caches.delete(n)));
              toast("המטמון פונה", "💾");
              load();
            }}
            className="press mt-2 rounded-lg border border-line px-4 py-1.5 text-sm hover:border-accent disabled:opacity-60"
          >
            פינוי מטמון הקריאה
          </button>
        </>
      )}
    </section>
  );
}

/** סטטיסטיקות שימוש מקומיות — מה נשמר אצלכם (נספר מתוך האחסון המקומי בלבד) */
function LocalUsage() {
  const [rows, setRows] = useState<[string, number][]>([]);
  useEffect(() => {
    const read = (k: string): unknown => {
      try {
        return JSON.parse(localStorage.getItem(k) ?? "null");
      } catch {
        return null;
      }
    };
    const len = (v: unknown) => (Array.isArray(v) ? v.length : v && typeof v === "object" ? Object.keys(v).length : 0);
    const stats = read("sefer:stats") as { refs?: object; minutes?: Record<string, number> } | null;
    setRows([
      ["פרקים ודפים שנפתחו", len(stats?.refs)],
      ["ימים עם לימוד", Object.values(stats?.minutes ?? {}).filter((m) => m > 0).length],
      ["הערות והדגשות", len(read("sefer:notes"))],
      ["סימניות", len(read("sefer:bookmarks"))],
      ["שאלות ב״שאל״", len(read("sefer:ask-history"))],
      ["תוכניות לימוד", len(read("sefer:plans"))],
      ["דפי מקורות שמורים", len(read("sefer:sheets"))],
    ]);
  }, []);
  return (
    <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm sm:grid-cols-4" data-local-usage>
      {rows.map(([k, v]) => (
        <div key={k} className="flex justify-between gap-2 rounded-lg bg-surface-2 px-2 py-1">
          <dt className="text-muted">{k}</dt>
          <dd className="font-bold">{v.toLocaleString("he-IL")}</dd>
        </div>
      ))}
    </dl>
  );
}

/** הקראה: קול, מהירויות, הפסקה בין קטעים, מעבר אוטומטי לפרק הבא */
function TtsSection() {
  const s = settingsStore.use();
  const [voices, setVoices] = useState<{ name: string; lang: string }[]>([]);
  useEffect(() => {
    const load = () => setVoices(hebrewVoices());
    load();
    if (typeof speechSynthesis === "undefined") return;
    speechSynthesis.addEventListener?.("voiceschanged", load);
    return () => speechSynthesis.removeEventListener?.("voiceschanged", load);
  }, []);
  return (
    <section className={box} aria-labelledby="st-tts" data-tts-settings>
      <h2 id="st-tts" className="font-serif text-2xl font-bold">
        הקראה
      </h2>
      <label className="block py-1.5">
        <span className="font-semibold">קול</span>
        <select value={s.ttsVoice ?? ""} onChange={(e) => settingsStore.set((x) => ({ ...x, ttsVoice: e.target.value }))} className="mt-1 w-full rounded-xl border border-line bg-bg px-3 py-1.5" data-tts-voice>
          <option value="">ברירת המחדל של המכשיר</option>
          {voices.map((v) => (
            <option key={v.name} value={v.name}>
              {v.name} ({v.lang})
            </option>
          ))}
        </select>
        {!voices.length && <span className="mt-1 block text-xs text-muted">לא נמצאו במכשיר קולות בעברית — ההקראה תשתמש בקול ברירת המחדל (אם יש).</span>}
      </label>
      <Slider k="ttsRate" label="מהירות הקראת המקור" min={0.5} max={1.6} step={0.05} fmt={(v) => `×${v.toFixed(2)}`} />
      <Slider k="ttsCommentRate" label="מהירות הקראת פירושים" min={0.5} max={1.6} step={0.05} fmt={(v) => `×${v.toFixed(2)}`} />
      <Slider k="ttsPause" label="הפסקה בין קטעים" min={0} max={5} step={0.5} fmt={(v) => (v ? `${v} שנ׳` : "בלי")} />
      <Toggle k="ttsTwo" label="שני קולות: שואל ומשיב" hint="בגמרא מפוסקת, השאלה נשמעת בקול גבוה והתשובה בקול נמוך." />
      <Toggle k="ttsAutoNext" label="מעבר אוטומטי לפרק הבא" hint="בסוף ההקראה — עוברים לפרק הבא וממשיכים להקריא." />
      <OwnWords />
    </section>
  );
}
