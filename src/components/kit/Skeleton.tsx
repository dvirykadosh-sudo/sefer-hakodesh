/** שלד בצורת הדף שעומד להגיע */
export default function Skeleton({ kind, text }: { kind: "page" | "list" | "answer" | "books"; text: string }) {
  const L = (w: number[], c = "") => w.map((x, i) => <i key={i} className={c} style={{ width: `${x}%` }} />);
  return <div className="mx-auto max-w-5xl px-4 py-8" role="status" aria-label={text} data-skeleton={kind}><div className="sk" aria-hidden><i className="sk-h" />{kind === "books" ? <div className="sk-b">{L(Array(10).fill(100), "sk-c")}</div> : kind === "list" ? <><i className="sk-f" />{[0, 1, 2, 3, 4].map((k) => <div key={k} className="sk-r"><i className="sk-c" /><div>{L([40, 92, 70])}</div></div>)}</> : kind === "answer" ? <><i className="sk-f" /><div className="sk-a">{L([55, 96, 90, 62])}</div>{L([94, 97, 88, 95, 40])}</> : <>{L([62], "sk-s")}{L([96, 92, 97, 88, 60, 95, 91, 45])}</>}</div><p className="mt-6 text-muted">{text}</p></div>;
}
