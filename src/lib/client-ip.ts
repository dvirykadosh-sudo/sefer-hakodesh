/**
 * כתובת הלקוח לצורך הגבלת קצב. הלקוח יכול לכתוב בעצמו את תחילת X-Forwarded-For, ולכן לא סומכים עליה:
 * ב-Render כל התעבורה עוברת דרך Cloudflare, שקובע את cf-connecting-ip; בשרת אחר לוקחים את הערך האחרון, שהוסיף הפרוקסי הקרוב.
 */
export function clientIp(h: Headers, onRender = !!process.env.RENDER): string {
  const cf = onRender ? h.get("cf-connecting-ip")?.trim() : "";
  return cf || h.get("x-forwarded-for")?.split(",").pop()?.trim() || h.get("x-real-ip") || "local";
}
