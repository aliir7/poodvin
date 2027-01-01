import { test, expect } from "@playwright/test";

for (const lang of ["fa", "en"] as const) {
  test(`${lang} storefront fits narrow, tablet and desktop layouts`, async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const route of [
        "",
        "shop/",
        "product/axis-console/",
        "login/",
        "cart/",
        "checkout/",
        "account/",
        "about/",
        "contact/",
        "help/",
        "terms/",
      ]) {
        await page.goto(`/${lang}/${route}`);
        await page.evaluate(() => document.fonts.ready);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
          `${lang}/${route} at ${width}px`,
        ).toBeLessThanOrEqual(width + 1);
        await expect(page.locator("main")).toBeVisible();
        await expect(page.locator("html")).toHaveAttribute(
          "dir",
          lang === "fa" ? "rtl" : "ltr",
        );
      }
    }
  });
}
