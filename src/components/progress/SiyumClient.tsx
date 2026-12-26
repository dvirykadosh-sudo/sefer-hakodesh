"use client";

import Icon from "@/components/ui/Icon";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { burstConfetti } from "@/components/fun/confetti";
import { CERT_DESIGN_LABELS, renderCertificate, shareOrDownload, type CertDesign } from "@/lib/browser-tools";
import { createLocalStore } from "@/lib/local-store";
import { completedBooks } from "@/lib/plans";
import { BOOKS } from "@/lib/catalog";
import { coverOf } from "@/lib/covers";
import { GoldShelf } from "./MePlus";
import { statsStore } from "@/lib/stats";
import { NextSteps } from "@/components/ui/EmptyState";
import { copyText } from "@/lib/toast";

/** כריכת ספר התנ״ך לפי שם התעודה ("ספר בראשית", "בראשית") */
export function coverByTitle(title: string): string | undefined {
  const he = title.replace(/^ספר\s+/, "").trim();
  const book = BOOKS.find((b) => b.corpus === "TANAKH" && b.he === he);
  return book ? coverOf(book.en)?.large : undefined;
}

const nameStore = createLocalStore<string>("sefer:name", "", (raw) => (typeof raw === "string" ? raw : ""));

/** הפסקה הפותחת של ההדרן, עם שם החיבור שהסתיים */
export function hadranText(title: string): string {
  return `הַדְרָן עֲלָךְ ${title} וְהַדְרָךְ עֲלָן,\nדַּעְתָּן עֲלָךְ ${title} וְדַעְתָּךְ עֲלָן,\nלָא נִתְנְשֵׁי מִינָּךְ ${title} וְלָא תִתְנְשֵׁי מִינָּן,\nלָא בְּעָלְמָא הָדֵין וְלָא בְּעָלְמָא דְאָתֵי.`;
}

