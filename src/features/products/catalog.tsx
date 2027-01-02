"use client";
import { isFashion, themeHero } from "@/config/theme";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronDown, Search, SlidersHorizontal } from "lucide-react";
import type { Category, ProductSort } from "@/commerce/contracts";
import { useStore } from "@/commerce/store-provider";
import { ProductCard } from "./card";
import { Empty } from "@/components/ui/empty";
import { t } from "@/lib/i18n";

type CatalogProps = { category?: Category; search?: boolean };
export function Catalog(props: CatalogProps) {
  // Render the unfiltered catalog in the static HTML. Only the URL-aware
  // boundary needs hydration; search/filter state is still browser-owned.
  return (
    <Suspense fallback={<CatalogContent {...props} queryString="" />}>
      <UrlCatalog {...props} />
    </Suspense>
  );
}
function UrlCatalog(props: CatalogProps) {
  const params = useSearchParams();
  return <CatalogContent {...props} queryString={params.toString()} />;
}
function CatalogContent({
  category,
  search,
  queryString,
}: CatalogProps & { queryString: string }) {
  const { products, lang, listProducts } = useStore();
  const params = new URLSearchParams(queryString);
  const queryText = params.get("q") ?? "";
  const [q, setQ] = useState(queryText);
  const [filtersOpen, setFiltersOpen] = useState(false);
  // Keep the text input synchronous while App Router catches up with history changes.
  useEffect(() => {
    if (queryText === (new URLSearchParams(location.search).get("q") ?? ""))
      setQ(queryText);
  }, [queryText]);
  const kind =
    ["physical", "digital"].find((k) => params.get("kind") === k) ?? "all";
  const sort = params.get("sort") ?? "featured";
  const platform = params.get("platform") ?? "all";
  const size=params.get("size")??"all";
  const color=params.get("color")??"all";
  const minPrice=params.get("minPrice")??"";
  const maxPrice=params.get("maxPrice")??"";
  const priceValue=(s:string)=>s && Number.isFinite(Number(s)) && Number(s)>=0?Number(s):undefined;
  const variants=products.filter(p=>!category||p.category===category.slug||p.categorySlugs?.includes(category.slug)).flatMap(p=>p.variants);
  const colors=[...new Map(variants.flatMap(v=>v.color?[[v.color.id,v.color] as const]:[])).values()];
  const sizes=[...new Set(variants.flatMap(v=>v.size?[v.size]:[]))];
  const activeFilters = Number(size!=="all")+Number(color!=="all")+Number(!!minPrice)+Number(!!maxPrice)+
    Number(kind !== "all") +
    Number(platform !== "all") +
    Number(sort !== "featured");
  function update(key?: string, value?: string) {
    const query = new URLSearchParams(key ? location.search : "");
    if (!key || key === "q") setQ(value ?? "");
    if (key) {
      if (key !== "page") query.delete("page");
      if (value && (key === "q" || !["all", "featured"].includes(value)))
        query.set(key, value);
      else query.delete(key);
    }
    const next = query.toString();
    window.history.replaceState(
      null,
      "",
      location.pathname + (next ? "?" + next : ""),
    );
  }
  const result = listProducts({
    category: category?.slug,
    q,
    size:isFashion&&size!=="all"?size:undefined, color:isFashion&&color!=="all"?color:undefined, minPrice:isFashion?priceValue(minPrice):undefined,maxPrice:isFashion?priceValue(maxPrice):undefined,
    kind: !isFashion && (kind === "physical" || kind === "digital") ? kind : undefined,
    platform: isFashion || platform === "all" ? undefined : platform,
    sort: (sort === "low" || sort === "high"
      ? sort
      : "featured") satisfies ProductSort,
    page: Number(params.get("page") ?? 1),
  });
  const filtered = result.items;
  return (
    <div className="container page catalog-page">
      <header className={isFashion?"fashion-category-banner couture-frame":"page-heading"}><div>
        <h1>
          {category?.name[lang] ??
            (search
              ? t(lang, "جستجوی محصولات", "Search products")
              : t(lang, "فروشگاه", "Shop"))}
        </h1>{isFashion&&<p>{t(lang,"انتخابی از پوشاک و اکسسوری با دوخت دقیق","Considered clothing and accessories")}</p>}</div>{isFashion&&<img src={category?.image??themeHero} alt="" width={512} height={512}/>}
      </header>
      <div
        className="filters"
        data-expanded={filtersOpen}
        role="region"
        aria-label={t(lang, "فیلترهای محصولات", "Product filters")}
      >
        <div className="filter-heading">
          <SlidersHorizontal size={20} aria-hidden="true" />
          {t(lang, "فیلتر و مرتب‌سازی", "Filter and sort")}
        </div>
        <label className="search-field">
          <Search size={20} />
          <input
            aria-label={t(lang, "جستجو", "Search")}
            placeholder={t(lang, "جستجو...", "Search...")}
            value={q}
            onChange={(e) => update("q", e.target.value)}
          />
        </label>
        <button
          type="button"
          className="filter-toggle"
          aria-expanded={filtersOpen}
          aria-controls="catalog-controls"
          onClick={() => setFiltersOpen((open) => !open)}
        >
          <SlidersHorizontal size={18} aria-hidden="true" />
          <span>{t(lang, "فیلترها", "Filters")}</span>
          {activeFilters > 0 && (
            <span className="filter-count">
              {activeFilters.toLocaleString(lang)}
            </span>
          )}
          <ChevronDown
            size={16}
            aria-hidden="true"
            className="filter-chevron"
          />
        </button>
        <div id="catalog-controls" className="filter-controls">
          {isFashion ? <>
          <label className="filter-control"><span>{t(lang,"سایز","Size")}</span><select value={size} onChange={e=>update("size",e.target.value)}><option value="all">{t(lang,"همه","All")}</option>{sizes.map(x=><option key={x}>{x}</option>)}</select></label>
          <label className="filter-control"><span>{t(lang,"رنگ","Color")}</span><select value={color} onChange={e=>update("color",e.target.value)}><option value="all">{t(lang,"همه","All")}</option>{colors.map(c=><option value={c.id} key={c.id}>{c.label[lang]}</option>)}</select></label>
          <label className="filter-control"><span>{t(lang,"حداقل قیمت (تومان)","Min price (toman)")}</span><input type="number" min="0" value={minPrice} onChange={e=>update("minPrice",e.target.value)}/></label>
          <label className="filter-control"><span>{t(lang,"حداکثر قیمت (تومان)","Max price (toman)")}</span><input type="number" min="0" value={maxPrice} onChange={e=>update("maxPrice",e.target.value)}/></label>
          </> : <>
          <label className="filter-control">
            <span>{t(lang, "نوع محصول", "Product type")}</span>
            <select
              aria-label={t(lang, "نوع محصول", "Product type")}
              value={kind}
              onChange={(e) => update("kind", e.target.value)}
            >
              <option value="all">
                {t(lang, "همه محصولات", "All products")}
              </option>
              <option value="physical">{t(lang, "فیزیکی", "Physical")}</option>
              <option value="digital">{t(lang, "دیجیتال", "Digital")}</option>
            </select>
          </label>
          <label className="filter-control">
            <span>{t(lang, "پلتفرم", "Platform")}</span>
            <select
              aria-label={t(lang, "پلتفرم", "Platform")}
              value={platform}
              onChange={(e) => update("platform", e.target.value)}
            >
              <option value="all">
                {t(lang, "همه پلتفرم‌ها", "All platforms")}
              </option>
              {[
                ...new Set(products.map((p) => p.platform).filter(Boolean)),
              ].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          </>}
          <label className="filter-control">
            <span>{t(lang, "مرتب‌سازی", "Sort")}</span>
            <select
              aria-label={t(lang, "مرتب‌سازی", "Sort")}
              value={sort}
              onChange={(e) => update("sort", e.target.value)}
            >
              <option value="featured">
                {t(lang, "پیشنهادی", "Featured")}
              </option>
              <option value="low">
                {t(lang, "ارزان‌ترین", "Lowest price")}
              </option>
              <option value="high">
                {t(lang, "گران‌ترین", "Highest price")}
              </option>
            </select>
          </label>
        </div>
      </div>
      <div className="filter-status">
        <p className="muted" aria-live="polite">
          {result.total.toLocaleString(lang)}{" "}
          {t(lang, "محصول", result.total === 1 ? "product" : "products")}
        </p>
        {params.size > 0 && (
          <button type="button" onClick={() => update()}>
            {t(lang, "پاک کردن فیلترها", "Clear filters")}
          </button>
        )}
      </div>
      {filtered.length ? (
        <div className="product-grid catalog-grid">
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} headingLevel={2} />
          ))}
        </div>
      ) : (
        <Empty fa="محصولی پیدا نشد" en="No products found" />
      )}
      {result.pageCount > 1 && (
        <nav
          className="pagination"
          aria-label={t(lang, "صفحه‌بندی", "Pagination")}
        >
          <button
            className="secondary-button"
            disabled={result.page === 1}
            onClick={() => update("page", String(result.page - 1))}
          >
            {t(lang, "قبلی", "Previous")}
          </button>
          <span aria-live="polite">
            {result.page.toLocaleString(lang)} /{" "}
            {result.pageCount.toLocaleString(lang)}
          </span>
          <button
            className="secondary-button"
            disabled={result.page === result.pageCount}
            onClick={() => update("page", String(result.page + 1))}
          >
            {t(lang, "بعدی", "Next")}
          </button>
        </nav>
      )}
    </div>
  );
}
