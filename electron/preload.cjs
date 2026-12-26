// preload מינימלי ומבודד — מידע גרסה, צבע שורת החלון, וזמן התפילה הבא לשורת המשימות.
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("seferDesktop", {
  isDesktop: true,
  platform: process.platform,
  versions: { electron: process.versions.electron, chrome: process.versions.chrome, node: process.versions.node },
  /** צבעי כפתורי החלון, לפי המראה שנבחר באתר */
  bar: (color, symbol) => ipcRenderer.send("sefer:bar", String(color), String(symbol)),
  /** סמל קטן ושורה על הסמל שבשורת המשימות */
  next: (kind, text) => ipcRenderer.send("sefer:next", String(kind), String(text)),
});
// לפני הציור הראשון, כדי שהכותרת לא תקפוץ
const mark = () => { if (document.documentElement) document.documentElement.dataset.desktop = ""; };
mark(); document.addEventListener("DOMContentLoaded", mark);
