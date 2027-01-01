import { expect, test } from "@playwright/test";
test("skip link and mobile menu keyboard navigation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en/");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to content" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  const menu = page.locator(".menu-button");
  await menu.focus();
  await page.keyboard.press("Enter");
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  const dialog = page.getByRole("dialog", { name: "Main menu" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button",{name:"Close menu"})).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(dialog.getByRole("textbox",{name:"Search store"})).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
});

test("OTP validation exposes errors to the focused input", async ({ page }) => {
  await page.goto("/en/login/");
  const mobile = page.getByLabel("Sample mobile");
  await mobile.fill("123");
  await page.getByRole("button", { name: "Get demo code" }).click();
  await expect(mobile).toHaveAttribute("aria-invalid", "true");
  await expect(mobile).toHaveAttribute("aria-describedby", "login-error");
  await expect(page.locator("#login-error")).toBeVisible();
});

test("minimal mobile drawer stays usable at narrow widths in both directions", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const lang of ["fa", "en"] as const) {
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 740 });
      await page.goto(`/${lang}/shop/`);
      const trigger = page.locator(".menu-button");
      await trigger.click();
      const dialog = page.locator("#mobile-menu");
      await expect(dialog).toBeVisible();
      await expect(dialog.locator(".drawer-categories img")).toHaveCount(0);
      await expect(dialog.locator(".drawer-links a[aria-current=page]")).toHaveAttribute("href", `/${lang}/shop`);
      await expect(dialog.locator(".drawer-categories a")).toHaveCount(3);
      await expect(dialog.locator(".drawer-support a")).toHaveCount(4);
      const dims = await dialog.evaluate((el) => ({
        width: el.clientWidth,
        scroll: el.scrollWidth,
        rect: el.getBoundingClientRect().toJSON(),
      }));
      expect(dims.scroll).toBeLessThanOrEqual(dims.width + 1);
      expect(dims.rect.width).toBeLessThanOrEqual(width);
      expect(lang === "fa" ? Math.abs(dims.rect.right - width) : Math.abs(dims.rect.left)).toBeLessThanOrEqual(1);
      await page.keyboard.press("Escape");
      await expect(trigger).toBeFocused();
    }
  }
});
