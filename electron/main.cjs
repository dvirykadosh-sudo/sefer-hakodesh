// תהליך ראשי של Electron — עוטף את שרת ה-Next (פלט standalone) בחלון מחשב.
const { app, BrowserWindow, Menu, net: webNet, session, shell, dialog, ipcMain, nativeImage } = require("electron");
const path = require("node:path");
const fs = require("node:fs");
const net = require("node:net");
const { spawn } = require("node:child_process");

const HOST = "127.0.0.1";
/** האתר החי, שממנו מורידים את קובצי ה-PDF (הם גדולים מדי לאריזה) */
const SITE = "https://sefer-hakodesh.onrender.com";
let serverProc = null;
let mainWindow = null;
let chosenPort = 0;

/** נתיב למשאב — באפליקציה ארוזה מתוך resources, בפיתוח מתוך תיקיית הפרויקט */
function projectRoot() {
  return app.isPackaged ? process.resourcesPath : path.join(__dirname, "..");
}
function standaloneDir() {
  return app.isPackaged ? path.join(process.resourcesPath, "standalone") : path.join(__dirname, "..", ".next", "standalone");
}

/** מסד נתונים שמיש לכתיבה — מועתק מהזרע לתיקיית המשתמש בהפעלה הראשונה */
function ensureDatabase() {
  const dbPath = path.join(app.getPath("userData"), "dev.db");
  if (!fs.existsSync(dbPath)) {
    const seed = app.isPackaged ? path.join(process.resourcesPath, "seed", "dev.db") : path.join(__dirname, "..", ".next", "seed", "dev.db");
    if (fs.existsSync(seed)) fs.copyFileSync(seed, dbPath);
  }
  return dbPath;
}

/** הנתונים האישיים (הערות, התקדמות, הגדרות) נשמרים בדפדפן לפי הכתובת, ולכן הפורט חייב להיות קבוע בין הפעלות */
const HOME_PORT = 47613;

/** הפורט הקבוע, ואם הוא תפוס בידי תוכנה אחרת: פורט פנוי כלשהו */
function freePort(want = HOME_PORT) {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on("error", (err) => (want ? freePort(0).then(resolve, reject) : reject(err)));
    srv.listen(want, HOST, () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
  });
}

/** ממתין עד שהשרת מקשיב (או נכשל) */
function waitForServer(port, timeoutMs = 45000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const tryOnce = () => {
      const sock = net.connect(port, HOST);
      sock.on("connect", () => { sock.destroy(); resolve(); });
      sock.on("error", () => {
        sock.destroy();
        if (Date.now() - start > timeoutMs) reject(new Error("השרת לא עלה בזמן"));
        else setTimeout(tryOnce, 300);
      });
    };
    tryOnce();
  });
}

