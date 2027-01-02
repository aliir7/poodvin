import { fashionModeKey, isFashion } from "@/config/theme";
export function ThemeInit() {
 return isFashion ? <script dangerouslySetInnerHTML={{__html:`try{var m=localStorage.getItem("${fashionModeKey}");document.documentElement.dataset.mode=m==="dark"||(!m&&matchMedia("(prefers-color-scheme: dark)").matches)?"dark":"light"}catch{}`}}/> : null;
}
