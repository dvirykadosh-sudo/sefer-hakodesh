// preload מינימלי ומבודד — חושף רק מידע גרסה לא-רגיש לחלון.
const { contextBridge } = require("electron");

contextBridge.exposeInMainWorld("seferDesktop", {
  isDesktop: true,
  platform: process.platform,
  versions: { electron: process.versions.electron, chrome: process.versions.chrome, node: process.versions.node },
});
