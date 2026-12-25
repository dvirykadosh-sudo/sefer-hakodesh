/** גיבוי מוצפן בסיסמה: PBKDF2 ו-AES-GCM של הדפדפן. הסיסמה אינה נשמרת ואי אפשר לשחזר אותה */
const ROUNDS = 600_000;
const b64 = (u: Uint8Array) => { let s = ""; for (const x of u) s += String.fromCharCode(x); return btoa(s); };
const un = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const keyOf = async (pass: string, salt: Uint8Array<ArrayBuffer>) => crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt, iterations: ROUNDS }, await crypto.subtle.importKey("raw", new TextEncoder().encode(pass.normalize("NFC")), "PBKDF2", false, ["deriveKey"]), { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
export async function sealText(text: string, pass: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const c = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await keyOf(pass, salt), new TextEncoder().encode(text));
  return JSON.stringify({ app: "sefer-hakodesh-sealed", v: 1, salt: b64(salt), iv: b64(iv), c: b64(new Uint8Array(c)) });
}
/** null = סיסמה שגויה או קובץ פגום */
export async function openText(file: string, pass: string): Promise<string | null> {
  try {
    const j = JSON.parse(file);
    if (j?.app !== "sefer-hakodesh-sealed") return null;
    return new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: un(j.iv) }, await keyOf(pass, un(j.salt)), un(j.c)));
  } catch { return null; }
}
