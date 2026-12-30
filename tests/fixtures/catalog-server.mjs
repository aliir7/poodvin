// Isolated local fixture for build/preview smoke tests; never deploy this server.
import { createServer } from "node:http";
const port = Number(process.env.FIXTURE_PORT || 3193);
const key = "ck_poodvin_fixture_not_a_real_secret";
const secret = "cs_poodvin_fixture_not_a_real_secret";
const token = "poodvin_fixture_token_not_a_real_secret";
const name = { fa: "محصول آزمون اتصال", en: "Connected fixture product" };
const category = {
  slug: "fixture-category",
  name: { fa: "دسته آزمون", en: "Fixture category" },
  image: "/images/product-placeholder.svg",
};
const item = {
  id: "fixture",
  slug: "connected-fixture",
  name,
  description:
    process.env.FIXTURE_UNTRUSTED_CONTENT === "1"
      ? {
          fa: name.fa,
          en: "Literal fixture text </script><script>window.__poodvinUnsafe = true</script>",
        }
      : name,
  category: category.slug,
  kind: "physical",
  image: category.image,
  price: 42000,
  stock: 4,
  platform: "PC",
  variants: [
    {
      id: "fixture-v1",
      label: { fa: "استاندارد", en: "Standard" },
      price: 42000,
      stock: 4,
    },
  ],
  purchaseUrl: "https://shop.example/connected-fixture",
};
const capabilities = {
  cart: true,
  checkout: true,
  otpDemo: false,
  wishlist: true,
  reviews: true,
  coupon: true,
  digitalDelivery: true,
};
const page = (items) => ({
  items,
  total: items.length,
  page: 1,
  pageSize: 100,
  pageCount: 1,
});
const server = createServer((req, res) => {
  const url = new URL(req.url, "http://127.0.0.1");
  let body;
  let status = 200;
  if (url.pathname === "/health") body = { ok: true };
  else if (url.pathname.startsWith("/rest/")) {
    if (req.headers.authorization !== `Bearer ${token}`) status = 401;
    else if (url.pathname === "/rest/products") body = page([item]);
    else if (url.pathname === "/rest/categories") body = page([category]);
    else if (url.pathname === "/rest/capabilities") body = capabilities;
    else status = 404;
  } else if (url.pathname.startsWith("/wp-json/wc/v3/")) {
    if (
      req.headers.authorization !==
      `Basic ${Buffer.from(key + ":" + secret).toString("base64")}`
    )
      status = 401;
    else if (url.pathname.endsWith("/products"))
      body = [
        {
          id: 29,
          slug: "connected-fixture",
          name: name.en,
          description: "<p>Connected fixture product</p>",
          short_description: "",
          type: "simple",
          status: "publish",
          catalog_visibility: "visible",
          permalink: "https://shop.example/product/fixture",
          categories: [{ id: 1, slug: category.slug }],
          images: [],
          variations: [],
          price: "420000",
          stock_status: "instock",
          purchasable: true,
          stock_quantity: 4,
          manage_stock: true,
          virtual: false,
          downloadable: false,
        },
      ];
    else if (url.pathname.endsWith("/products/categories"))
      body = [{ slug: category.slug, name: category.name.en, image: null }];
    else if (url.pathname.endsWith("/settings/general/woocommerce_currency"))
      body = { value: "IRR" };
    else status = 404;
  } else status = 404;
  res.writeHead(status, {
    "Content-Type": "application/json",
    "X-WP-TotalPages": "1",
  });
  res.end(JSON.stringify(body ?? { error: "fixture request rejected" }));
});
server.listen(port, "127.0.0.1", () =>
  console.log("Catalog fixture ready:", port),
);
