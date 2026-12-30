import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";

test("production security headers preserve storefront hydration", async ({
  page,
}) => {
  const staticProfile = process.env.POODVIN_STATIC === "1";
  // A generic static host does not read _headers. Always verify the exported
  // config; verify the actual HTTP policy when served by a compatible host.
  if (staticProfile) {
    const headers = readFileSync("out/_headers", "utf8");
    expect(headers).toContain("Content-Security-Policy:");
    expect(headers).toContain("X-Frame-Options: DENY");
    expect(headers).toContain("connect-src 'self'");
  }
  await page.addInitScript(() => {
    const target = window as Window & { policyViolations?: string[] };
    target.policyViolations = [];
    document.addEventListener("securitypolicyviolation", (event) =>
      target.policyViolations?.push(event.violatedDirective),
    );
  });
  const response = await page.goto("/en/");
  expect(response?.ok()).toBe(true);
  const headers = response!.headers();
  if (!staticProfile || process.env.TEST_SECURITY_HEADERS === "1") {
    expect(headers["content-security-policy"]).toContain(
      "frame-ancestors 'none'",
    );
    expect(headers["content-security-policy"]).toContain("object-src 'none'");
    expect(headers["content-security-policy"]).not.toContain("unsafe-eval");
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["referrer-policy"]).toBe("no-referrer");
    expect(headers["x-powered-by"]).toBeUndefined();
  }
  await page.getByRole("button", { name: "Add to cart" }).first().click();
  await expect(page.getByText("Cart updated")).toBeVisible();
  expect(
    await page.evaluate(
      () =>
        (window as Window & { policyViolations?: string[] }).policyViolations,
    ),
  ).toEqual([]);
});

test("unknown locales and product routes do not resolve to a storefront", async ({
  request,
}) => {
  expect((await request.get("/xx/")).status()).toBe(404);
  expect((await request.get("/en/product/does-not-exist/")).status()).toBe(404);
});
