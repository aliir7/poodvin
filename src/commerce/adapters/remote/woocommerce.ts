import { z } from "zod";
import type { CommerceAdapter, Product, Variant } from "../../contracts";
import { catalogAdapter } from "./catalog";
import {
  createReader,
  endpointBase,
  CommerceIntegrationError,
  invalid,
  MAX_PAGES,
  PAGE_SIZE,
  parse,
  type Fetcher,
} from "./http";
import {
  slug,
  placeholder,
  safeUrl,
  productSchema,
  categorySchema,
} from "./schema";

const positiveId = z.number().int().positive();
const text = z.string();
const stockFields = {
  price: text,
  purchasable: z.boolean(),
  stock_status: z.enum(["instock", "outofstock", "onbackorder"]),
  stock_quantity: z.number().int().nullable(),
  manage_stock: z.union([z.boolean(), z.literal("parent")]),
  virtual: z.boolean(),
  downloadable: z.boolean(),
};
const wooProduct = z.object({
  id: positiveId,
  slug: text,
  name: text,
  description: text,
  short_description: text,
  type: text,
  status: text,
  catalog_visibility: text,
  permalink: text,
  categories: z.array(z.object({ id: positiveId, slug: text })),
  images: z.array(z.object({ src: text })),
  variations: z.array(positiveId).max(1000),
  ...stockFields,
});
const wooVariant = z.object({
  id: positiveId,
  status: text,
  ...stockFields,
  attributes: z.array(z.object({ name: text, option: text })),
});
const wooCategory = z.object({
  slug: text,
  name: text,
  image: z.object({ src: text }).nullable(),
});

const plain = (value: string) =>
  value
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(
      /&(?:amp|lt|gt|quot|apos|nbsp);|&#(?:x[0-9a-f]+|[0-9]+);/gi,
      (entity) => {
        const named: Record<string, string> = {
          "&amp;": "&",
          "&lt;": "<",
          "&gt;": ">",
          "&quot;": '"',
          "&apos;": "'",
          "&nbsp;": " ",
        };
        if (entity.toLowerCase() in named) return named[entity.toLowerCase()];
        const hex = entity[2]?.toLowerCase() === "x";
        const cp = Number.parseInt(
          entity.slice(hex ? 3 : 2, -1),
          hex ? 16 : 10,
        );
        return cp > 0 && cp <= 0x10ffff && !(cp >= 0xd800 && cp <= 0xdfff)
          ? String.fromCodePoint(cp)
          : " ";
      },
    )
    .replace(/\s+/g, " ")
    .trim();
const localized = (v: string) => ({ fa: v, en: v });
function mappedSlug(v: string) {
  try {
    return parse(slug, decodeURIComponent(v), "Woo slug");
  } catch {
    return invalid("Woo slug");
  }
}
export function toman(value: string, currency: "IRR" | "IRT"): number {
  if (value.length > 64 || !/^\d+(?:\.0+)?$/.test(value)) invalid("Woo price");
  const whole = BigInt(value.split(".")[0]);
  const unit = currency === "IRR" ? BigInt(10) : BigInt(1);
  if (
    whole % unit !== BigInt(0) ||
    whole / unit > BigInt(Number.MAX_SAFE_INTEGER)
  )
    invalid("Woo price");
  return Number(whole / unit);
}
type Stock = z.infer<typeof wooVariant>;
function stock(
  value: Pick<Stock, "stock_status" | "manage_stock" | "stock_quantity">,
  parent?: Pick<Stock, "stock_status" | "manage_stock" | "stock_quantity">,
): number {
  if (value.stock_status !== "instock") return 0;
  if (value.manage_stock === "parent")
    return parent ? stock(parent) : invalid("Woo parent stock");
  if (value.manage_stock) return Math.max(0, value.stock_quantity ?? 0);
  // No numeric inventory is available. The read-only UI uses a positive availability indicator.
  return 1;
}
const picture = (value?: string) =>
  value && safeUrl(value) ? value : placeholder;

