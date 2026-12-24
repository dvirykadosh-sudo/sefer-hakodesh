import { cachedAnswer } from "./ask-cache";
import type { AskAnswer, AskDeps, AskSection } from "./ask";

export interface AskFeed {
  /** החלק ה-i של התשובה, ברגע שהוא מוכן. null = אין עוד */
  at: (i: number) => Promise<AskSection | null>;
  done: Promise<{ ans: AskAnswer; secs: number } | null>;
}

/** מתחיל לענות ומחזיר את החלקים לפי סדר ההגעה, בלי לחכות לאיטי ביותר */
export function startAnswer(q: string, deps: AskDeps): AskFeed {
  const got: AskSection[] = [];
  let over = false;
  let wake: (() => void)[] = [];
  const ring = () => {
    const w = wake;
    wake = [];
    for (const f of w) f();
  };
  const t0 = Date.now();
  const done = cachedAnswer(q, { ...deps, onSection: (s) => (got.push(s), ring()) }).then(
    ({ ans, cached }) => {
      if (cached) got.push(...ans.sections);
      over = true;
      ring();
      return { ans, secs: (Date.now() - t0) / 1000 };
    },
    () => {
      over = true;
      ring();
      return null;
    },
  );
  return {
    done,
    at: async (i) => {
      while (got.length <= i && !over) await new Promise<void>((r) => wake.push(r));
      return got[i] ?? null;
    },
  };
}
