import { findBook } from "./catalog";
import { toHebrewNumeral } from "./refs";
export const hebNumeral = (n: number) => toHebrewNumeral(n);
export const bookHe = (en: string) => findBook(en)?.he ?? en;
