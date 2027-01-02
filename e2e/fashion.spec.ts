import { test, expect } from "@playwright/test";
test.beforeEach(async({page})=>{
 await page.goto("/en/");
 test.skip(await page.locator("html").getAttribute("data-theme")!=="fashion","Fashion build only");
});
test("Fashion: slide, filter, responsive navigation and persistent dark mode",async({page})=>{
 await expect(page.getByRole("heading",{level:1})).toHaveText("Style, in your own words");
 await page.getByRole("button",{name:"Next slide"}).click();
 await expect(page.getByRole("heading",{level:1})).toHaveText("Quiet confidence");
 await page.getByRole("button",{name:"Dark mode"}).click();
 const mode=await page.locator("html").getAttribute("data-mode");
 await page.reload();await expect(page.locator("html")).toHaveAttribute("data-mode",mode!);
 await page.setViewportSize({width:390,height:844});
 await expect(page.getByRole("navigation",{name:"Mobile navigation"}).getByRole("link")).toHaveCount(4);
 await expect(page.locator(".header-wishlist")).toHaveCount(0);
 await page.goto("/en/shop");
 await page.getByRole("button",{name:"Filters"}).click();
 await page.getByLabel("Size",{exact:true}).selectOption("M");
 await page.getByLabel("Color",{exact:true}).selectOption("burgundy");
 await expect(page.locator(".catalog-grid .product-card").first()).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test("Fashion: variant selection, gallery, wishlist and cart",async({page})=>{
 await page.goto("/en/product/ava-linen-coat");
 await page.getByRole("button",{name:"Image 2"}).click();
 await expect(page.getByRole("button",{name:"Image 2"})).toHaveAttribute("aria-pressed","true");
 await page.getByRole("button",{name:"Burgundy",exact:true}).click();
 await page.getByRole("button",{name:"XL · Sold out",exact:true}).click();
 await expect(page.getByRole("button",{name:"Add to cart",exact:true})).toBeDisabled();
 await page.getByRole("button",{name:"M",exact:true}).click();
 await page.getByRole("button",{name:"Wishlist",exact:true}).click();
 await page.getByRole("button",{name:"Add to cart",exact:true}).click();
 await page.goto("/en/cart");
 await expect(page.getByText("Burgundy / M")).toBeVisible();
});
