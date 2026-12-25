/**
 * כתובת הלקוח לצורך הגבלת קצב. הלקוח יכול לכתוב בעצמו את תחילת X-Forwarded-For, ולכן לא סומכים עליה:
 * ב-Render כל התעבורה עוברת דרך Cloudflare, שקובע את cf-connecting-ip; בשרת אחר לוקחים את הערך האחרון, שהוסיף הפרוקסי הקרוב.
 */
export function clientIp(h: Headers, onRender = !!process.env.RENDER): string {
  const cf = onRender ? h.get("cf-connecting-ip")?.trim() : "";
  return network(cf || h.get("x-forwarded-for")?.split(",").pop()?.trim() || h.get("x-real-ip") || "local");
}

/**
 * ב-IPv6 כל מנוי מקבל רשת שלמה (/64) ויכול להחליף בה כתובת בכל בקשה, ולכן סופרים לפי הרשת.
 * IPv4, גם כשהוא כתוב בתוך IPv6 (::ffff:1.2.3.4), נשאר כתובת אחת.
 */
export function network(ip: string): string {
  const v4 = /^(?:::ffff:)?(\d+\.\d+\.\d+\.\d+)$/i.exec(ip);
  if (v4) return v4[1];
  if (!ip.includes(":")) return ip.slice(0, 64);
  const [head, tail] = ip.toLowerCase().split("%")[0].split("::");
  const a = head ? head.split(":") : [];
  const b = tail ? tail.split(":") : [];
  const full = tail === undefined ? a : [...a, ...Array<string>(Math.max(0, 8 - a.length - b.length)).fill("0"), ...b];
  return full.slice(0, 4).map((x) => (parseInt(x, 16) || 0).toString(16)).join(":") + "::/64";
}