export default function SiyumClient({ title, detail, at }: { title: string; detail?: string; at?: number }) {
  const savedName = nameStore.use();
  const [name, setName] = useState<string | null>(null);
  const shownName = name ?? savedName;
  const [url, setUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [design, setDesign] = useState<CertDesign>("parchment");
  const blobRef = useRef<Blob | null>(null);

  const stats = statsStore.use();
  const finished = title ? [] : completedBooks(stats);
  const [sample, setSample] = useState<string | null>(null);
  useEffect(() => {
    if (title) return;
    let alive = true;
    let u: string | null = null;
    renderCertificate({ title: "מסכת ברכות", name: "ישראל ישראלי", date: new Date(), design: "parchment" }).then((b) => {
      if (alive) setSample((u = URL.createObjectURL(b)));
    }, () => {});
    return () => {
      alive = false;
      if (u) URL.revokeObjectURL(u);
    };
  }, [title]);
  useEffect(() => {
    if (!title) return;
    burstConfetti(window.innerWidth / 2, window.innerHeight / 3, 120);
  }, [title]);

  useEffect(() => {
    if (!title) return;
    let alive = true;
    let objectUrl: string | null = null;
    const t = setTimeout(async () => {
      const blob = await renderCertificate({ title, name: shownName.trim(), date: at ? new Date(at) : new Date(), detail, design, cover: coverByTitle(title) });
      if (!alive) return;
      blobRef.current = blob;
      objectUrl = URL.createObjectURL(blob);
      setUrl(objectUrl);
    }, 250);
    return () => {
      alive = false;
      clearTimeout(t);
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [title, shownName, at, detail, design]);

  if (!title)
    return (
      <main className="mx-auto max-w-5xl px-4 py-8">
        <h1 className="mt-3 font-serif text-5xl font-bold sm:text-6xl">תעודות סיום</h1>
        <p className="mt-3 max-w-2xl text-xl leading-relaxed text-muted">סיימתם פרק, מסכת או תוכנית לימוד? כאן מקבלים תעודה עם השם שלכם, נוסח ההדרן וקדיש דרבנן.</p>
        {finished.length > 0 && (
          <section className="mt-8" aria-labelledby="fin-h">
            <h2 id="fin-h" className="font-serif text-3xl font-bold">סיימתם כבר</h2>
            <ul className="mt-3 border-t border-line">
              {finished.map((b) => (
                <li key={b.book.en} className="border-b border-line">
                  <Link href={`/siyum?title=${encodeURIComponent(b.book.he)}`} className="group flex justify-between gap-4 py-4"><b className="font-serif text-xl group-hover:text-accent">{b.book.he}</b><span className="text-accent">לתעודה</span></Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        <figure className="mt-8 max-w-2xl">
          <div className="overflow-hidden rounded-xl border border-line">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {sample ? <img src={sample} alt="דוגמה לתעודת סיום: מסכת ברכות" className="w-full" /> : <div className="shimmer aspect-[2000/1414] w-full" />}
          </div>
          <figcaption className="mt-2 text-sm text-muted">דוגמה לתעודה. אפשר לבחור עיצוב, להוריד, להדפיס ולשתף.</figcaption>
        </figure>
        <NextSteps steps={[
          { href: "/plans", icon: "target", title: "לבחור תוכנית", text: "פרק אבות בשבוע, תהילים בחודש, הדף היומי" },
          { href: "/study/Pirkei_Avot.1", icon: "book", title: "להתחיל במסכת קצרה", text: "פרקי אבות: שישה פרקים" },
          { href: "/me", icon: "chart", title: "ההתקדמות שלי", text: "מה למדתם ומה נשאר לסיום" },
        ]} />
      </main>
    );

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 text-center">
      {coverByTitle(title) ? <GoldShelf now={{ src: coverByTitle(title)!, he: title }} others={completedBooks(stats).filter((b) => b.book.he !== title.replace(/^ספר\s+/, "") && coverOf(b.book.en)).map((b) => ({ src: coverOf(b.book.en)!.large, he: b.book.he }))} /> : <p className="animate-pop text-6xl"><Icon name="award" /></p>}
      <h1 className="orn-h animate-fade-up mt-2 font-serif text-4xl font-bold">
        מזל טוב! <span className="text-gradient">הדרן עלך {title}</span>
      </h1>
      <p className="mt-2 text-muted">כתבו את שמכם, והורידו או שתפו את התעודה.</p>
      <div className="no-print mx-auto mt-5 flex max-w-lg flex-wrap items-center justify-center gap-2">
        <input
          value={shownName}
          onChange={(e) => {
            setName(e.target.value);
            nameStore.set(e.target.value.slice(0, 40));
          }}
          maxLength={40}
          placeholder="השם שיופיע בתעודה"
          className="min-w-0 flex-1 rounded-xl border border-line bg-surface px-3 py-2 outline-none focus:border-accent"
          aria-label="שם בתעודה"
        />
        <button
          disabled={!blobRef.current || busy}
          onClick={async () => {
            if (!blobRef.current) return;
            setBusy(true);
            await shareOrDownload(blobRef.current, `siyum-${title.replace(/\s+/g, "-")}.png`, `סיימתי את ${title}!`);
            setBusy(false);
          }}
          className="press rounded-xl bg-accent px-4 py-2 font-bold text-bg shadow"
        >
          הורדה / שיתוף
        </button>
        <button onClick={() => window.print()} className="press rounded-xl border border-line px-4 py-2">
          הדפסה
        </button>
        <button
          type="button"
          disabled={!url}
          onClick={() => {
            // רק התעודה, לרוחב דף A4 — בחלון ההדפסה בוחרים "שמירה כ-PDF"
            const st = document.createElement("style");
            st.textContent = "@page{size:A4 landscape;margin:6mm}";
            document.head.appendChild(st);
            document.body.classList.add("printing-cert");
            const done = () => (document.body.classList.remove("printing-cert"), st.remove(), window.removeEventListener("afterprint", done));
            window.addEventListener("afterprint", done);
            window.print();
          }}
          className="press rounded-xl border border-line px-4 py-2 disabled:opacity-50"
          title="בחלון ההדפסה בחרו ״שמירה כ-PDF״"
          data-cert-pdf
        >
          תעודה כ-PDF
        </button>
        <button
          type="button"
          onClick={async () => {
            const text = `סיימתי את ${title}! הדרן עלך ${title}`;
            const url = location.href;
            if (navigator.share) await navigator.share({ title: "סיום", text, url }).catch(() => {});
            else copyText(`${text}\n${url}`, "הודעת הסיום הועתקה");
          }}
          className="press rounded-xl border border-line px-4 py-2"
          data-siyum-share
        >
          ↗ שיתוף הסיום
        </button>
      </div>
      <fieldset className="no-print mx-auto mt-3 flex flex-wrap justify-center gap-2" data-cert-design>
        <legend className="sr-only">עיצוב התעודה</legend>
        {(Object.keys(CERT_DESIGN_LABELS) as CertDesign[]).map((d) => (
          <label key={d} className={`press cursor-pointer rounded-lg border px-3 py-1 text-sm ${design === d ? "border-accent bg-accent-soft font-bold" : "border-line"}`}>
            <input type="radio" name="cert-design" className="sr-only" checked={design === d} onChange={() => setDesign(d)} />
            {CERT_DESIGN_LABELS[d]}
          </label>
        ))}
      </fieldset>
      <div className="cert-wrap mt-6 overflow-hidden rounded-2xl border border-line shadow-2xl">
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt={`תעודת סיום: ${title}`} className="w-full" />
        ) : (
          <div className="shimmer aspect-[2000/1414] w-full" />
        )}
      </div>
      <section className="mx-auto mt-8 max-w-2xl rounded-3xl border border-line bg-surface p-6 text-start" aria-labelledby="hadran-title">
        <div className="flex items-center justify-between gap-2">
          <h2 id="hadran-title" className="font-serif text-2xl font-bold">
            נוסח ההדרן
          </h2>
          <button onClick={() => copyText(hadranText(title), "נוסח ההדרן הועתק")} className="no-print press rounded-lg border border-line px-3 py-1 text-sm hover:border-accent">
            ⧉ העתקה
          </button>
        </div>
        <p className="mt-3 whitespace-pre-line font-serif text-xl leading-loose">{hadranText(title)}</p>
        <details className="mt-4 rounded-2xl border border-line p-3" data-kaddish>
          <summary className="cursor-pointer font-semibold">קדיש דרבנן</summary>
          <p className="mt-2 whitespace-pre-line font-serif text-lg leading-loose">{KADDISH_DERABBANAN}</p>
          <p className="mt-1 text-xs text-muted">
            נאמר בעשרה (מניין) אחרי לימוד תורה שבעל פה — נוסח אשכנז. בסיום מסכת נוהגים לומר את הקדיש הארוך (״דהוא עתיד לאתחדתא״) שבסוף כל מסכת בש״ס.
          </p>
          <button type="button" onClick={() => copyText(KADDISH_DERABBANAN, "הקדיש הועתק")} className="no-print press mt-2 rounded-lg border border-line px-3 py-1 text-sm hover:border-accent">
            ⧉ העתקה
          </button>
        </details>
        <p className="mt-2 text-xs text-muted">אומרים שלוש פעמים. הנוסח המלא (עם ״יהי רצון״ והקדיש) — בסידור או בסוף כל מסכת בש״ס וילנא.</p>
      </section>
    </main>
  );
}

const KADDISH_DERABBANAN = `יתגדל ויתקדש שמה רבא. בעלמא די ברא כרעותה, וימליך מלכותה, בחייכון וביומיכון ובחיי דכל בית ישראל, בעגלא ובזמן קריב, ואמרו אמן.
יהא שמה רבא מברך לעלם ולעלמי עלמיא.
יתברך וישתבח ויתפאר ויתרומם ויתנשא ויתהדר ויתעלה ויתהלל שמה דקדשא בריך הוא, לעלא מן כל ברכתא ושירתא, תשבחתא ונחמתא, דאמירן בעלמא, ואמרו אמן.
על ישראל ועל רבנן ועל תלמידיהון ועל כל תלמידי תלמידיהון, ועל כל מאן דעסקין באוריתא, די באתרא הדין ודי בכל אתר ואתר, יהא להון ולכון שלמא רבא, חנא וחסדא ורחמין, וחיין אריכין, ומזונא רויחא, ופורקנא, מן קדם אבוהון די בשמיא וארעא, ואמרו אמן.
יהא שלמא רבא מן שמיא, וחיים טובים עלינו ועל כל ישראל, ואמרו אמן.
עושה שלום במרומיו, הוא ברחמיו יעשה שלום עלינו ועל כל ישראל, ואמרו אמן.`;
