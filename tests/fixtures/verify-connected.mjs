// Run against a built and served connected profile; no test-only path in app code.
import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
const base = process.env.TEST_BASE_URL || "http://127.0.0.1:3102";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
});
try {
  const page = await browser.newPage();
  await page.addInitScript(() =>
    localStorage.setItem(
      "poodvin-demo-v1",
      JSON.stringify({
        phone: "09120000000",
        orders: [],
        cart: [],
        favorite: [],
      }),
    ),
  );
  await page.goto(base + "/en/product/connected-fixture/");
  await page
    .getByRole("heading", { name: "Connected fixture product", exact: true })
    .waitFor();
  assert.equal(
    await page.getByRole("button", { name: "Add to cart" }).count(),
    0,
  );
  assert.equal(
    await page.getByRole("link", { name: "Account", exact: true }).count(),
    0,
  );
  assert.equal(
    await page.getByRole("link", { name: "Cart", exact: true }).count(),
    0,
  );
  assert.equal(
    await page
      .getByText("Price and availability at catalog build time")
      .count(),
    1,
  );
  await page.goto(base + "/en/");
  await page
    .getByRole("heading", { name: "Connected fixture product", exact: true })
    .waitFor();
  assert.equal(await page.getByText("NOVA WIRELESS").count(), 0);
  await page.goto(base + "/en/checkout/");
  assert.equal(await page.getByText("This feature is unavailable.").count(), 1);
  await page.goto(base + "/en/category/fixture-category/");
  await page
    .getByRole("heading", { name: "Fixture category", exact: true })
    .waitFor();
  await page
    .getByRole("heading", { name: "Connected fixture product", exact: true })
    .waitFor();
  console.log("Connected catalog smoke test passed.");
} finally {
  await browser.close();
}
