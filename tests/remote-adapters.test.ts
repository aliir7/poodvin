import { describe, it, expect, vi } from "vitest";
import {
  createWooAdapter,
  toman,
} from "../src/commerce/adapters/remote/woocommerce";
import { createRestAdapter } from "../src/commerce/adapters/remote/rest";
import { endpointBase } from "../src/commerce/adapters/remote/http";
import { catalogOnly } from "../src/commerce/adapters/remote/catalog";
import {
  products,
  categories,
  demoAdapter,
} from "../src/commerce/adapters/demo";

const wooFields = {
  price: "250000.00",
  stock_status: "instock",
  purchasable: true,
  stock_quantity: 5,
  manage_stock: true,
  virtual: false,
  downloadable: false,
};
const wooProduct = {
  ...wooFields,
  id: 23,
  slug: "%D9%85%D9%88%D8%B3",
  name: "Mouse &amp; keyboard",
  description: "<p>Text</p><script>hidden</script>",
  short_description: "",
  type: "variable",
  status: "publish",
  catalog_visibility: "visible",
  permalink: "https://shop.example/product/mouse",
  categories: [
    { id: 1, slug: "gear" },
    { id: 2, slug: "pc" },
  ],
  images: [{ src: "https://shop.example/mouse.webp" }],
  variations: [55, 56],
};
const wooVariant = {
  ...wooFields,
  id: 55,
  status: "publish",
  attributes: [{ name: "Color", option: "Black" }],
};
const wooCat = [
  { slug: "gear", name: "Gear", image: null },
  { slug: "pc", name: "PC", image: null },
];
function response(value: unknown, pages = 1) {
  return Response.json(value, {
    headers: { "X-WP-TotalPages": String(pages) },
  });
}
function wooFetch(pathOverrides: Record<string, unknown> = {}) {
  return vi.fn(async (input: URL | RequestInfo, init?: RequestInit) => {
    const url = new URL(String(input));
    const path = url.pathname.replace("/wp-json/wc/v3/", "");
    expect(new Headers(init?.headers).get("authorization")).toBe(
      "Basic " + Buffer.from("ck_test:cs_test").toString("base64"),
    );
    expect(init?.redirect).toBe("error");
    if (path in pathOverrides) return response(pathOverrides[path]);
    if (path === "products")
      return response([
        wooProduct,
        { ...wooProduct, id: 99, status: "draft" },
        { ...wooProduct, id: 100, type: "grouped" },
      ]);
    if (path === "products/categories") return response(wooCat);
    if (path === "products/23/variations")
      return response([
        wooVariant,
        { ...wooVariant, id: 56, stock_status: "outofstock" },
      ]);
    if (path === "settings/general/woocommerce_currency")
      return response({ value: "IRR" });
    return new Response(null, { status: 404 });
  });
}
const wooConfig = {
  url: "https://shop.example",
  key: "ck_test",
  secret: "cs_test",
  currency: "IRR",
} as const;
const restConfig = {
  url: "https://api.example/poodvin/v1",
  token: "test-only",
};
function page<T>(items: T[], page = 1, total = items.length) {
  return {
    items,
    total,
    page,
    pageSize: 100,
    pageCount: Math.ceil(total / 100),
  };
}
function restFetch(overrides: Record<string, unknown> = {}) {
  return vi.fn(async (input: URL | RequestInfo, init?: RequestInit) => {
    const url = new URL(String(input));
    expect(new Headers(init?.headers).get("authorization")).toBe(
      "Bearer test-only",
    );
    const path = url.pathname.replace("/poodvin/v1/", "");
    if (path in overrides) return response(overrides[path]);
    if (path === "capabilities") return response(demoAdapter.capabilities);
    if (path === "products") return response(page(products));
    if (path === "categories") return response(page(categories));
    return new Response(null, { status: 404 });
  });
}
describe("WooCommerce catalog", () => {
  it("maps published variations, Persian slug, currency, categories and safe plain text", async () => {
    const fetcher = wooFetch();
    const adapter = createWooAdapter(wooConfig, fetcher);
    const [all, cats, filtered] = await Promise.all([
      adapter.products(),
      adapter.categories(),
      adapter.listProducts({ category: "pc" }),
    ]);
    expect(all).toHaveLength(1);
    expect(all[0]).toMatchObject({
      slug: "موس",
      price: 25000,
      name: { fa: "Mouse & keyboard" },
      description: { en: "Text" },
      purchaseUrl: wooProduct.permalink,
      stock: 1,
    });
    expect(all[0].variants).toMatchObject([
      { id: "55", price: 25000, stock: 5 },
      { id: "56", stock: 0 },
    ]);
    expect(cats[0].image).toBe("/images/product-placeholder.svg");
    expect(filtered.items).toEqual(all);
    expect(await adapter.product("موس")).toBe(all[0]);
    expect(adapter.capabilities).toEqual(catalogOnly);
    expect(fetcher).toHaveBeenCalledTimes(4);
  });
  it("handles Woo pagination with WordPress headers and inherited stock", async () => {
    const many = Array.from({ length: 100 }, (_, i) => ({
      ...wooProduct,
      id: i + 1000,
      slug: "p-" + i,
      type: "simple",
      variations: [],
    }));
    const base = wooFetch({
      "products/23/variations": [{ ...wooVariant, manage_stock: "parent" }],
    });
    const adapter = createWooAdapter(wooConfig, async (input, init) => {
      const url = new URL(String(input));
      if (url.pathname.endsWith("/products"))
        return response(
          url.searchParams.get("page") === "1" ? many : [wooProduct],
          2,
        );
      return base(input, init);
    });
    const data = await adapter.products();
    expect(data).toHaveLength(101);
    expect(data[100].variants[0].stock).toBe(5);
  });
  it("fails safely for mismatched currency or malformed responses", async () => {
    await expect(
      createWooAdapter(
        wooConfig,
        wooFetch({ "settings/general/woocommerce_currency": { value: "USD" } }),
      ).products(),
    ).rejects.toMatchObject({ code: "invalid-response" });
    await expect(
      createWooAdapter(
        wooConfig,
        wooFetch({ products: [{ ...wooProduct, stock_quantity: "oops" }] }),
      ).products(),
    ).rejects.toMatchObject({ code: "invalid-response" });
    expect(toman("1000.000", "IRT")).toBe(1000);
    expect(() => toman("101", "IRR")).toThrow();
    expect(() => toman("1.2", "IRT")).toThrow();
    expect(() => toman("9".repeat(10000), "IRT")).toThrow();
  });
  it("rejects inconsistent empty final pages and oversized variation catalogs", async () => {
    const base = wooFetch();
    const emptyFinal = createWooAdapter(wooConfig, async (input, init) => {
      if (new URL(String(input)).pathname.endsWith("/products"))
        return response([], 1);
      return base(input, init);
    });
    await expect(emptyFinal.products()).rejects.toMatchObject({
      code: "invalid-response",
    });
    const tooMany = createWooAdapter(wooConfig, async (input, init) => {
      if (new URL(String(input)).pathname.endsWith("/variations"))
        return response(
          Array.from({ length: 100 }, (_, i) => ({
            ...wooVariant,
            id: 1000 + i,
          })),
          11,
        );
      return base(input, init);
    });
    await expect(tooMany.products()).rejects.toMatchObject({
      code: "catalog-limit",
    });
  });
  it("removes external purchase URLs", async () => {
    const [p] = await createWooAdapter(
      wooConfig,
      wooFetch({
        products: [{ ...wooProduct, permalink: "https://other.example/" }],
      }),
    ).products();
    expect(p.purchaseUrl).toBeUndefined();
  });
});
describe("Poodvin REST catalog", () => {
  it("validates and maps normalized pages, does not enable unimplemented capabilities", async () => {
    const adapter = createRestAdapter(restConfig, restFetch());
    expect(await adapter.products()).toEqual(products.map((p) => ({ ...p })));
    expect(
      (await adapter.listProducts({ kind: "digital" })).items.every(
        (p) => p.kind === "digital",
      ),
    ).toBe(true);
    expect(adapter.capabilities).toEqual(catalogOnly);
  });
  it("collects multiple pages and rejects false totals", async () => {
    const many = Array.from({ length: 100 }, (_, i) => ({
      ...products[0],
      id: "item-" + i,
      slug: "item-" + i,
    }));
    const base = restFetch();
    const adapter = createRestAdapter(restConfig, async (input, init) => {
      const url = new URL(String(input));
      if (url.pathname.endsWith("/products"))
        return response(
          url.searchParams.get("page") === "1"
            ? page(many, 1, 101)
            : page([products[1]], 2, 101),
        );
      return base(input, init);
    });
    expect(await adapter.products()).toHaveLength(101);
    await expect(
      createRestAdapter(
        restConfig,
        restFetch({ products: page(products, 1, 100) }),
      ).products(),
    ).rejects.toMatchObject({ code: "invalid-response" });
  });
  it("rejects unsafe URLs, duplicate identifiers and broken references", async () => {
    for (const bad of [
      { ...products[0], image: "javascript:alert(1)" },
      { ...products[0], category: "missing" },
      { ...products[0], variants: [] },
    ]) {
      await expect(
        createRestAdapter(
          restConfig,
          restFetch({ products: page([bad]) }),
        ).products(),
      ).rejects.toMatchObject({ code: "invalid-response" });
    }
    await expect(
      createRestAdapter(
        restConfig,
        restFetch({ products: page([products[0], products[0]]) }),
      ).products(),
    ).rejects.toMatchObject({ code: "invalid-response" });
  });
  it("sanitizes transport errors and rejects insecure remote URLs", async () => {
    await expect(
      createRestAdapter(
        restConfig,
        async () => new Response("test-only", { status: 401 }),
      ).products(),
    ).rejects.toMatchObject({
      code: "unauthorized",
      message: expect.not.stringContaining("test-only"),
    });
    await expect(
      createRestAdapter(restConfig, async () => {
        throw Error("test-only");
      }).products(),
    ).rejects.toMatchObject({
      code: "unavailable",
      message: expect.not.stringContaining("test-only"),
    });
    expect(() => endpointBase("http://api.example", "REST URL")).toThrow();
    expect(() =>
      endpointBase("https://user:secret@api.example", "REST URL"),
    ).toThrow();
  });
});
