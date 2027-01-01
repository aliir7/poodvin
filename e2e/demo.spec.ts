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
  await expect(page).toHaveURL(/\/fa\/account\/?$/);
  await expect(page.getByRole("heading",{name:"حساب کاربری"})).toBeVisible();
});

test("filters follow navigation, bilingual search and reset", async ({
  page,
}) => {
  await page.goto("/fa/shop/");
  const cards = page.locator(".product-card");
  await expect(cards).toHaveCount(8);
  await page.getByLabel("نوع محصول").selectOption("physical");
  await expect(cards).toHaveCount(4);
  await page.locator(".desktop-nav").getByText("بازی دیجیتال").click();
  await expect(page.getByLabel("نوع محصول")).toHaveValue("digital");
  await expect(page.locator('[data-kind="physical"]')).toHaveCount(0);
  const input = page.getByRole("textbox", { name: "جستجو" });
  await input.pressSequentially("neon");
  await expect(cards).toHaveCount(1);
  await page.reload();
  await expect(input).toHaveValue("neon");
  await input.fill("موجود نیست");
  await expect(cards).toHaveCount(0);
  await page.getByRole("button", { name: "پاک کردن فیلترها" }).click();
  await expect(cards).toHaveCount(8);
  await input.fill("كيبورد");
  await expect(cards).toHaveCount(1);
});

test("Persian digits, digital-only order and coupon recovery", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/fa/login/");
  await page.getByLabel("شماره موبایل نمونه").fill("۰۹۱۲۰۰۰۰۰۰۰");
  await page.getByRole("button", { name: "دریافت کد آزمایشی" }).click();
  const otp = page.getByLabel("کد آزمایشی: 123456");
  await otp.fill("۱۱۱۱۱۱");
  await page.getByRole("button", { name: "تأیید کد" }).click();
  await expect(page.locator("main").getByRole("alert")).toBeVisible();
  await otp.fill("١٢٣٤٥٦");
  await page.getByRole("button", { name: "تأیید کد" }).click();
  await expect(page).toHaveURL(/\/fa\/account\/?$/);
  await page.goto("/fa/shop/?kind=digital");
  await page
    .getByRole("button", { name: /افزودن به سبد/ })
    .first()
    .click();
  await expect(page.getByRole("status")).toBeVisible();
  await page.goto("/fa/checkout/");
  await expect(page.getByLabel("شماره موبایل نمونه")).toHaveValue(
    "09120000000",
  );
  await expect(page.locator("textarea")).toHaveCount(0);
  const pay = page.getByRole("button", { name: "پرداخت آزمایشی" });
  await pay.click();
  await expect(page.locator("main").getByRole("alert")).toBeVisible();
  await page.getByLabel(/نام نمونه/).fill("علی");
  const coupon = page.getByRole("textbox",{name:"کد تخفیف (POOD10)"});
  await coupon.fill("FAKE");
  await page.getByRole("button",{name:"اعمال کد"}).click();
  await expect(pay).toBeDisabled();
  await coupon.fill("pood۱۰");
  await page.getByRole("button",{name:"اعمال کد"}).click();
  await expect(page.locator(".total")).toContainText("۷۱۱٬۰۰۰");
  await pay.click();
  const code = await page.locator("code").innerText({ timeout: 4000 });
  await page.getByRole("link", { name: "مشاهده سفارش‌ها" }).click();
  await expect(page.locator(".order code")).toHaveText(code);
  await page.reload();
  await expect(page.locator(".order code")).toHaveText(code);
});

test("mobile product card layout, safe browser storage and wishlist", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto("/fa/");
  const card = page.locator(".product-card").first();
  const platform = await card.locator("small").boundingBox();
  const heart = card.locator(".favorite");
  const button = await heart.boundingBox();
  expect(platform!.x).toBeGreaterThan(button!.x + button!.width);
  await heart.click();
  await page.goto("/fa/wishlist/");
  await expect(page.locator(".product-card")).toHaveCount(1);
  await page.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw Error("blocked");
      },
    }),
  );
  await page.goto("/fa/");
  await expect(page.getByText(/ذخیره‌سازی مرورگر/)).toBeVisible();
  await card.locator(".square-button").click();
  await expect(page.locator(".header-actions b")).toHaveText("1");
});
