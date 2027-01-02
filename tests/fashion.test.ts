import { describe, expect, it } from "vitest";
import { fashionAdapter, fashionProducts } from "../src/commerce/adapters/fashion-demo";
import { demoAdapter } from "../src/commerce/adapters/demo";
import { queryProducts } from "../src/commerce/catalog";
import { createDemoSession } from "../src/commerce/adapters/demo-session";
import { productSchema } from "../src/commerce/adapters/remote/schema";
import { resolveTheme, themeStorageKey } from "../src/config/theme";
import { existsSync } from "node:fs";
describe("Fashion demo",()=>{
 it("keeps the default Gaming catalog and browser keys",async()=>{
  expect(resolveTheme()).toBe("gaming");expect(resolveTheme("fashion")).toBe("fashion");
  expect(()=>resolveTheme("other")).toThrow();
  expect(themeStorageKey("poodvin-demo-v1","gaming")).toBe("poodvin-demo-v1");
  expect(themeStorageKey("poodvin-demo-v1","fashion")).not.toBe(themeStorageKey("poodvin-demo-v1","gaming"));
  expect((await demoAdapter.products()).some(p=>p.kind==="digital")).toBe(true);
  expect(fashionAdapter.capabilities.digitalDelivery).toBe(false);
 });
 it("uses normalized, local, independent products and imagery",async()=>{
  expect((await fashionAdapter.categories()).map(c=>c.slug)).toEqual(["women","men","accessories"]);
  expect(fashionProducts.length).toBeGreaterThan(8);
  for(const p of fashionProducts){expect(productSchema.safeParse(p).success).toBe(true);expect(p.kind).toBe("physical"); for(const image of p.gallery??[])expect(existsSync("public"+image)).toBe(true);}
 });
 it("applies size, color, price and stock on the same variant",()=>{
  const query={size:"M",color:"burgundy",minPrice:5000000,maxPrice:9000000};
  const result=queryProducts(fashionProducts,query);
  expect(result.items.length).toBeGreaterThan(0);
  expect(result.items.every(p=>p.variants.some(v=>v.size===query.size&&v.color?.id===query.color&&v.stock>0&&v.price>=query.minPrice&&v.price<=query.maxPrice))).toBe(true);
  expect(queryProducts(fashionProducts,{size:"unknown"}).total).toBe(0);
 });
 it("keeps distinct variants and rejects unavailable stock; no digital codes on checkout",()=>{
  const p=fashionProducts[0], s=createDemoSession(fashionProducts);
  const a=p.variants[0],b=p.variants[1], unavailable=p.variants.find(v=>!v.stock)!;
  expect(s.addItem(p.id,a.id).ok).toBe(true);expect(s.addItem(p.id,b.id).ok).toBe(true);
  expect(s.addItem(p.id,unavailable.id).ok).toBe(false);
  expect(s.snapshot().cart).toHaveLength(2);
  const request={customer:{name:"Demo User",phone:"09120000000"},shippingAddress:"Sample address",locale:"en" as const,coupon:"POOD10"};
  expect(s.checkout(request,"fail").ok).toBe(false);expect(s.snapshot().cart).toHaveLength(2);
  const paid=s.checkout(request,"success");expect(paid.ok).toBe(true);
  expect(s.snapshot().orders[0].codes).toEqual([]);expect(s.snapshot().cart).toHaveLength(0);
 });
});