async function startServer() {
  // מצב פיתוח מהיר: אם הוגדר ELECTRON_START_URL (למשל next dev על 3000) — לא מריצים שרת משלנו
  if (process.env.ELECTRON_START_URL) {
    chosenPort = new URL(process.env.ELECTRON_START_URL).port || 80;
    return process.env.ELECTRON_START_URL;
  }
  const port = await freePort();
  chosenPort = port;
  const dir = standaloneDir();
  const serverJs = path.join(dir, "server.js");
  if (!fs.existsSync(serverJs)) throw new Error("לא נמצא server.js של Next. הריצו קודם: npm run build");
  const dbPath = ensureDatabase();

  serverProc = spawn(process.execPath, [serverJs], {
    cwd: dir,
    env: {
      ...process.env,
      ELECTRON_RUN_AS_NODE: "1",
      NODE_ENV: "production",
      PORT: String(port),
      HOSTNAME: HOST,
      DATABASE_URL: "file:" + dbPath.replace(/\\/g, "/"),
      NEXT_PUBLIC_SITE_URL: `http://${HOST}:${port}`,
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  serverProc.stdout.on("data", (d) => console.log("[next]", String(d).trim()));
  serverProc.stderr.on("data", (d) => console.error("[next]", String(d).trim()));
  serverProc.on("exit", (code) => {
    serverProc = null;
    if (code && code !== 0 && !app.isQuitting) {
      dialog.showErrorBox("ספר הקודש", "שרת האתר נסגר באופן בלתי צפוי (קוד " + code + ").");
    }
  });

  await waitForServer(port);
  return `http://${HOST}:${port}`;
}

/** כתובת של האתר שבתוך התוכנה. משווים כתובת מלאה: תחילית כמו "http://127.0.0.1" מתאימה גם ל-http://127.0.0.1.example.com */
function isOurs(url) {
  try {
    return new URL(url).origin === (process.env.ELECTRON_START_URL ? new URL(process.env.ELECTRON_START_URL).origin : `http://${HOST}:${chosenPort}`);
  } catch {
    return false;
  }
}

/** קישור חיצוני נפתח בדפדפן רק אם הוא דף רשת או דואר. כתובות אחרות (file:, תוכנות אחרות) לא מופעלות */
function openOutside(url) {
  try {
    if (/^(https?|mailto|tel):$/.test(new URL(url).protocol)) void shell.openExternal(url);
  } catch { /* כתובת לא תקינה */ }
}

/** הכללים חלים על כל חלון, גם על חלון שנפתח מתוך חלון */
function guardWindows() {
  app.on("web-contents-created", (_e, wc) => {
    wc.setWindowOpenHandler(({ url }) => {
      // about:blank: חלון ריק שהאתר עצמו פותח וממלא (הדפסת הקטעים שהודגשו)
      if (isOurs(url) || url === "about:blank") return { action: "allow" };
      openOutside(url);
      return { action: "deny" };
    });
    const stay = (e, url) => {
      if (isOurs(url)) return;
      e.preventDefault();
      openOutside(url);
    };
    wc.on("will-navigate", stay);
    wc.on("will-redirect", stay);
    wc.on("will-attach-webview", (e) => e.preventDefault());
  });
  // מיקרופון, מיקום והתראות: רק לאתר שבתוך התוכנה
  const ses = session.defaultSession;
  ses.setPermissionRequestHandler((wc, _p, done) => done(isOurs(wc.getURL())));
  ses.setPermissionCheckHandler((_wc, _p, origin) => isOurs(origin));
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1240,
    height: 840,
    minWidth: 720,
    minHeight: 560,
    backgroundColor: "#0f1b35",
    title: "ספר הקודש",
    icon: path.join(__dirname, "..", "build", "icon.png"),
    autoHideMenuBar: true,
    // בלי מסגרת של Windows: כותרת האתר היא שורת החלון, וכפתורי החלון יושבים עליה
    titleBarStyle: "hidden",
    ...(process.platform === "darwin" ? {} : { titleBarOverlay: { color: "#0f1b35", symbolColor: "#f4efe3", height: 55 } }),
    show: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
    },
  });

  // מסך טעינה מקומי בזמן שהשרת עולה
  mainWindow.loadFile(path.join(__dirname, "loading.html"));
  mainWindow.once("ready-to-show", () => mainWindow.show());

  // בשורת המשימות: זמן התפילה לפני שם הדף
  mainWindow.on("page-title-updated", (e, title) => { e.preventDefault(); pageTitle = title; showTitle(); });
  mainWindow.on("closed", () => { mainWindow = null; });
}

