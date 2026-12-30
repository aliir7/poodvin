"use client";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { t } from "@/lib/i18n";
import { useStore } from "@/commerce/store-provider";
export function SectionTitle({
  fa,
  en,
  href,
}: {
  fa: string;
  en: string;
  href?: string;
}) {
  const { lang } = useStore();
  return (
    <div className="section-title">
      <h2>
        <i />
        {t(lang, fa, en)}
      </h2>
      {href && (
        <Link
          href={"/" + lang + href}
          aria-label={t(lang, "مشاهده همه " + fa, "View all " + en)}
        >
          {t(lang, "مشاهده همه", "View all")}
          <ArrowUpRight size={17} />
        </Link>
      )}
    </div>
  );
}
