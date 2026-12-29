"use client";
import Link from "next/link";
import { Gamepad2, ChevronLeft } from "lucide-react";
import { t } from "@/lib/i18n";
import { useStore } from "@/commerce/store-provider";
export function Empty({ fa, en }: { fa: string; en: string }) {
  const { lang } = useStore();
  return (
    <div className="empty">
      <Gamepad2 size={44} />
      <h2>{t(lang, fa, en)}</h2>
      <Link className="button" href={"/" + lang + "/shop"}>
        {t(lang, "مشاهده فروشگاه", "Browse shop")}
        <ChevronLeft size={17} />
      </Link>
    </div>
  );
}
