// Runs before paint (inlined in <head>) so there's no theme flash.
//
// This lives in a plain module on purpose. The root layout is a server
// component: a string imported from a "use client" file reaches the browser as
// a reference that only resolves once that file's script has loaded, and on a
// fast repeat visit the page hydrates before it does (React error #418, the
// whole page re-rendering). A plain module is just a string.
export const THEME_INIT = `(function(){try{var t=localStorage.getItem("ml-theme");if(!t){t=window.matchMedia&&window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme="dark"}})()`;
