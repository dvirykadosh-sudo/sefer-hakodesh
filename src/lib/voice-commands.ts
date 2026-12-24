// פקודות קוליות במסך הלימוד: מה נאמר → מה לעשות. הזיהוי עצמו של הדפדפן.
import { parseHebrewRef } from "./refs";

export type VoiceCommand =
  | { do: "next" | "prev" | "nextChapter" | "prevChapter" | "read" | "stop" | "bookmark" | "comments" | "bigger" | "smaller" | "close" }
  | { do: "goto"; urlRef: string }
  | { do: "segment"; n: number }
  | { do: "ask"; q: string };

const RULES: [RegExp, VoiceCommand["do"]][] = [
  [/^(ה?פרק|ה?דף) הבא$/, "nextChapter"], [/^(ה?פרק|ה?דף) הקודם$/, "prevChapter"],
  [/^(ה?קטע |ה?פסוק |ה?משנה )?הבאה?$|^קדימה$/, "next"], [/^(ה?קטע |ה?פסוק |ה?משנה )?הקודמת?$|^אחורה$/, "prev"],
  [/^(הקרא|תקריא|הקראה|להקריא|קרא)$/, "read"], [/^(עצור|תעצור|די|שקט)$/, "stop"],
  [/^(סימנייה|סימניה|סמן|תסמן)$/, "bookmark"], [/^(מפרשים|פירושים|תפתח מפרשים)$/, "comments"],
  [/^(הגדל|תגדיל|יותר גדול)$/, "bigger"], [/^(הקטן|תקטין|יותר קטן)$/, "smaller"], [/^(סיום פקודות|סגור|תסגור)$/, "close"],
];

export function parseVoice(said: string): VoiceCommand | null {
  const s = said.replace(/[.,!?]/g, "").replace(/\s+/g, " ").trim();
  for (const [re, d] of RULES) if (re.test(s)) return { do: d } as VoiceCommand;
  const seg = s.match(/^(?:קטע|פסוק) (?:מספר )?(\d{1,3})$/);
  if (seg) return { do: "segment", n: Number(seg[1]) };
  const open = s.match(/^(?:פתח|תפתח|עבור ל|לך ל|תעבור ל)\s*(?:את )?(.+)$/);
  const ref = parseHebrewRef(open ? open[1] : s);
  if (ref) return { do: "goto", urlRef: ref.urlRef };
  const ask = s.match(/^(?:שאל|תשאל|חפש|תחפש)\s+(.+)$/);
  return ask ? { do: "ask", q: ask[1] } : null;
}
