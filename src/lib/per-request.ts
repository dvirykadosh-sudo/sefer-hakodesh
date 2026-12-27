import { connection } from "next/server";

/**
 * לדפים שמתחדשים כל כמה דקות. ב-Vercel אין לשכבת ה-CSP גישה ל-HTML שהתחדש, ולכן שם הדף נבנה בכל בקשה ומקבל nonce.
 * בשרת רגיל לא קורה כלום, והדף ממשיך להתחדש כרגיל.
 */
export const perRequest = async () => { if (process.env.VERCEL) await connection(); };
