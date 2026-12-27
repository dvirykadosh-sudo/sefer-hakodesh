# העלאת "ספר הקודש" לאוויר

המדריך מניח Vercel (חינם לאתר כזה) ומסד PostgreSQL מנוהל (Neon / Supabase / Vercel Postgres — לכולם שכבה חינמית).
אפשר גם כל שרת Node 20+ רגיל — ראו בסוף.

## למה לא SQLite באוויר?
ב-Vercel כל בקשה רצה במופע זמני, והדיסק לא נשמר בין מופעים. לכן הצעות מהקהילה, חדרי חברותא ומטמון Sefaria
חייבים מסד חיצוני. הסכמה (`prisma/schema.prisma`) כתובה בלי תכונות ייחודיות ל-SQLite, כך שהמעבר הוא שינוי קטן בשני קבצים.

## צעד 1 — מסד נתונים
1. פותחים פרויקט ב-Neon (או Supabase) ומעתיקים את כתובת החיבור, בצורה:
   `postgresql://USER:PASSWORD@HOST/DB?sslmode=require`
2. ב-`prisma/schema.prisma` משנים:
   ```prisma
   datasource db {
     provider = "postgresql"   // היה: "sqlite"
   }
   ```
   הכתובת נקראת מ-`DATABASE_URL` דרך `prisma.config.ts`. ב-Prisma 7 צריך גם מתאם: `npm install @prisma/adapter-pg`,
   וב-`src/lib/db-client.ts` להחליף את `PrismaLibSql` ב-`PrismaPg({ connectionString: process.env.DATABASE_URL })`.
   (המעבר ל-PostgreSQL לא נוסה עדיין.)
3. מהמחשב, עם הכתובת החדשה, יוצרים את הטבלאות וטוענים את 28 המחלוקות המוכנות:
   ```
   DATABASE_URL="postgresql://..." npx prisma db push
   DATABASE_URL="postgresql://..." npx prisma db seed
   ```
   (`db seed` בטוח להרצה חוזרת — הוא מעדכן מחלוקות קיימות ולא מוחק כלום.)

## צעד 2 — Vercel
1. מעלים את הפרויקט ל-GitHub ומייבאים אותו ב-Vercel (New Project). Vercel מזהה Next.js לבד.
2. **Environment Variables** (Settings → Environment Variables):

   | משתנה | ערך | חובה? |
   |---|---|---|
   | `DATABASE_URL` | כתובת ה-PostgreSQL מצעד 1 | כן |
   | `ADMIN_PASSWORD` | סיסמה ארוכה לעורך (`/admin`) | כן, אחרת העריכה חסומה |
   | `ADMIN_TOTP_SECRET` | מפתח לאימות דו־שלבי. `npm run totp` יוצר מפתח ומדפיס אותו במסך שלכם בלבד | מומלץ |
   | `AUDIT_KEY` | מחרוזת ארוכה ואקראית לחתימת יומן הפעולות | לא |
   | `NEXT_PUBLIC_SITE_URL` | `https://your-domain.org` | מומלץ (מפת אתר ושיתוף); בלעדיו נעשה שימוש בכתובת של Vercel |

   **אין** צורך ב-`NODE_USE_ENV_PROXY` ב-Vercel — הוא נחוץ רק מאחורי פרוקסי.
3. Deploy. פקודת הבנייה היא ברירת המחדל (`npm run build`, שמריץ קודם `prisma generate`).

## צעד 3 — בדיקה אחרי העלאה
- דף הבית נטען והדף היומי מופיע.
- `/study/Berakhot.2a` — טקסט, פירושים ומפת מחלוקות.
- `/admin` — כניסה עם `ADMIN_PASSWORD`; סיסמה שגויה נדחית.
- `/disputes/new` — שולחים הצעת בדיקה, מאשרים או דוחים אותה ב-`/admin`.
- `/manifest.webmanifest`, `/sitemap.xml`, `/robots.txt` מחזירים 200.
- בטלפון: "הוספה למסך הבית" מתקינה את האתר כאפליקציה; "⬇️ בלי רשת" בדף לימוד ואז מצב טיסה — הדף נפתח.

## מגבלות ידועות בפריסה עם כמה מופעים (serverless)
- **הגבלת קצב** של טפסים ו-API נשמרת בזיכרון של כל מופע — מספיקה נגד הצפה פשוטה, לא נגד מתקפה מבוזרת.
  לאתר גדול: להחליף את `rateLimited` ב-`src/lib/api-utils.ts` ב-Upstash Redis או דומה.
- **"מי מחובר" בחדר חברותא** נשמר בזיכרון המופע, ולכן במקרים נדירים חבר יופיע/ייעלם לרגע. המיקום המשותף וההודעות
  נשמרים במסד ואינם מושפעים.
- **מטמון Sefaria** נשמר במסד (טבלת `SefariaCache`) ומשותף לכל המופעים. אפשר לרוקן אותו בבטחה בכל עת.
- חדרי חברותא שלא היה בהם שימוש 14 יום נמחקים אוטומטית.

## שרת Node רגיל (VPS / Docker) במקום Vercel
```
npm ci
npm run build
DATABASE_URL=... ADMIN_PASSWORD=... NEXT_PUBLIC_SITE_URL=https://... npm start   # פורט 3000, או PORT=8080
```
עם שרת יחיד אפשר להישאר עם SQLite (הקובץ `prisma/dev.db` — לגבות אותו). מאחורי Nginx/Caddy יש להעביר את
`X-Forwarded-For` כדי שהגבלת הקצב תזהה משתמשים נכון.

## Sefaria
הטקסטים נטענים מ-API הציבורי של Sefaria (חינם, ללא מפתח). האתר מגביל את עצמו ל-4 בקשות במקביל, מכבד `Retry-After`,
ושומר תשובות במטמון — כך שגם בעומס הוא נשאר "אורח מנומס". הטקסטים כפופים לרישיונות שמופיעים ב-Sefaria לכל ספר.

## חזרה לגרסה קודמת (Render)
כשמשהו משתבש אחרי העלאה, הדרך המהירה אינה תיקון בקוד אלא חזרה לבנייה הקודמת:
1. נכנסים ל-Render, בוחרים את השירות, ופותחים את הלשונית Events (או Deploys).
2. ליד ההעלאה האחרונה שעבדה לוחצים Rollback ומאשרים. הבנייה שמורה, ולכן אין צורך לבנות שוב.
3. Render מכבה אז את ההעלאה האוטומטית. אחרי שהתיקון מוכן מדליקים אותה שוב ב-Settings.
4. בודקים את `/api/health` ואת דף הבית.
בלי גישה ל-Render: `git revert <commit>` ואז `git push`, ומחכים לבנייה רגילה (כ-5 דקות).
הנתונים של הלומדים שמורים בדפדפן שלהם ואינם נפגעים. שינוי סכמה הוא תוספתי בלבד, ולכן גרסה ישנה עובדת גם עם מסד חדש.
