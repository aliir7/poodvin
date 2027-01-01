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
