/** רץ לפני הציור הראשון, כדי שלא יהבהב צבע. שינוי כאן משנה את טביעת האצבע ב-CSP, שמחושבת לבד */
export const THEME_STORAGE_KEY = "sefer:theme";
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t!=="day"&&t!=="sepia"&&t!=="night"){t="night"}document.documentElement.setAttribute("data-theme",t);var r=JSON.parse(localStorage.getItem("sefer:reader")||"{}");if(r&&r.dataSaver)document.documentElement.classList.add("data-saver")}catch(e){}})();`;
