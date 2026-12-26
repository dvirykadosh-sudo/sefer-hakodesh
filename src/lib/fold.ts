"use client";
import { motionOk } from "./motion";
import { toast } from "./toast";
/** מחיקה: הפתק מתקפל ונעלם, ובהודעה אפשר לבטל */
export function foldAway(from: Element | null, remove: () => void, undo: () => void, text = "נמחק"): void {
  const el = from?.closest<HTMLElement>("li, article, [data-fold]"), end = () => { remove(); toast(text, "", undo); };
  if (!el || !motionOk()) return end();
  el.style.overflow = "hidden";
  const a = el.animate([{ transform: "perspective(600px) rotateX(0)", opacity: 1, height: `${el.offsetHeight}px` }, { transform: "perspective(600px) rotateX(-78deg) scale(.86)", opacity: 0.5, height: `${el.offsetHeight}px`, offset: 0.6 }, { transform: "perspective(600px) rotateX(-90deg) scale(.6)", opacity: 0, height: "0px" }], { duration: 420, easing: "ease-in", fill: "forwards" });
  a.onfinish = () => { a.cancel(); el.style.overflow = ""; end(); };
}
