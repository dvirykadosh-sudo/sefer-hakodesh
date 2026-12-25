// פרשת אחרי מות: במקור צוירה מחתה עם שרשראות, כמו בכנסייה. נשארים רק הפרוכת, העשן והאור. הרצה: node scripts/fix-acharei.mjs
import sharp from "sharp";
const b = await sharp("art/scenes/p-acharei-src.jpg").resize(2000).toBuffer();
await sharp(b).extract({ left: 332, top: 0, width: 1336, height: 751 }).jpeg({ quality: 95 }).toFile("art/scenes/p-acharei-mot.jpg");
