import type { Metadata } from "next";
import "@fontsource-variable/space-grotesk";
import "./globals.css";
import { MissingPage } from "@/features/offline/missing";
export const metadata: Metadata = {title:"404 | Poodvin", description:"Page not found", robots:{index:false,follow:true}};
export default function GlobalNotFound() {
  return <html lang="fa" dir="rtl" suppressHydrationWarning><body><main><MissingPage global/></main></body></html>;
}
