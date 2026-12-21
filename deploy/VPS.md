# ספר הקודש על שרת קבוע (בלי Render)

האתר רץ 24/7, בלי שינה ובלי "טעינה" בכניסה, והמסד נשמר בין עדכונים. אותו מבנה כמו של שבט מעוז (Docker + Caddy).
עלות שרת קטן (2 ליבות, 2GB, Ubuntu 24.04): כ-4–6 דולר בחודש, ועוד דומיין (או תת-דומיין של דומיין שכבר יש לכם).
הערה: בספרייה יש כ-420MB תוכן ו-55MB קובצי PDF, לכן צריך דיסק של 20GB לפחות.

1. קונים שרת (Hetzner / DigitalOcean / Contabo) ומקבלים IP.
2. ברשומות הדומיין מוסיפים A שמצביעה על ה-IP (למשל sefer.שם-הדומיין).
3. `ssh root@IP`
4. התקנה:
```
curl -fsSL https://get.docker.com | sh
git clone https://github.com/dvirykadosh-sudo/sefer-hakodesh.git
cd sefer-hakodesh
cp .env.example .env
nano .env
docker compose up -d --build
```
5. עדכון: `git pull && docker compose up -d --build`.
6. גיבוי המסד: `docker compose cp app:/app/prisma/db ./db-backup`.
