// תיקון ציור: הסרת מגדל שנראה כצריח מירושלים של ירמיהו. השמיים מועתקים מימינו, והבסיס נשאר כבית נמוך.
import sharp from "sharp";
const f = "art/scenes/almond", { data: d, info } = await sharp(f + ".jpg").resize(2000).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const w = info.width, src = Buffer.from(d);
for (let y = 300; y < 350; y++) for (let x = 1214; x < 1250; x++) {
  const a = Math.min(1, (x - 1213) / 5, (1250 - x) / 5, (y - 299) / 5);
  for (let c = 0; c < 3; c++) { const i = (y * w + x) * 3 + c; d[i] = Math.round(src[i] * (1 - a) + src[i + 34 * 3] * a); }
}
await sharp(d, { raw: { width: w, height: info.height, channels: 3 } }).jpeg({ quality: 95 }).toFile(f + "2.jpg");
