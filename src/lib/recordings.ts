"use client";

// הקלטות אישיות של חזרה על קטע. נשמרות ב-IndexedDB בדפדפן בלבד, הקלטה אחת לכל קטע.

const DB = "sefer-recordings";
const STORE = "clips";

export const recordingSupported = (): boolean => typeof MediaRecorder !== "undefined" && typeof indexedDB !== "undefined" && !!navigator.mediaDevices?.getUserMedia;

function open(): Promise<IDBDatabase> {
  return new Promise((ok, no) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
}
async function run<T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  try {
    return await new Promise<T>((ok, no) => {
      const r = f(db.transaction(STORE, mode).objectStore(STORE));
      r.onsuccess = () => ok(r.result);
      r.onerror = () => no(r.error);
    });
  } finally {
    db.close();
  }
}
export const loadClip = (ref: string) => run<Blob | undefined>("readonly", (s) => s.get(ref));
export const saveClip = (ref: string, blob: Blob) => run("readwrite", (s) => s.put(blob, ref));
export const deleteClip = (ref: string) => run("readwrite", (s) => s.delete(ref));
