// עוטף את המתאם של Vercel. הוא אורז את הפונקציות מיד בסוף next build, ולכן את רשימת ה-CSP צריך לכתוב רגע לפניו.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { FILE, writePages } from "./csp-pages.mjs";

const mod = await import(pathToFileURL(createRequire(import.meta.url).resolve(process.env.INNER_ADAPTER_PATH)).href);
const inner = mod.default?.default ?? mod.default ?? mod;

export default new Proxy(inner, {
  get(target, key) {
    if (key !== "onBuildComplete") {
      const v = Reflect.get(target, key);
      return typeof v === "function" ? v.bind(target) : v;
    }
    return async (ctx) => {
      const { prerenders, staticFiles, middleware } = ctx.outputs, list = new Map();
      for (const p of prerenders) if (p.fallback?.filePath?.endsWith(".html")) list.set(p.pathname, [p.pathname, p.fallback.filePath, !!p.fallback.initialRevalidate]);
      for (const s of staticFiles) if (s.filePath.endsWith(".html") && !list.has(s.pathname)) list.set(s.pathname, [s.pathname.replace(/\.html$/, ""), s.filePath, false]);
      writePages([...list.values()]);
      const key = middleware && Object.keys(middleware.assets).find((k) => k.replace(/\\/g, "/").endsWith(FILE));
      if (!key) throw new Error("[vercel] רשימת ה-CSP אינה בין הקבצים של שכבת ה-proxy");
      if (middleware.assetsHashes?.[key]) middleware.assetsHashes[key] = createHash("sha256").update(readFileSync(FILE)).digest("hex");
      writeFileSync(path.join(ctx.distDir, "csp-packed"), "1");
      return target.onBuildComplete(ctx);
    };
  },
});
