"use client";

import { createLocalStore } from "./local-store";

/** שניים מקרא ואחד תרגום: לכל פרשה שבעה מספרים, וסיבית לכל קריאה (1 ו-2 מקרא, 4 תרגום) */
export const shnayimStore = createLocalStore<Record<string, number[]>>("sefer:shnayim", {});
