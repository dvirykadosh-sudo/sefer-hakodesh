import { GLOSSARY } from "@/data/glossary";

const SET = new Map(GLOSSARY.filter((g) => g.kind === "term" && g.term.replace(/[^א-ת]/g, "").length > 3).map((g) => [g.term, g.meaning]));
const RE = new RegExp(`(?<![א-ת״׳])(ה?)(${[...SET.keys()].sort((a, b) => b.length - a.length).map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?![א-ת״׳])`, "g");
/** טקסט שבו מונחי הלימוד מקבלים הסבר קצר בנגיעה. כל מונח פעם אחת */
export default function Terms({ children, used = new Set<string>() }: { children: string; used?: Set<string> }) {
  const out: React.ReactNode[] = []; let at = 0;
  for (const m of children.matchAll(RE)) { if (used.has(m[2])) continue; used.add(m[2]); out.push(children.slice(at, m.index), <button key={m.index} type="button" className="term" data-term={SET.get(m[2])}>{m[0]}</button>); at = m.index! + m[0].length; }
  return <>{out}{children.slice(at)}</>;
}
