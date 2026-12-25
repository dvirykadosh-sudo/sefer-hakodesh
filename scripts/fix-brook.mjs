// דוד בחר ״חמישה חלוקי אבנים״ (שמואל א׳ יז, מ), ובציור צוירו שש. האבן השישית מוסרת. הרצה: node scripts/fix-brook.mjs, מ-brook.jpg אל brook5.jpg
import sharp from "sharp";
const L = 1270, T = 850, W = 200, H = 140, base = await sharp("art/scenes/brook.jpg").resize(2000).toBuffer();
const px = await sharp(base).extract({ left: L, top: T, width: W, height: H }).removeAlpha().raw().toBuffer();
const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><path transform="scale(.16667)" d="M320 440L375 375L460 322L545 318L640 330L700 385L770 432L880 500L915 590L870 695L700 725L510 690L380 595L318 525Z" fill="#fff"/></svg>`);
const m = await sharp(svg).extractChannel(3).raw().toBuffer(), inside = (i) => m[i] > 60;
let v = Float64Array.from(px);
// מילוי חלק מהשוליים פנימה
for (let n = 0; n < 3000; n++) for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (inside(i)) for (let c = 0; c < 3; c++) v[i * 3 + c] = (v[(i - 1) * 3 + c] + v[(i + 1) * 3 + c] + v[(i - W) * 3 + c] + v[(i + W) * 3 + c]) / 4; }
// מרקם המכחול של הסלע שלידו
const a = await sharp(base).extract({ left: 1150, top: 975, width: W, height: H }).removeAlpha().raw().toBuffer(), b = await sharp(await sharp(base).extract({ left: 1150, top: 975, width: W, height: H }).png().toBuffer()).blur(7).removeAlpha().raw().toBuffer();
for (let i = 0; i < W * H; i++) if (inside(i)) for (let c = 0; c < 3; c++) px[i * 3 + c] = Math.max(0, Math.min(255, v[i * 3 + c] + Math.max(-12, Math.min(12, (a[i * 3 + c] - b[i * 3 + c]) * 0.5))));
await sharp(base).composite([{ input: px, raw: { width: W, height: H, channels: 3 }, left: L, top: T }]).jpeg({ quality: 95 }).toFile("art/scenes/brook5.jpg");
