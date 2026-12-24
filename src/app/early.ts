/** Runs before the first paint, so an Arabic reader does not see a flash of English. */
export const EARLY = `try{if(localStorage.getItem("lang")==="ar"){var d=document.documentElement;d.lang="ar";d.dir="rtl";d.classList.add("wait")}}catch(e){}`;
