import { theme } from "@/config/theme";
import { ThemeInit } from "@/themes/fashion/init";
import type { Metadata } from "next";
import "@fontsource-variable/space-grotesk";
import "./globals.css";
import { MissingPage } from "@/features/offline/missing";
export const metadata: Metadata = {title:"404 | Poodvin", description:"Page not found", robots:{index:false,follow:true}};
export default function GlobalNotFound() {
  return <html data-theme={theme} data-mode={theme==="fashion"?"light":undefined} suppressHydrationWarning lang="fa" dir="rtl"><body><ThemeInit/><main><MissingPage global/></main></body></html>;
}
