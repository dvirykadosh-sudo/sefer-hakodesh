/** מלכודת מיקוד: בתוך חלון מודאלי, Tab לא בורח אל הדף שמאחור */
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';


/** החלון המודאלי העליון (האחרון ב-DOM) */
export function topModal(doc: Document): HTMLElement | null {
  const all = Array.from(doc.querySelectorAll<HTMLElement>('[role="dialog"][aria-modal="true"], [role="dialog"][aria-modal=""], [role="dialog"][aria-modal]'));
  return all.length ? all[all.length - 1] : null;
}

export function focusables(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => !el.hasAttribute("hidden") && el.getClientRects().length > 0);
}

/** לאן להזיז את המיקוד ב-Tab/Shift+Tab; null = להשאיר לדפדפן */
export function trapTarget(list: HTMLElement[], active: Element | null, shift: boolean, rootIsActive: boolean): HTMLElement | null {
  if (!list.length) return null;
  const first = list[0];
  const last = list[list.length - 1];
  if (rootIsActive || !active || !list.includes(active as HTMLElement)) return shift ? last : first;
  if (!shift && active === last) return first;
  if (shift && active === first) return last;
  return null;
}
