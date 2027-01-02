"use client";
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { fashionModeKey } from "@/config/theme";
import type { Locale } from "@/commerce/contracts";
import { t } from "@/lib/i18n";
export function FashionMode({lang}:{lang:Locale}) {
 const [dark,setDark]=useState(false);
 useEffect(()=>{setDark(document.documentElement.dataset.mode==="dark")},[]);
 const toggle=()=>{const next=!dark;setDark(next);document.documentElement.dataset.mode=next?"dark":"light";try{localStorage.setItem(fashionModeKey,next?"dark":"light")}catch{}};
 return <button type="button" className="fashion-mode" aria-label={t(lang,"حالت تیره","Dark mode")} aria-pressed={dark} onClick={toggle}>{dark?<Sun size={21}/>:<Moon size={21}/>}</button>;
}
