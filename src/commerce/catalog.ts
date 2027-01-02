import type { Page, Product, ProductQuery } from "./contracts";
import { searchKey } from "../lib/input";

export const DEFAULT_PAGE_SIZE = 12;

function positiveInteger(value: number | undefined, fallback: number) {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0
    ? value
    : fallback;
}

export function queryProducts(
  products: Product[],
  query: ProductQuery = {},
): Page<Product> {
  const term = searchKey(query.q ?? "");
  const filtered = products.filter(
    (p) =>
      (!query.category ||
        p.category === query.category ||
        p.categorySlugs?.includes(query.category)) &&
      (!query.kind || p.kind === query.kind) &&
      (!query.platform || p.platform === query.platform) &&
      ((!query.size && !query.color && query.minPrice === undefined && query.maxPrice === undefined) ||
        p.variants.some((v) => v.stock > 0 &&
          (!query.size || v.size === query.size) &&
          (!query.color || v.color?.id === query.color) &&
          (query.minPrice === undefined || v.price >= query.minPrice) &&
          (query.maxPrice === undefined || v.price <= query.maxPrice))) &&
      [p.name.fa, p.name.en, p.platform, ...(p.variants.some(v=>v.size)?[p.description.fa,p.description.en]:[])].some((field) =>
        searchKey(field).includes(term),
      ),
  );
  if (query.sort === "low") filtered.sort((a, b) => a.price - b.price);
  else if (query.sort === "high") filtered.sort((a, b) => b.price - a.price);

  const pageSize = Math.min(
    100,
    positiveInteger(query.pageSize, DEFAULT_PAGE_SIZE),
  );
  const pageCount = Math.ceil(filtered.length / pageSize);
  const page = Math.min(positiveInteger(query.page, 1), Math.max(1, pageCount));
  return {
    items: filtered.slice((page - 1) * pageSize, page * pageSize),
    total: filtered.length,
    page,
    pageSize,
    pageCount,
  };
}
