import type { Block } from "@/lib/sifrei";

/** «ציטוט» → <q>; שאר הטקסט כמות שהוא */
function Inline({ text }: { text: string }) {
  const parts = text.split(/(«[^»]*»)/g);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith("«") ? (
          <q key={i} className="sifrei-q">
            {p.slice(1, -1)}
          </q>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
}

export default function RichText({ blocks }: { blocks: Block[] }) {
  return (
    <div className="sifrei-prose">
      {blocks.map((b, i) => {
        if (b.t === "h2") return <h3 key={i} className={b.essay ? "sifrei-essay" : "sifrei-h2"}>{b.essay && <span className="sifrei-essay-tag">מאמר</span>}{b.x}</h3>;
        if (b.t === "h3") return <h4 key={i} className="sifrei-h3">{b.x}</h4>;
        if (b.t === "msg") return <aside key={i} className="sifrei-msg"><b>המסר: </b><Inline text={b.x} /></aside>;
        return <p key={i}><Inline text={b.x} /></p>;
      })}
    </div>
  );
}
