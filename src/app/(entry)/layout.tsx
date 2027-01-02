import { theme } from "@/config/theme";
import { ThemeInit } from "@/themes/fashion/init";
import { pageMetadata } from "@/lib/seo/metadata";
import { publicText } from "@/lib/seo/site";
import type { Metadata } from "next";
import "@fontsource-variable/space-grotesk";
import "../globals.css";
export function generateMetadata(): Metadata {
  const info = publicText[""];
  return pageMetadata("fa", "", info.title.fa, info.description.fa, {
    branded: true,
  });
}
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html data-theme={theme} data-mode={theme==="fashion"?"light":undefined} suppressHydrationWarning lang="fa" dir="rtl">
      <body><ThemeInit/>{children}</body>
    </html>
  );
}
