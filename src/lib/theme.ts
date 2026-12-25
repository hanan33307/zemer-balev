export type Theme = "light" | "dark";

export const THEME_KEY = "zb-theme";

export const THEME_SCRIPT = `(function(){try{var s=localStorage.getItem(${JSON.stringify(
  THEME_KEY,
)});var d=s==="dark"||(s===null&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);document.documentElement.style.colorScheme=d?"dark":"light";}catch(e){}})();`;

// Marks the first visit to the home page before anything is painted, for the opening lights.
export const LIGHTS_SCRIPT = `(function(){try{if(location.pathname==="/"&&localStorage.getItem("zb-lights")===null){localStorage.setItem("zb-lights","1");document.documentElement.classList.add("first-lights");setTimeout(function(){document.documentElement.classList.remove("first-lights");},6000);}}catch(e){}})();`;

export function readTheme(): Theme {
  const stored = globalThis.localStorage.getItem(THEME_KEY);
  if (stored === "dark" || stored === "light") {
    return stored;
  }
  if (globalThis.matchMedia("(prefers-color-scheme: dark)").matches) {
    return "dark";
  }
  return "light";
}

export function applyTheme(theme: Theme): void {
  const root = globalThis.document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
  globalThis.localStorage.setItem(THEME_KEY, theme);
}

// First, stand-ins for a few newer built-in functions the page scripts call.
// Browsers from before 2022 skip almost all of the main stylesheet, so they also get the
// simplified copy that the build writes next to it (see src/build/legacy-css.ts).
export const LEGACY_STYLES_SCRIPT = `(function(){var P=function(o,n,f){if(!o[n])Object.defineProperty(o,n,{value:f,configurable:true,writable:true});};var A=Array.prototype,S=String.prototype;P(A,"at",function(i){i=Math.trunc(i)||0;if(i<0)i+=this.length;return this[i];});P(S,"at",A.at);P(A,"toSorted",function(f){return this.slice().sort(f);});P(A,"toReversed",function(){return this.slice().reverse();});P(Object,"hasOwn",function(o,k){return Object.prototype.hasOwnProperty.call(o,k);});P(S,"replaceAll",function(a,b){if(typeof a!=="string")return this.replace(a,b);var s=String(this),r=s.split(a),o=r[0],p=r[0].length;for(var i=1;i<r.length;i++){o+=(typeof b==="function"?b(a,p,s):b)+r[i];p+=a.length+r[i].length;}return o;});if(window.CSSLayerBlockRule)return;var e=document.documentElement,d=document.createElement("div");d.style.cssText="display:flex;flex-direction:column;row-gap:1px;position:absolute";d.appendChild(document.createElement("div"));d.appendChild(document.createElement("div"));e.appendChild(d);if(d.scrollHeight!==1)e.classList.add("no-flex-gap");e.removeChild(d);var l=document.querySelectorAll('link[rel="stylesheet"]');for(var i=0;i<l.length;i++){var h=l[i].getAttribute("href")||"";if(h.indexOf("/assets/")>=0&&h.slice(-4)===".css"&&h.indexOf(".legacy.")<0){var n=document.createElement("link");n.rel="stylesheet";n.href=h.slice(0,-4)+".legacy.css";document.head.appendChild(n);}}})();`;
