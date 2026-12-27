/** משוב לדף: הנתיב והשם לפרסום נכתבים בתוך הטקסט, כדי לא לשנות את מבנה המסד */
const NAME = "לפרסום בתודות: ";
export const feedbackText = (path: string, text: string, credit: string) => `דף: ${path.slice(0, 120)}\n${text.trim().slice(0, 700)}${credit.trim() ? `\n${NAME}${credit.replace(/\s+/g, " ").trim().slice(0, 40)}` : ""}`;
/** השם שהשולח ביקש לפרסם, רק מן השורה האחרונה */
export const creditName = (text: string): string | null => { const l = text.split("\n").at(-1)!; return l.startsWith(NAME) ? l.slice(NAME.length).trim().slice(0, 40) || null : null; };
