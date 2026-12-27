/** פסוקים שמוצגים בלימוד בכתב סת״ם: שמע, עשרת הדיברות, שירת הים */
const STAM: Record<string, [number, number]> = { "Deuteronomy.6": [4, 9], "Deuteronomy.5": [6, 18], "Exodus.20": [2, 14], "Exodus.15": [1, 19] };
export const isStam = (urlRef: string, n: number): boolean => { const r = STAM[urlRef.split(".").slice(0, 2).join(".")]; return !!r && n >= r[0] && n <= r[1]; };
/** הורדת טעמים (ומתג), ואם רוצים גם ניקוד. המקף והסוף־פסוק נשארים */
export const noTeamim = (h: string) => h.replace(/[\u0591-\u05af\u05bd]/g, "");
export const lettersOnly = (h: string) => noTeamim(h).replace(/[\u05b0-\u05bc\u05bf\u05c1\u05c2\u05c4\u05c5\u05c7]/g, "").replace(/[\u05c0\u05c3]/g, "").replace(/\u05be/g, " ").replace(/<small>\s*<\/small>/g, "").replace(/\s+/g, " ").trim();