let pageTitle = "ספר הקודש", nextText = "";
const showTitle = () => { if (mainWindow) mainWindow.setTitle(nextText ? `${nextText} · ${pageTitle}` : pageTitle); };
/** הודעות מהאתר שבחלון הראשי בלבד, ורק בערכים שהצורה שלהם ידועה */
function setupBar() {
  const mine = (e) => mainWindow && e.sender === mainWindow.webContents && isOurs(e.senderFrame ? e.senderFrame.url : "");
  ipcMain.on("sefer:bar", (e, color, symbol) => { if (mine(e) && process.platform !== "darwin" && /^#[0-9a-f]{6}$/i.test(color) && /^#[0-9a-f]{6}$/i.test(symbol)) mainWindow.setTitleBarOverlay({ color, symbolColor: symbol, height: 55 }); });
  ipcMain.on("sefer:next", (e, kind, text) => {
    if (!mine(e) || !/^(day|dusk|night|bed)$/.test(kind) || text.length > 60) return;
    nextText = text.replace(/[^\u0590-\u05ff0-9:,\- ]/g, ""); showTitle();
    if (process.platform === "win32") mainWindow.setOverlayIcon(nativeImage.createFromPath(path.join(__dirname, "badges", `${kind}.png`)), nextText);
  });
  // לחיצה ימנית על הסמל בשורת המשימות
  if (process.platform === "win32") app.setUserTasks([["/siddur/now", "התפילה עכשיו"], ["/daf-yomi", "הדף היומי"], ["/halacha", "הלכה יומית"], ["/tehillim/sick", "תהילים לחולה"]].map(([go, title]) => ({ program: process.execPath, arguments: app.isPackaged ? `--go=${go}` : `"${app.getAppPath()}" --go=${go}`, title, description: title, iconPath: process.execPath, iconIndex: 0 })));
}
/** דף שביקשו לפתוח מתפריט שורת המשימות. רק מהרשימה */
const goOf = (argv) => { const g = (argv.find((a) => a.startsWith("--go=")) || "").slice(5); return ["/siddur/now", "/daf-yomi", "/halacha", "/tehillim/sick"].includes(g) ? g : ""; };

/** קובץ PDF של ספר מגיע מהאתר החי, ונשמר במקום שהמשתמש בוחר */
function setupPdfDownloads() {
  const ses = session.defaultSession;
  const pending = new Set();
  const failed = () => dialog.showMessageBox({ type: "info", title: "ספר הקודש", message: "ההורדה לא הושלמה", detail: "קובצי ה-PDF מגיעים מהאתר, ולכן צריך חיבור לאינטרנט. אפשר לנסות שוב בעוד דקה, ובינתיים כל הספרים פתוחים כאן לקריאה." });
  const say = (text) => {
    for (const w of BrowserWindow.getAllWindows()) w.webContents.executeJavaScript(`window.dispatchEvent(new CustomEvent("sefer:toast", { detail: { id: Date.now(), text: ${JSON.stringify(text)}, icon: "✓" } }))`).catch(() => {});
  };
  const fetchPdf = async (pathname) => {
    if (pending.has(pathname)) return;
    pending.add(pathname);
    say("מתחיל להוריד מהאתר. לפעמים זה לוקח עד דקה");
    try {
      // האתר עלול להיות "ישן": מעירים אותו, ורק אז מורידים
      const r = await webNet.fetch(SITE + pathname, { method: "HEAD", signal: AbortSignal.timeout(120_000) });
      if (!r.ok) throw new Error(String(r.status));
      ses.downloadURL(SITE + pathname);
    } catch {
      failed();
    } finally {
      pending.delete(pathname);
    }
  };
  ses.webRequest.onBeforeRequest({ urls: [`http://${HOST}/pdf/*`, `http://${HOST}/word/*`] }, (details, done) => {
    const { pathname, port } = new URL(details.url);
    const book = Number(port) === chosenPort && /^\/(pdf\/[a-z0-9-]+\.pdf|word\/[a-z0-9-]+\.docx)$/.test(pathname);
    done({ cancel: book });
    if (book) void fetchPdf(pathname);
  });
  ses.on("will-download", (e, item) => {
    // הבקשה המקומית שבוטלה: בלי חלון שמירה, הקובץ מגיע מיד מהאתר
    if (["pdf", "word"].some((d) => item.getURL().startsWith(`http://${HOST}:${chosenPort}/${d}/`))) return e.preventDefault();
    item.once("done", (_x, state) => {
      if (state === "interrupted" && item.getURL().startsWith(SITE)) failed();
    });
  });
}

function buildMenu() {
  const isMac = process.platform === "darwin";
  const template = [
    ...(isMac ? [{ role: "appMenu" }] : []),
    {
      label: "קובץ",
      submenu: [isMac ? { role: "close" } : { role: "quit", label: "יציאה" }],
    },
    {
      label: "עריכה",
      submenu: [
        { role: "undo", label: "בטל" }, { role: "redo", label: "בצע שוב" }, { type: "separator" },
        { role: "cut", label: "גזור" }, { role: "copy", label: "העתק" }, { role: "paste", label: "הדבק" },
        { role: "selectAll", label: "בחר הכל" },
      ],
    },
    {
      label: "תצוגה",
      submenu: [
        { role: "reload", label: "רענן" }, { role: "forceReload", label: "רענון מלא" }, { type: "separator" },
        { role: "resetZoom", label: "גודל רגיל" }, { role: "zoomIn", label: "הגדל" }, { role: "zoomOut", label: "הקטן" },
        { type: "separator" }, { role: "togglefullscreen", label: "מסך מלא" },
      ],
    },
    {
      label: "ניווט",
      submenu: [
        { label: "דף הבית", accelerator: "Alt+Home", click: () => mainWindow && mainWindow.loadURL(`http://${HOST}:${chosenPort}/`) },
        { label: "אחורה", accelerator: "Alt+Left", click: () => mainWindow && mainWindow.webContents.navigationHistory.canGoBack() && mainWindow.webContents.navigationHistory.goBack() },
        { label: "קדימה", accelerator: "Alt+Right", click: () => mainWindow && mainWindow.webContents.navigationHistory.canGoForward() && mainWindow.webContents.navigationHistory.goForward() },
      ],
    },
    {
      label: "עזרה",
      submenu: [
        { label: "על האתר", click: () => mainWindow && mainWindow.loadURL(`http://${HOST}:${chosenPort}/about`) },
        { label: "פתח בדפדפן", click: () => shell.openExternal(`http://${HOST}:${chosenPort}/`) },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

// מופע יחיד בלבד
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance", (_e, argv) => {
    const go = goOf(argv);
    if (mainWindow && go && chosenPort) void mainWindow.loadURL(new URL(go, process.env.ELECTRON_START_URL || `http://${HOST}:${chosenPort}`).href);
    if (mainWindow) { if (mainWindow.isMinimized()) mainWindow.restore(); mainWindow.focus(); }
  });

  app.whenReady().then(async () => {
    buildMenu();
    guardWindows();
    setupPdfDownloads();
    setupBar();
    createWindow();
    try {
      const url = await startServer();
      if (mainWindow) await mainWindow.loadURL(url.replace(/\/$/, "") + (goOf(process.argv) || "/"));
      console.log("[electron] loaded", url);
      if (process.env.SEFER_SMOKE) { console.log("[smoke] OK"); setTimeout(() => app.quit(), 1500); }
    } catch (err) {
      if (process.env.SEFER_SMOKE) { console.error("[smoke] FAIL", err && err.message); setTimeout(() => app.exit(1), 500); }
      if (mainWindow) {
        await mainWindow.loadFile(path.join(__dirname, "loading.html"), { hash: "error" });
      }
      dialog.showErrorBox("ספר הקודש", "האתר לא עלה: " + (err && err.message ? err.message : err));
    }
    app.on("activate", () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
  });
}

app.on("before-quit", () => { app.isQuitting = true; });
app.on("window-all-closed", () => {
  if (serverProc) { try { serverProc.kill(); } catch {} }
  if (process.platform !== "darwin") app.quit();
});
app.on("quit", () => { if (serverProc) { try { serverProc.kill(); } catch {} } });
