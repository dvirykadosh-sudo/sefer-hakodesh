// קורא דף של "סידור (מהדורת מרדכי שליח ציבור)" בוויקיטקסט ומחלק אותו לחלקים ולפסקאות. משמש את gen-machzor.mjs
const API = "https://he.wikisource.org/w/api.php?format=json&formatversion=2&action=parse&prop=text%7Crevid&redirects=1&page=";
const T = "סידור (מהדורת מרדכי שליח ציבור)/";

export const plain = (s) => s.replace(/<[^>]+>/g, "").replace(/[\u0591-\u05bd\u05bf-\u05c7]/g, "").replace(/\s+/g, " ").trim();
export const letters = (s) => s.replace(/<[^>]+>/g, "").replace(/[^\u05d0-\u05ea]/g, "");

/** HTML של חלק אחד לפסקאות: שורה ריקה מפרידה בין פסקאות, אות קטנה היא הוראה או כוונה */
export function paragraphs(html) {
  const out = [];
  const open = [];
  let cur = "", gap = false;
  const flush = () => {
    const done = (cur + [...open].reverse().map((t) => `</${t}>`).join("")).replace(/(?:<(b|small|i)>\s*<\/\1>)/g, "").replace(/(?:<(b|small|i)>\s*<\/\1>)/g, "").replace(/^(\s|<br>)+|(\s|<br>)+$/g, "").replace(/\s+/g, " ").replace(/\s*<br>\s*/g, "<br>");
    if (plain(done)) out.push(done);
    cur = open.map((t) => `<${t}>`).join("");
  };
  const src = html.replace(/&#160;|&nbsp;/g, " ").replace(/<br\s*\/?>\s*(?=(?:<\/span>|<\/b>|\s)*<br)/g, "<br>").replace(/\n/g, " ");
  const stack = [];
  const toks = src.match(/<[^>]+>|[^<]+/g) ?? [];
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    if (!t.startsWith("<")) { cur += t; continue; }
    const m = /^<(\/?)([a-z0-9]+)([^>]*)>$/i.exec(t);
    if (!m) continue;
    const [, end, tag, attr] = m;
    if (tag === "br") {
      // שורה ריקה: עוד <br> אחרי רווחים ותגיות סגירה בלבד
      let j = i + 1;
      while (j < toks.length && (/^\s*$/.test(toks[j]) || /^<\/?(?:span|b|i|big)\b/.test(toks[j]))) j++;
      if (/^<br/.test(toks[j] ?? "")) gap = true;
      else if (gap) { gap = false; flush(); } else cur += "<br>";
      continue;
    }
    if (tag === "p" || tag === "div" || tag === "li" || tag === "ul" || tag === "hr") { flush(); continue; }
    if (end) { const x = stack.pop(); if (x) { open.pop(); cur += `</${x}>`; } continue; }
    const as = tag === "b" ? "b" : tag === "i" ? "i" : tag === "big" ? null : tag === "span" && /83%/.test(attr) && !open.includes("small") ? "small" : null;
    if (["b", "i", "big", "span", "a", "u", "small", "sup", "sub"].includes(tag)) stack.push(as);
    if (as) { open.push(as); cur += `<${as}>`; }
  }
  flush();
  return out;
}

/** הדף כולו: [{ level, title, x }] לפי הכותרות */
export async function wikiPage(name) {
  let r;
  for (let i = 0; i < 5; i++) {
    r = await fetch(API + encodeURIComponent(T + name), { headers: { "User-Agent": "sefer-tools/1.0" } }).then((x) => x.json()).catch(() => null);
    if (r?.parse) break;
    await new Promise((x) => setTimeout(x, 3000));
  }
  if (!r?.parse) throw new Error(name);
  const html = r.parse.text.replace(/<!--[\s\S]*?-->/g, "").replace(/<style[\s\S]*?<\/style>/g, "");
  const cut = html.split(/<div class="mw-heading mw-heading\d">/).slice(1);
  const parts = cut.map((c) => {
    const h = /^<h(\d)[^>]*>([\s\S]*?)<\/h\1>/.exec(c);
    const end = c.indexOf('<span class="mw-editsection">');
    const body = c.slice(c.indexOf("</div>", end) + 6);
    return { level: Number(h[1]), title: plain(h[2]), x: paragraphs(body), raw: letters(body) };
  });
  return { title: r.parse.title, revid: r.parse.revid, parts };
}

/** מסכת משנה מנוקדת מוויקיטקסט: פסקה לכל משנה */
export async function mishnaPage(tractate, chapters) {
  const out = [];
  for (const ch of "אבגדהוזחטי".slice(0, chapters)) {
    const r = await fetch(API + encodeURIComponent(`משנה ${tractate} ${ch} ניקוד`), { headers: { "User-Agent": "sefer-tools/1.0" } }).then((x) => x.json());
    const cut = r.parse.text.split(/<div id="משנה(?:_|&#95;)[^"]*">/).slice(1);
    if (!cut.length) throw new Error(`${tractate} ${ch}`);
    cut.forEach((c, i) => out.push(`<small>פרק ${ch}, משנה ${"אבגדהוזחטיכל"[i]}</small> ${c.replace(/^[\s\S]*?<\/a>/, " ").replace(/<(?:table|div)[\s\S]*$/, " ").replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ").trim()}`));
  }
  return out;
}
