import { test, expect } from "@playwright/test";
test("mixed cart checkout failure then success and digital code", async ({
  page,
}) => {
  await page.goto("/en/");
  await page.getByRole("button", { name: "Add to cart" }).first().click();
  await page.getByRole("button", { name: "Add to cart" }).nth(4).click();
  await page.goto("/en/checkout");
  await page.getByLabel("Sample name").fill("Demo user");
  await page.getByLabel("Sample mobile").fill("09120000000");
  await page.getByLabel("Sample shipping address").fill("Sample address");
  await page.getByLabel("Test gateway result").selectOption("fail");
  await page.getByRole("button", { name: "Simulate payment" }).click();
  await expect(page.getByText("Test payment failed. Try again.")).toContainText(
    "Test payment failed",
  );
  await page.getByLabel("Test gateway result").selectOption("success");
  await page.getByRole("button", { name: "Simulate payment" }).click();
  await expect(
    page.getByRole("heading", { name: "Demo order complete" }),
  ).toBeVisible();
  await expect(page.locator("code")).toContainText("DEMO-");
});
test("mobile RTL navigation and demo OTP", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/fa/");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
  await page.goto("/fa/login");
  await page.getByLabel("شماره موبایل نمونه").fill("09120000000");
  await page.getByRole("button", { name: "دریافت کد آزمایشی" }).click();
  await page.getByLabel("کد آزمایشی: 123456").fill("123456");
  await page.getByRole("button", { name: "تأیید کد" }).click();
  await expect(
    page.getByRole("link", { name: "حساب کاربری", exact: true }).last(),
  ).toBeVisible();
});
