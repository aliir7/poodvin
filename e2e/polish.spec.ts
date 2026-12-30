import { test, expect } from "@playwright/test";

for (const lang of ["fa", "en"] as const) {
  test(`${lang} mobile filters stay compact and retain applied selections`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/${lang}/shop/`);
    const toggle = page.locator(".filter-toggle");
    const kind = page.getByLabel(lang === "fa" ? "نوع محصول" : "Product type");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(kind).toBeHidden();
    await expect(page.locator(".search-field input")).toBeVisible();
    await toggle.focus();
    await page.keyboard.press("Enter");
    await expect(kind).toBeVisible();
    await kind.selectOption("digital");
    await expect(page.locator(".product-card")).toHaveCount(4);
    await toggle.click();
    await expect(kind).toBeHidden();
    await expect(toggle.locator(".filter-count")).toHaveText(
      lang === "fa" ? "۱" : "1",
    );
    await page.reload();
    await expect(toggle.locator(".filter-count")).toBeVisible();
    await expect(page.locator(".product-card")).toHaveCount(4);
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(toggle).toBeHidden();
    await expect(kind).toHaveValue("digital");
    await expect(kind).toBeVisible();
  });
}

test("cart badge and account navigation are consistent on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/en/shop/");
  await page
    .getByRole("button", { name: /Add to cart/ })
    .first()
    .click();
  await expect(
    page.locator(".header-actions").getByRole("link", { name: "Cart · 1" }),
  ).toBeVisible();
  const mobile = page.locator(".bottom-nav");
  await expect(mobile.getByRole("link", { name: "1 Cart" })).toBeVisible();
  await mobile.getByRole("link", { name: "1 Cart" }).click();
  await expect(mobile.getByRole("link", { name: "1 Cart" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await page.goto("/en/login/");
  await expect(mobile.getByRole("link", { name: "Account" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  const phone = page.getByLabel("Sample mobile");
  await phone.fill("123");
  await page.getByRole("button", { name: "Get demo code" }).click();
  await expect(phone).toBeFocused();
  await phone.fill("09120000000");
  await page.getByRole("button", { name: "Get demo code" }).click();
  await expect(page.getByLabel("Demo code: 123456")).toBeFocused();
  await page.getByRole("button", { name: "Change number" }).click();
  await expect(phone).toBeFocused();
});
