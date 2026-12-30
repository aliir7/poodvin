import { describe, expect, it } from "vitest";
import { seoSettings, localPath } from "../src/lib/seo/site";

describe("SEO deployment settings", () => {
  it("defaults to noindex without inventing a hostname", () => {
    expect(seoSettings({})).toEqual({
      origin: undefined,
      indexable: false,
      trailingSlash: false,
    });
  });
  it("requires a real configured HTTPS origin for opt-in indexing", () => {
    expect(() => seoSettings({ POODVIN_ALLOW_INDEXING: "1" })).toThrow();
    for (const url of [
      "https://example.com/path",
      "http://example.com",
      "https://a:b@example.com",
      "https://example.com/?q=test",
    ]) {
      expect(() => seoSettings({ POODVIN_SITE_URL: url })).toThrow();
    }
    expect(
      seoSettings({
        POODVIN_SITE_URL: "https://shop.example.com/",
        POODVIN_ALLOW_INDEXING: "1",
        POODVIN_STATIC: "1",
      }),
    ).toEqual({
      origin: "https://shop.example.com",
      indexable: true,
      trailingSlash: true,
    });
    expect(
      seoSettings({ POODVIN_SITE_URL: "https://shop.example.com/" }).indexable,
    ).toBe(false);
  });
  it("matches the URL shape of each deployment", () => {
    expect(localPath("fa", "", false)).toBe("/fa");
    expect(localPath("en", "product/axis-console", true)).toBe(
      "/en/product/axis-console/",
    );
    expect(localPath("fa", "/shop/", false)).toBe("/fa/shop");
  });
});
