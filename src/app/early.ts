import { SHOWN } from "@/core/langs";

/** Runs before the first paint, so whoever chose another language does not see a flash of English. */
export const EARLY = `try{var l=localStorage.getItem("lang");if(${JSON.stringify(SHOWN.filter((l) => l !== "en"))}.indexOf(l)>-1){var d=document.documentElement;d.lang=l;d.dir=l==="ar"?"rtl":"ltr";d.classList.add("wait")}}catch(e){}`;
