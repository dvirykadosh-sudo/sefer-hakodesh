# מדריך למפתחים — ספר הקודש

מסמך קצר למי שרוצה לשנות את הקוד. הכללים המלאים לעבודה עם הפרויקט נמצאים ב-`CLAUDE.md`. הוראות פריסה נמצאות ב-`DEPLOY.md`. מה נעשה עד עכשיו כתוב ב-`PROGRESS.md`.

## הרצה מקומית

```bash
npm install
npm run dev          # יוצר את prisma/dev.db ומאכלס את המחלוקות בפעם הראשונה
```

- Node 22 ומעלה.
- מאחורי פרוקסי ארגוני מוסיפים `NODE_USE_ENV_PROXY=1`.
- משתני הסביבה מפורטים ב-`.env.example`. אם חסר משתנה חשוב, תופיע אזהרה בלוג כשהשרת עולה (`src/instrumentation.ts`).

## בדיקות

| פקודה | מה היא בודקת |
|---|---|
| `npm run typecheck` | טיפוסי TypeScript |
| `npm test` | בדיקות יחידה (`scripts/selftest.ts`) ובדיקות תהליך |
| `npm run verify:seed` | שכל ציטוט במחלוקות המוכנות מופיע במקור, אות באות |
| `npm run verify:live` | מראי מקום מול Sefaria החי (דורש רשת) |
| `npm run check:links -- http://localhost:3000` | סריקת קישורים פנימיים שבורים מול שרת רץ |

ב-GitHub הבדיקות רצות אוטומטית (`.github/workflows/ci.yml`), בלי גישה ל-Sefaria.

## מבנה

- `src/app/` — דפים ו-API (App Router של Next 16).
  - `proxy.ts` מחליף את `middleware`. הוא אחראי למצב תחזוקה (`MAINTENANCE_MODE=1`) וליומן גישה (`ACCESS_LOG=1`).
- `src/lib/` — לוגיקה בלי React.
  - `sefaria.ts`, `disputes-server.ts`, `db.ts` — רק בשרת.
  - `*-store` / `createLocalStore` — רק בדפדפן.
  - חישובים טהורים, שאפשר לבדוק ב-selftest:
    - `ask.ts`, `lashon.ts`, `zmanim.ts`
    - `dispute-extras.ts`, `achievements.ts`
    - `refs.ts`, `catalog.ts`
- `src/components/` — רכיבי React, מחולקים לפי אזור:
  - `study`, `disputes`, `progress`, `search`, `tools`, `ui`…
- `src/data/` — נתונים סטטיים: מילון מונחים ויומן השינויים (`changelog.ts`).
- `prisma/` — סכמה ונתוני seed של המחלוקות.
- `fixtures/` — הקלטות Sefaria, כדי שהבדיקות ירוצו בלי רשת.

## מוסכמות

- **עברית ו-RTL:**
  - כל הממשק בעברית.
  - משתמשים במאפייני CSS לוגיים: `ms-`/`me-`/`start-`, ולא `left`/`right`.
- **אחסון אישי:**
  - כל המידע האישי נשמר ב-`localStorage`, דרך `createLocalStore(key, fallback)`.
  - מפתחות חדשים באובייקט נוספים אוטומטית עם ערך ברירת המחדל.
- **`useClientValue(getter, fallback)`:** ה-getter חייב להיות מוגדר ברמת המודול, לא כפונקציה inline.
- **שגיאות רשת:** תמיד מציגים הודעה ידידותית עם כפתור "נסו שוב".
- **נגישות:**
  - כל דף חדש עובר axe עם 0 הפרות, בשלוש ערכות הנושא (לילה/יום/קלף), במחשב ובטלפון.
  - מטרות מגע בגודל 24px לפחות.
- **מחלוקות:** אסור להוסיף מחלוקת בלי ציטוט מאומת מול המקור (`verify:seed`).

## Docker

```bash
docker build -t sefer-hakodesh .
docker run -p 3000:3000 -e ADMIN_PASSWORD=... -v sefer-db:/app/prisma/db sefer-hakodesh
```

- המסד נוצר ומאוכלס בהפעלה הראשונה.
- יש HEALTHCHECK מול `/api/health`.

## API ציבורי (קריאה בלבד)

כל הנקודות מחזירות JSON בעברית, בלי מפתח. הגבלת קצב כללית: 240 בקשות לדקה לכתובת (`API_RATE_LIMIT`), ועוד מגבלות משלהן בחלק מהנקודות. חריגה מחזירה 429 עם `Retry-After`.

| נקודה | מה מחזירה |
|---|---|
| `GET /api/ask?q=...` | תשובת "שאל" מובנית (סעיפים, מקורות, מחלוקות). עד 200 תווים, 30 לדקה. נשמרת במטמון שרת 10 דקות — כותרת `X-Cache: HIT/MISS`. |
| `GET /api/text/Genesis.1` | טקסט ופירושים זמינים למראה מקום. |
| `GET /api/resolve?q=בראשית א` | ממיר מראה מקום חופשי ל-`urlRef`. |
| `GET /api/search?q=...` | חיפוש בספרייה. |
| `GET /api/disputes` | רשימת המחלוקות. |
| `GET /api/daily` | הלימוד היומי (דף יומי, פרשה ועוד). |
| `GET /api/word?w=...` | ערך מילוני. |
| `GET /api/health` | בדיקת חיות (לא מוגבלת). |

### הטמעה

- `/embed/disputes/<id>` — כרטיס מחלוקת עצמאי ל-iframe (`?theme=dark` לגרסה כהה). רק נתיבי `/embed/` מותרים להטמעה (`frame-ancestors *`); בכל השאר `X-Frame-Options: SAMEORIGIN`.
- `web+sefer:` — האתר נרשם כמטפל בפרוטוקול (כשמותקן). `/open?u=Genesis.1` או `/open?u=בראשית א` מפנה למסך הלימוד; טקסט שאינו מראה מקום עובר ל"שאל".
