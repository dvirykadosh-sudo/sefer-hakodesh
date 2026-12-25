import { createLocalStore } from "./local-store";

/** מה למדתי ומה נשאר פתוח: נכתב משעון הלימוד ומסוף כל פרק, ונשאר במכשיר */
export interface StudyEntry { id: string; at: number; min: number; got: string; ask: string; ans: string; ref?: string; he?: string }
export const studyLogStore = createLocalStore<StudyEntry[]>("sefer:study-log", [], (r) => (Array.isArray(r) ? r.filter((x): x is StudyEntry => !!x && typeof x.id === "string" && Number.isFinite(x.at) && Number.isFinite(x.min) && [x.got, x.ask, x.ans].every((s) => typeof s === "string") && (x.ref === undefined || typeof x.ref === "string") && (x.he === undefined || typeof x.he === "string")).slice(-500) : []));
export const addStudyEntry = (e: Omit<StudyEntry, "id" | "at" | "ans">) => studyLogStore.set((l) => [...l, { ...e, id: crypto.randomUUID(), at: Date.now(), ans: "" }]);
export const openQuestions = (l: StudyEntry[]) => l.filter((e) => e.ask && !e.ans);
