import { expect, test } from "@playwright/test";

const origin = process.env.POODVIN_SITE_URL?.replace(/\/$/, "");
const enabled = process.env.POODVIN_ALLOW_INDEXING === "1";
const staticProfile = process.env.POODVIN_STATIC === "1";
const canonical = (lang: string, route = "") =>
  origin + "/" + lang + (route ? "/" + route : "") + (staticProfile ? "/" : "");

test.use({ javaScriptEnabled: false });
test("catalog and metadata are available without client JavaScript", async ({
  page,
}) => {
  const titles = new Set<string>();
  for (const lang of ["fa", "en"]) {
    for (const route of [
      "",
      "shop",
      "category/consoles",
      "product/axis-console",
      "about",
      "contact",
      "help",
      "terms",
    ]) {
      const response = await page.goto(
        "/" + lang + "/" + (route ? route + "/" : ""),
      );
      expect(response?.ok()).toBe(true);
      await expect(page.locator("main h1")).toHaveCount(1);
      const title = await page.title();
      expect(title.length).toBeGreaterThan(5);
      expect(titles.has(title)).toBe(false);
      titles.add(title);
      await expect(
        page.locator('meta[name="description"]'),
      ).not.toHaveAttribute("content", "");
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        "content",
        enabled ? "index, follow" : "noindex, follow",
      );
      if (origin) {
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
          "href",
          canonical(lang, route),
        );
        await expect(
          page.locator('link[rel="alternate"][hreflang="fa"]'),
        ).toHaveAttribute("href", canonical("fa", route));
        await expect(
          page.locator('link[rel="alternate"][hreflang="en"]'),
        ).toHaveAttribute("href", canonical("en", route));
        await expect(
          page.locator('link[rel="alternate"][hreflang="x-default"]'),
        ).toHaveAttribute("href", canonical("fa", route));
        await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
          "content",
          canonical(lang, route),
        );
      } else {
        await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
      }
      if (route === "shop" || route.startsWith("category/")) {
        expect(
          await page.locator("main a[href*='/product/']").count(),
        ).toBeGreaterThan(0);
      }
      if (route.startsWith("product/") && origin) {
        const data = (
          await page
            .locator('script[type="application/ld+json"]')
            .allTextContents()
        ).map((x) => JSON.parse(x));
        const product = data.find((x) => x["@type"] === "Product");
        expect(product.url).toBe(canonical(lang, route));
        expect(product.offers).toBeUndefined();
        expect(product.aggregateRating).toBeUndefined();
        expect(
          data
            .find((x) => x["@type"] === "BreadcrumbList")
            .itemListElement.at(-1).item,
        ).toBe(product.url);
      }
    }
    for (const route of [
      "search",
      "cart",
      "checkout",
      "login",
      "account",
      "orders",
      "wishlist",
      "payment-result",
    ]) {
      await page.goto("/" + lang + "/" + route + "/");
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        "content",
        /noindex/,
      );
      if (route === "payment-result")
        await expect(page.locator('meta[name="referrer"]')).toHaveAttribute(
          "content",
          "no-referrer",
        );
    }
  }
  await page.goto("/");
  if (origin)
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      canonical("fa"),
    );
});

test("robots and sitemap contain only canonical public pages", async ({
  request,
}) => {
  const robots = await request.get("/robots.txt");
  expect(robots.ok()).toBe(true);
  expect(await robots.text()).toMatch(/Allow: \/\s/);
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  const xml = await sitemap.text();
  if (enabled && origin) {
    expect(await robots.text()).toContain(origin + "/sitemap.xml");
    const locations = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((x) => x[1]);
    expect(locations).toHaveLength(38);
    expect(new Set(locations).size).toBe(locations.length);
    expect(locations).toContain(canonical("fa", "product/axis-console"));
    expect(locations).toContain(canonical("en", "category/consoles"));
    expect(
      locations.every(
        (x) =>
          !/\/(cart|checkout|login|account|search|orders|wishlist|payment-result)(\/|$)/.test(
            x,
          ),
      ),
    ).toBe(true);
    expect(xml).toContain('hreflang="fa"');
  } else {
    expect(xml).not.toContain("<loc>");
    expect(await robots.text()).not.toContain("Sitemap:");
  }
});
