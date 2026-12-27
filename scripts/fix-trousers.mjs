// מוחק את תפרי הכיסים מציור מכנסי הכוהן ומשאיר תפר צד אחד. הרצה: node scripts/fix-trousers.mjs, ואחריו gen-items.mjs
import sharp from "sharp";
const { data: d, info: { width: W, channels: C } } = await sharp("art/foods/biscuit-trousers.jpg").resize(2000).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const src = Buffer.from(d), Y = [297, 327, 370, 413, 463, 482];
const at = (l, y) => { let i = 0; while (i < 4 && y > Y[i + 1]) i++; const t = (y - Y[i]) / (Y[i + 1] - Y[i]); return l[i] + (l[i + 1] - l[i]) * t; };
const mean = (x, y, c) => { let s = 0, n = 0; for (let j = -5; j <= 5; j++) for (let i = -2; i <= 2; i++) { s += src[((y + j) * W + Math.round(x) + i) * C + c]; n++; } return s / n; };
const seams = [];
for (const [a, b, seam, side] of [
  [[286, 272, 257, 247, 242, 240], [299, 289, 282, 274, 265, 259], [287, 273, 258, 248, 243, 241], -4],
  [[755, 763, 774, 784, 795, 797], [774, 791, 803, 812, 819, 819], [772, 787, 800, 810, 817, 818], 4],
]) {
  for (let y = 297; y <= 482; y++) {
    const l = Math.round(at(a, y)), r = Math.round(at(b, y));
    for (let x = l; x <= r; x++) for (let c = 0; c < 3; c++) {
      const t = (x - l) / (r - l), fill = mean(l - 4, y, c) * (1 - t) + mean(r + 4, y, c) * t, soft = Math.min(1, (x - l + 1) / 3, (r - x + 1) / 3, (y - 296) / 3, (483 - y) / 3);
      const grain = side < 0 ? src[(y * W + x + 40) * C + c] - mean(x + 40, y, c) : src[(y * W + x - 40) * C + c] - mean(x - 40, y, c);
      d[(y * W + x) * C + c] = Math.max(0, Math.min(255, Math.round((fill + Math.max(-6, Math.min(6, grain * 0.5))) * soft + src[(y * W + x) * C + c] * (1 - soft))));
    }
  }
  seams.push(`<polyline points="${seam.map((x, i) => `${x},${Y[i]}`).join(" ")}" fill="none" stroke="#8f7d68" stroke-width="1.3" stroke-opacity=".75" stroke-linejoin="round"/>`);
}
const H = d.length / W / C;
await sharp(d, { raw: { width: W, height: H, channels: C } }).composite([{ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${seams.join("")}</svg>`) }]).jpeg({ quality: 95 }).toFile("art/foods/trousers-fixed.jpg");
