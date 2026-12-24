# תמונת ייצור לאתר "ספר הקודש" (Node 22, SQLite מקומי בתוך /app/prisma).
# בנייה:  docker build -t sefer-hakodesh .
# הרצה:   docker run -p 3000:3000 -e ADMIN_PASSWORD=... -v sefer-db:/app/prisma/db sefer-hakodesh
# ל-PostgreSQL: שנו provider בסכמה והעבירו DATABASE_URL (ראו DEPLOY.md).

FROM node:22-slim AS deps
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json prisma.config.ts ./
COPY prisma ./prisma
RUN npm ci

FROM deps AS build
WORKDIR /app
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1 DATABASE_URL="file:./db/sefer.db"
RUN mkdir -p prisma/db && npm run build

FROM node:22-slim AS run
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 DATABASE_URL="file:./db/sefer.db"
COPY --from=build /app ./
RUN mkdir -p prisma/db && chown -R node:node /app/prisma
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=40s CMD node -e "fetch('http://localhost:3000/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
# בהפעלה הראשונה: יצירת המסד ואכלוס המחלוקות (רק אם הוא עוד לא קיים)
CMD ["sh", "-c", "[ -f prisma/db/sefer.db ] || (npx prisma db push && npx prisma db seed); npx next start -p ${PORT}"]
