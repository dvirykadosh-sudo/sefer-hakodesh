// יוצר מפתח לאימות דו־שלבי ומדפיס אותו. דבר אינו נשמר ואינו נשלח.
import { randomBytes } from "node:crypto";
const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const key = [...randomBytes(32)].map((b) => ABC[b & 31]).join("");
console.log(`המפתח: ${key}

1. באפליקציית האימות בטלפון: הוספת חשבון, הזנה ידנית, "מבוסס זמן".
2. בהגדרות השרת: משתנה סביבה ADMIN_TOTP_SECRET עם אותו מפתח.
שמרו עותק במקום בטוח. מי שאיבד את הטלפון מוחק את משתנה הסביבה ויוצר מפתח חדש.`);
