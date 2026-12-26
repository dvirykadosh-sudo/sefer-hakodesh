import { ogPage } from "@/lib/og";
import type { Metadata } from "next";
import Link from "next/link";
import YearCircle, { type YM } from "@/components/play/YearCircle";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { gregDate, todayIso } from "@/lib/halacha-days";
import { hdate, plus, roshHashana, utc } from "@/lib/hebrew-year";
import { toHebrewNumeral } from "@/lib/refs";

export const dynamic = "force-dynamic";
const description = "מעגל השנה העברית: כל החודשים, החגים והצומות בציור אחד, והמקום שבו אנחנו היום.";
export const metadata: Metadata = { title: "מעגל השנה", description, openGraph: { title: "מעגל השנה", description, images: [ogPage("/year")] } };
type Ev = [number, string, string];
const F = "/holidays/fasts";
const M: [string, string, string, string, Ev[]][] = [
  ["Tish", "תשרי", "מאזניים", "tishrei", [[1, "ראש השנה", "/holidays/rosh-hashana"], [3, "צום גדליה", F], [10, "יום הכיפורים", "/holidays/yom-kippur"], [15, "סוכות", "/holidays/sukkot"], [22, "שמיני עצרת ושמחת תורה", "/holidays/simchat-torah"]]],
  ["Hesh", "מרחשוון", "עקרב", "olive", []], ["Kis", "כסלו", "קשת", "chanukah", [[25, "חנוכה", "/holidays/chanukah"]]],
  ["Tev", "טבת", "גדי", "asara", [[10, "צום עשרה בטבת", F]]], ["Shev", "שבט", "דלי", "tu-bishvat", [[15, "ט״ו בשבט", "/holidays/tu-bishvat"]]],
  ["Adar I", "אדר א׳", "דגים", "path", []], ["Adar", "אדר", "דגים", "purim", [[13, "תענית אסתר", F], [14, "פורים", "/holidays/purim"], [15, "שושן פורים", "/holidays/purim"]]],
  ["Nis", "ניסן", "טלה", "seder", [[15, "פסח", "/holidays/pesach"], [21, "שביעי של פסח", "/holidays/pesach"]]], ["Iyar", "אייר", "שור", "jerusalem-day", [[14, "פסח שני", "/study/Numbers.9.11"], [18, "ל״ג בעומר", "/holidays/lag-baomer"]]],
  ["Siv", "סיוון", "תאומים", "sinai", [[6, "שבועות", "/holidays/shavuot"]]], ["Tam", "תמוז", "סרטן", "broken-wall", [[17, "צום שבעה עשר בתמוז", F]]],
  ["Av", "אב", "אריה", "kotel", [[9, "תשעה באב", "/holidays/tisha-beav"], [15, "ט״ו באב", "/study/Mishnah_Taanit.4.8"]]], ["Elul", "אלול", "בתולה", "elul-shofar", []],
];
export default function YearPage() {
  const today = hdate(utc(todayIso())), start = roshHashana(today.y), months: YM[] = [], keys: string[] = [];
  for (let i = 0; i < 390; i++) {
    const d = plus(start, i), h = hdate(d); if (h.y !== today.y) break;
    if (h.d === 1) {
      const x = h.m === "Adar I" ? M[5] : M.find((r) => r[0] !== "Adar I" && h.m.startsWith(r[0]))!;
      keys.push(h.m); months.push({ he: h.m === "Adar II" ? "אדר ב׳" : x[1], mazal: x[2], scene: x[3], len: 0, from: gregDate(d), ev: x[4].map(([n, t, href]) => ({ d: n, dh: `${toHebrewNumeral(n)} בחודש`, t, href })) });
    }
    months[months.length - 1].len++;
  }
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <Breadcrumbs items={[{ href: "/calendar", label: "לוח שנה וזמנים" }, { label: "מעגל השנה" }]} />
      <h1 className="mt-6 font-serif text-5xl font-bold sm:text-7xl">מעגל השנה</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">כל חודש תופס במעגל את מספר ימיו, והנקודות הן חגים וצומות. החץ מראה איפה אנחנו היום. לוחצים על חודש.</p>
      <YearCircle months={months} now={{ m: keys.indexOf(today.m), d: today.d }} year={toHebrewNumeral(today.y % 1000)} />
      <p className="mt-10 max-w-2xl leading-relaxed text-muted">צום שחל בשבת נדחה או מוקדם. התאריך המדויק השנה מופיע בלוח. <Link href="/calendar" className="text-accent underline underline-offset-4">לוח השנה והזמנים</Link></p>
    </main>
  );
}
