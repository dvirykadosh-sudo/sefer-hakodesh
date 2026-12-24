/**
 * תקרת המתנה לנתון חיצוני: אם לא הגיע בזמן — נדחה, והדף ממשיך בלי הנתון.
 * הבקשה עצמה ממשיכה ברקע וממלאת את המטמון לפעם הבאה.
 */
export function within<T>(p: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  p.catch(() => undefined);
  return Promise.race([
    p,
    new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error("הנתון לא הגיע בזמן")), ms);
    }),
  ]).finally(() => clearTimeout(timer));
}
