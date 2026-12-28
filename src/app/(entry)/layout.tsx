import type { Metadata } from "next";
import "@fontsource-variable/space-grotesk";
import "../globals.css";
export const metadata: Metadata = {
  title: { default: "پودوین | Poodvin Gaming", template: "%s | Poodvin" },
  description: "دموی فروشگاه تجهیزات و بازی‌های دیجیتال پودوین",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
