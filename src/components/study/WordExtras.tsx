import Icon from "@/components/ui/Icon";
import { synonymsOf } from "@/data/thesaurus";
import { grammarOf } from "@/lib/grammar";
import type { WordEntry } from "@/lib/sefaria";

/** שורת דקדוק ומילים קרובות. משותף למילון הצף ולדף המילון */
export default function WordExtras({ word, entries, onWord }: { word: string; entries: WordEntry[]; onWord?: (w: string) => void }) {
  const g = grammarOf(word, entries);
  const syn = synonymsOf(word).slice(0, 8);
  const root = g ? synonymsOf(g.lemma).slice(0, 8) : [];
  const near = syn.length ? syn : root;
  if (!g && !near.length) return null;
  return (
    <div className="mb-2 space-y-1 text-sm" data-word-extras>
      {g && (
        <p data-grammar>
          <Icon name="letters" /> {[g.pos, g.root && `שורש ${g.root}`, g.lemma && `צורת היסוד ${g.lemma}`].filter(Boolean).join(", ")}
          {g.prefixes.length > 0 && `. לפניה: ${g.prefixes.join(", ")}`}
          {g.stems.length > 0 && <span className="block text-xs text-muted">בניינים שבהם הפועל מופיע: {g.stems.join(", ")}</span>}
        </p>
      )}
      {near.length > 0 && (
        <p data-synonyms>
          <span className="text-muted">מילים קרובות: </span>
          {near.map((w, i) => (
            <span key={w}>{i > 0 && ", "}{onWord ? <button type="button" onClick={() => onWord(w)} className="font-serif text-accent hover:underline">{w}</button> : <span className="font-serif">{w}</span>}</span>
          ))}
        </p>
      )}
    </div>
  );
}
