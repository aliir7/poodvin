import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
const base = process.env.TEST_BASE_URL || "http://127.0.0.1:3102";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
});
try {
  const page = await browser.newPage();
  const intercepted = [];
  page.on("request", (r) => {
    if (r.url().includes(":3194/session"))
      intercepted.push({
        url: r.url(),
        authorization: r.headers().authorization,
        key: r.headers()["idempotency-key"],
        data: r.postData(),
      });
  });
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
  // Simulate an interrupted session handshake before the fixture ever sees it.
  let failFirst = true;
  await page.route("**/session", async (route) => {
    if (failFirst && route.request().method() === "GET") {
      failFirst = false;
      await route.abort();
    } else await route.continue();
  });
  const productResponse = await page.goto(
    base + "/en/product/connected-fixture/",
  );
  if (process.env.TEST_SECURITY_HEADERS === "1") {
    const policy = productResponse.headers()["content-security-policy"];
    assert(policy.includes("connect-src 'self' http://127.0.0.1:3194"));
    assert(!policy.includes(":3193"));
    // The local catalog port is deliberately not allowed by the browser policy.
    const blocked = await page.evaluate(async () => {
      const violation = new Promise((resolve) => {
        const listener = (event) => {
          if (
            event.violatedDirective === "connect-src" &&
            event.blockedURI.includes(":3193")
          ) {
            document.removeEventListener("securitypolicyviolation", listener);
            resolve(true);
          }
        };
        document.addEventListener("securitypolicyviolation", listener);
        setTimeout(() => {
          document.removeEventListener("securitypolicyviolation", listener);
          resolve(false);
        }, 1000);
      });
      // Only a local, isolated fixture. No merchant data or credentials.
      await fetch("http://127.0.0.1:3193/health").catch(() => undefined);
      return violation;
    });
    assert.equal(blocked, true, "Browser must block direct catalog API access");
  }
  if (process.env.TEST_UNTRUSTED_CONTENT === "1") {
    const data = (
      await page.locator('script[type="application/ld+json"]').allTextContents()
    ).map((text) => JSON.parse(text));
    const product = data.find((value) => value["@type"] === "Product");
    assert(product.description.includes("</script><script>"));
    assert.equal(await page.evaluate(() => window.__poodvinUnsafe), undefined);
  }
  await page.getByText("Could not connect to the store. Try again.").waitFor();
  await page.getByRole("button", { name: "Retry connection" }).click();

  await page.getByRole("button", { name: "Add to cart", exact: true }).click();
  await page.getByText("Cart updated").waitFor();
  const heart = page.getByRole("button", { name: "Wishlist", exact: true });
  await heart.click();
  await page
    .locator("button[aria-label=Wishlist][aria-pressed=true]")
    .waitFor();
  await page.goto(base + "/en/wishlist/");
  await page
    .getByRole("heading", { name: "Connected fixture product" })
    .waitFor();
  await page.goto(base + "/en/cart/");
  await page.getByRole("heading", { name: "Shopping cart" }).waitFor();
  await page.locator(".cart-line").waitFor();
  await page.getByText("45,000", { exact: false }).first().waitFor();
  await page.getByRole("button", { name: "Increase quantity" }).click();
  await page.getByText("90,000", { exact: false }).first().waitFor();
  await page.reload();
  await page.locator(".cart-line").waitFor();
  assert.equal(await page.locator(".quantity span").innerText(), "2");
  assert.equal(
    await page.getByRole("link", { name: "Account", exact: true }).count(),
    0,
  );
  await page.goto(base + "/en/checkout/");
  await page.getByLabel("Full name").fill("Fixture customer");
  await page.getByLabel("Mobile number").fill("۰۹۱۲۰۰۰۰۰۰۰");
  await page.getByLabel("Shipping address").fill("Fixture address");
  await page.getByLabel("Coupon").fill("INVALID");
  await page.getByRole("button",{name:"Apply code"}).click();
  await page.getByText("Invalid coupon. Correct or remove it.").waitFor();
  await page.getByLabel("Coupon").fill("RETRY5");
  await page.getByRole("button",{name:"Apply code"}).click();
  await page.getByText("Discount applied", { exact: true }).waitFor();
  await page.getByText("86,000", { exact: false }).first().waitFor();
  assert.equal(await page.getByLabel("Test gateway result").count(), 0);
  await page
    .getByRole("button", { name: "Continue to payment", exact: true })
    .click();
  await page
    .getByText(
      "Payment initiation is uncertain. Retry without changing your details.",
    )
    .waitFor();
  assert.equal(await page.getByLabel("Coupon").getAttribute("readonly"), "");
  // Deliberately wait longer than a quote debounce, then retry with the exact key.
  await page.waitForTimeout(300);
  await page
    .getByRole("button", { name: "Continue to payment", exact: true })
    .click();
  await page.getByRole("heading", { name: "Fixture gateway" }).waitFor();
  const paymentUrl = page.url();
  await page.getByRole("link", { name: "Return without confirmation" }).click();
  await page.getByText("Payment is awaiting confirmation.").waitFor();
  assert.equal(
    await page.getByText("Payment confirmed by the store.").count(),
    0,
  );
  await page.goto(paymentUrl);
  await page.getByRole("button", { name: "Confirm simulated payment" }).click();
  await page.getByText("Payment confirmed by the store.").waitFor();
  const paidReference = new URL(page.url()).searchParams.get("reference");
  await page.goto(
    base +
      "/en/payment-result/?reference=" +
      paidReference +
      "&reference=fake&status=paid",
  );
  await page.getByText("Payment reference is missing.").waitFor();
  assert.equal(
    await page.getByText("Payment confirmed by the store.").count(),
    0,
  );
  const stranger = await browser.newPage();
  await stranger.goto(
    base + "/en/payment-result/?reference=" + paidReference + "&status=paid",
  );
  await stranger.getByText("Payment status could not be verified.").waitFor();
  await stranger.close();
  await page.goto(base + "/en/cart/");
  await page.getByText("Your cart is empty").waitFor();
  assert.equal(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("poodvin-demo-v1")).phone,
    ),
    "09120000000",
  );
  await page.goto(base + "/en/payment-result/?reference=fake&status=paid");
  await page.getByText("Payment status could not be verified.").waitFor();
  assert(intercepted.every((r) => !r.authorization));
  const attempts = intercepted.filter((r) =>
    r.url.endsWith("/session/checkout"),
  );
  assert.equal(attempts.length, 2);
  assert(attempts[0].key);
  assert.equal(attempts[0].key, attempts[1].key);
  assert.equal(attempts[0].data, attempts[1].data);
  const checkout = attempts[0];
  assert(checkout);
  assert(!("payment" in JSON.parse(checkout.data)));
  assert.equal(JSON.parse(checkout.data).customer.phone, "09120000000");
  console.log(
    "Connected session smoke passed (live quote, session cart, checkout redirect, idempotent retry, pending/paid, unauthorized and forged reference rejected).",
  );
} finally {
  await browser.close();
}
