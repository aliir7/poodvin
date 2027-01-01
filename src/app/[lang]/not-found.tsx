"use client";
import { MissingPage } from "@/features/offline/missing";
import { useStore } from "@/commerce/store-provider";
export default function NotFound() { const {lang}=useStore(); return <MissingPage initialLang={lang}/>; }
