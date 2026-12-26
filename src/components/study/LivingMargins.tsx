"use client";

import { useState } from "react";
import InfoDialog from "@/components/ui/InfoDialog";
import Avatar from "@/components/fun/Avatar";
import { settingsStore } from "@/lib/reader";
import type { CommentatorGroup, CommentEntry, StudyText } from "@/lib/sefaria";
import { Grip, toNotebook } from "./NotebookDrop";
import { sidesOf } from "@/lib/daf-sides";

export const loadedNames = (text: StudyText) => text.commentators.filter((c) => Object.values(text.commentary).some((gs) => gs.some((g) => g.en === c.en && g.comments.length)));

export function Comment({ c, n, he, clamp }: { c: CommentEntry; n: number; he: string; clamp?: boolean }) {
  return (
    <p data-cm={n} data-dib={c.dibur ?? undefined} className={`lm-c ${clamp ? "line-clamp-4" : ""}`}>
      <Grip t={`${he}${c.dibur ? `, ${c.dibur}` : ""}: ${c.plain}`} />{c.dibur && <b className="comment-dibur">{c.dibur}. </b>}<span className="sefaria-html" dangerouslySetInnerHTML={{ __html: c.bodyHtml }} />
    </p>
  );
}

/** בורר למפרש שבשוליים */
export function MarginPick({ text }: { text: StudyText }) {
  const s = settingsStore.use(), names = loadedNames(text), [a, b] = sidesOf(names.map((x) => x.en), s.dafPick);
  if (names.length < 2) return null;
  return (
    <div className="lm-pick no-print" data-margin-pick>
      {([["inner", a, "מימין"], ["outer", b, "משמאל"]] as const).map(([k, v, l]) => <label key={k}>{l} <select value={v ?? ""} onChange={(e) => settingsStore.set((x) => ({ ...x, dafPick: { ...x.dafPick, [k]: e.target.value } }))}>{names.map((x) => <option key={x.en} value={x.en}>{x.he}</option>)}</select></label>)}
    </div>
  );
}

/** הפירושים של מפרש אחד על קטע אחד, בשול של אותו קטע */
export function MarginCell({ text, n, en, open }: { text: StudyText; n: number; en: string | null; open: boolean }) {
  const g = en ? text.commentary[n]?.find((x) => x.en === en) : undefined;
  if (!g?.comments.length) return <div className="lm-cell" />;
  return <div className="lm-cell" data-open={open ? "" : undefined}><small>{g.he}</small>{(open ? g.comments : g.comments.slice(0, 2)).map((c) => <Comment key={c.id} c={c} n={n} he={g.he} clamp={!open} />)}{!open && g.comments.length > 2 && <small>ועוד {g.comments.length - 2}</small>}</div>;
}

/** פירוש שנפתח מתחת לפסוק, בלי לעזוב אותו */
export function InterLine({ groups, n, heRef, urlRef }: { groups: CommentatorGroup[]; n: number; heRef: string; urlRef: string }) {
  const [en, setEn] = useState(groups[0]?.en), g = groups.find((x) => x.en === en) ?? groups[0];
  if (!g) return <span className="mt-2 block text-sm text-muted">אין כאן פירוש שכבר נטען. פותחים את ״מפרשים״ כדי לטעון עוד.</span>;
  return (
    <div className="il" data-interline>
      <div className="il-tabs" role="group" aria-label="בחירת מפרש">{groups.map((x) => <button key={x.en} type="button" aria-pressed={x.en === g.en} onClick={() => setEn(x.en)}><Avatar name={x.he} colorKey={x.en} size="sm" />{x.he}</button>)}</div>
      <div className="il-body">{g.comments.map((c) => <div key={c.id}><Comment c={c} n={n} he={g.he} /><button type="button" className="il-nb" onClick={() => toNotebook(urlRef, `${heRef}, ${g.he}${c.dibur ? `, ${c.dibur}` : ""}: ${c.plain}`)}>למחברת</button></div>)}</div>
    </div>
  );
}

/** שני מפרשים זה מול זה, והפסוק באמצע */
export function FaceToFace({ groups, html, heRef, n, onClose }: { groups: CommentatorGroup[]; html: string; heRef: string; n: number; onClose: () => void }) {
  const [p, setP] = useState([groups[0].en, groups[1].en]);
  const col = (i: 0 | 1) => { const g = groups.find((x) => x.en === p[i])!; return (
    <section aria-label={g.he}>
      <div className="ff-h"><Avatar name={g.he} colorKey={g.en} /><select aria-label={i ? "המפרש השני" : "המפרש הראשון"} value={g.en} onChange={(e) => setP((x) => x.map((y, j) => (j === i ? e.target.value : y)))}>{groups.map((x) => <option key={x.en} value={x.en} disabled={x.en === p[1 - i]}>{x.he}</option>)}</select></div>
      {g.comments.map((c) => <Comment key={c.id} c={c} n={n} he={g.he} />)}
    </section>
  ); };
  return <InfoDialog title={`זה מול זה: ${heRef}`} onClose={onClose} wide><div className="ff" data-face>{col(0)}<blockquote className="text-source sefaria-html" dangerouslySetInnerHTML={{ __html: html }} />{col(1)}</div></InfoDialog>;
}