export function createWooAdapter(
  config: { url: string; key: string; secret: string; currency: "IRR" | "IRT" },
  fetcher?: Fetcher,
): CommerceAdapter {
  const shop = endpointBase(config.url, "WooCommerce URL");
  if (
    !config.key ||
    !config.secret ||
    !["IRR", "IRT"].includes(config.currency)
  )
    throw new CommerceIntegrationError(
      "configuration",
      "WooCommerce credentials/currency",
    );
  const read = createReader(
    new URL("wp-json/wc/v3/", shop),
    "Basic " + Buffer.from(config.key + ":" + config.secret).toString("base64"),
    fetcher,
  );
  async function all<T>(
    path: string,
    schema: z.ZodType<T>,
    query: Record<string, string> = {},
    maxRows = MAX_PAGES * PAGE_SIZE,
  ): Promise<T[]> {
    const rows: T[] = [];
    let pages: number | undefined;
    for (let page = 1; page <= MAX_PAGES; page++) {
      const { data, headers } = await read(
        path,
        z.array(schema).max(PAGE_SIZE),
        { ...query, per_page: String(PAGE_SIZE), page: String(page) },
      );
      const header = headers.get("x-wp-totalpages");
      const totalPages = header && /^\d+$/.test(header) ? Number(header) : NaN;
      if (
        !Number.isSafeInteger(totalPages) ||
        (pages !== undefined && pages !== totalPages) ||
        (totalPages === 0 && data.length !== 0) ||
        (totalPages > 0 && data.length === 0) ||
        (page < totalPages && data.length !== PAGE_SIZE)
      )
        invalid(path);
      if (
        totalPages > MAX_PAGES ||
        totalPages > Math.ceil(maxRows / PAGE_SIZE) ||
        rows.length + data.length > maxRows
      )
        throw new CommerceIntegrationError("catalog-limit", path);
      pages = totalPages;
      rows.push(...data);
      if (page >= totalPages) return rows;
    }
    throw new CommerceIntegrationError("catalog-limit", path);
  }
  return catalogAdapter("woocommerce", async () => {
    const [rawProducts, rawCategories, currency] = await Promise.all([
      all("products", wooProduct, { status: "publish" }),
      all("products/categories", wooCategory),
      read("settings/general/woocommerce_currency", z.object({ value: text })),
    ]);
    if (currency.data.value !== config.currency)
      invalid("Woo currency mismatch");
    const categories = rawCategories.map((c) =>
      parse(
        categorySchema,
        {
          slug: mappedSlug(c.slug),
          name: localized(plain(c.name)),
          image: picture(c.image?.src),
        },
        "Woo category",
      ),
    );
    const products: Product[] = [];
    for (const p of rawProducts) {
      // Do not publish private, hidden, external, grouped, or unpriced products.
      if (
        p.status !== "publish" ||
        !["visible", "catalog"].includes(p.catalog_visibility) ||
        !["simple", "variable"].includes(p.type)
      )
        continue;
      let variants: Variant[];
      let digital = p.virtual;
      if (p.type === "variable") {
        const children = (
          await all(`products/${p.id}/variations`, wooVariant, {}, 1000)
        ).filter((v) => v.status === "publish");
        // Mixed physical/digital products cannot be represented by this contract.
        const kinds = new Set(children.map((v) => v.virtual));
        if (kinds.size > 1) continue;
        digital = kinds.has(true);
        variants = children
          .filter((v) => v.price !== "")
          .map((v) => ({
            id: String(v.id),
            label: localized(
              v.attributes
                .map((a) => plain(a.name + ": " + a.option))
                .join(" / ") || String(v.id),
            ),
            price: toman(v.price, config.currency),
            stock: v.purchasable ? stock(v, p) : 0,
          }));
      } else {
        if (p.price === "") continue;
        variants = [
          {
            id: String(p.id),
            label: { fa: "استاندارد", en: "Standard" },
            price: toman(p.price, config.currency),
            stock: p.purchasable ? stock(p) : 0,
          },
        ];
      }
      if (!variants.length) continue;
      const available = variants.filter((v) => v.stock > 0);
      if (available.length)
        variants = [...available, ...variants.filter((v) => v.stock === 0)];
      const url =
        safeUrl(p.permalink) && new URL(p.permalink).origin === shop.origin
          ? p.permalink
          : undefined;
      products.push(
        parse(
          productSchema,
          {
            id: String(p.id),
            slug: mappedSlug(p.slug),
            name: localized(plain(p.name)),
            description: localized(plain(p.description || p.short_description)),
            category: p.categories.length
              ? mappedSlug(p.categories[0].slug)
              : "",
            categorySlugs: p.categories.map((c) => mappedSlug(c.slug)),
            kind: digital ? "digital" : "physical",
            image: picture(p.images[0]?.src),
            price: Math.min(
              ...(available.length ? available : variants).map((v) => v.price),
            ),
            stock: available.length ? 1 : 0,
            platform: "",
            variants,
            purchaseUrl: url,
          },
          "Woo product",
        ),
      );
    }
    return { products, categories };
  });
}
