// פרשת וארא: על קירות ארמון מצרים צוירו תבליטי אלילים וכתב. הם מטושטשים עד שנשאר קיר אבן. הרצה: node scripts/fix-vaera.mjs
import sharp from "sharp";
const F = "art/scenes/p-vaera.jpg", W = 1344, H = 756, b = await sharp(F).resize(W).toBuffer();
// הנקודות נמדדו בהגדלה פי 2, מהשורה 60
const P = ["432 108L708 180L712 300L657 300L633 255L612 290L597 590L410 575Z M630 216h36v36h-36Z", "664 305L713 305L733 590L670 590Z", "735 330L945 385L942 408L735 368Z", "738 378L935 408L930 442L738 422Z", "985 262L1172 305L1178 400L1147 400L1133 372L1114 405L1108 598L978 598Z M1016 310h28v32h-28Z", "1157 410L1180 410L1207 680L1162 680Z", "616 300L652 300L654 640L602 640Z", "1118 405L1146 405L1150 680L1110 680Z", "738 420L770 425L768 640L738 640Z", "896 450L940 460L940 680L900 680Z", "330 130L418 108L400 560L320 560Z"];
const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><filter id="f"><feGaussianBlur stdDeviation="1.6"/></filter></defs><g transform="translate(0 60) scale(.5)" fill="#fff" fill-rule="evenodd" filter="url(#f)">${P.map((d) => `<path d="M${d}"/>`).join("")}</g></svg>`);
const flat = await sharp(await sharp(b).median(13).toBuffer()).blur(5).toBuffer();
// מרקם אבן עדין, כדי שהקיר לא ייראה מרוח
const grain = await sharp({ create: { width: W, height: H, channels: 3, background: "#808080", noise: { type: "gaussian", mean: 128, sigma: 26 } } }).blur(1.1).png().toBuffer();
const wall = await sharp(await sharp(flat).composite([{ input: grain, blend: "soft-light" }]).png().toBuffer()).ensureAlpha().composite([{ input: svg, blend: "dest-in" }]).png().toBuffer();
await sharp(b).composite([{ input: wall }]).jpeg({ quality: 95 }).toFile("art/scenes/p-vaera2.jpg");
