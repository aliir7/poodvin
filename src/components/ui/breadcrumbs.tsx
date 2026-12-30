import Link from "next/link";
import type { Locale } from "@/commerce/contracts";
import { t } from "@/lib/i18n";
import { absolutePath, localPath } from "@/lib/seo/site";

export type Crumb = { label: string; route: string };

export function JsonLd({ value }: { value: Record<string, unknown> }) {
  // Escape script-closing content from connected catalog records.
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(value).replace(/</g, "\\u003c"),
      }}
    />
  );
}
export function Breadcrumbs({ lang, items }: { lang: Locale; items: Crumb[] }) {
  const crumbs = [{ label: t(lang, "خانه", "Home"), route: "" }, ...items];
  const itemListElement = crumbs.map((item, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: item.label,
    item: absolutePath(localPath(lang, item.route)),
  }));
  return (
    <>
      {itemListElement.every((item) => item.item) && (
        <JsonLd
          value={{
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement,
          }}
        />
      )}
      <nav
        className="container breadcrumbs"
        aria-label={t(lang, "مسیر صفحه", "Breadcrumb")}
      >
        <ol>
          {crumbs.map((item, index) => (
            <li key={item.route}>
              {index === crumbs.length - 1 ? (
                <span aria-current="page">{item.label}</span>
              ) : (
                <Link href={localPath(lang, item.route)} prefetch={false}>
                  {item.label}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
