import type { HalachaDay } from "@/lib/halacha-year";
import { hebNum } from "@/lib/sifrei";
import { gregDate, parseIso } from "@/lib/halacha-days";

const week = new Intl.DateTimeFormat("he-IL", { weekday: "long" });
/** יום אחד מתוך "הלכה יומית לשנת תשפ״ז" */
export default function BookDay({ x, month, h = 2, full = true }: { x: HalachaDay; month: string; h?: 2 | 3; full?: boolean }) {
  const H = h === 2 ? "h2" : "h3", S = h === 2 ? "h3" : "h4", d = parseIso(x.date)!;
  return (
    <article id={`d${x.d}`} className="hy-day" data-hy-day={x.d}>
      <p className="hy-date">{week.format(d)}, {hebNum(x.d)} ב{month} <span>· {gregDate(d)}</span></p>
      <H className="hy-title">{x.title}</H>
      {x.items.map(([head, quote, source, text]) => (
        <section key={head} className="hy-item">
          <S>{head}</S>
          <blockquote>״{quote}״ <cite>{source}</cite></blockquote>
          <p>{text}</p>
        </section>
      ))}
      {full && <div className="hy-avot"><b>האמרה היומית</b><p>{x.avot[0]} <cite>{x.avot[1]}</cite></p><p className="hy-avb">{x.avb}</p></div>}
      {full && x.hil.length > 0 && <p className="hy-hil"><b>הילולת הצדיקים:</b> {x.hil.join(" · ")}</p>}
    </article>
  );
}
