import { z } from "zod";
import type { CartLine, Product, Order } from "./contracts";
import { validMobile } from "../lib/input";

const line = z.object({
  productId: z.string(),
  variantId: z.string(),
  quantity: z.number().int().positive(),
});
const order = z.object({
  id: z.string(),
  createdAt: z.iso.datetime(),
  lines: z.array(line),
  total: z.number().int().nonnegative(),
  status: z.literal("paid-demo"),
  codes: z.array(z.object({ name: z.string(), code: z.string() })),
});
export type Saved = {
  cart: CartLine[];
  favorite: string[];
  orders: Order[];
  phone: string;
};
export const empty: Saved = { cart: [], favorite: [], orders: [], phone: "" };
export const storageKey = "poodvin-demo-v1";
export function restoreDemo(raw: string, products: Product[]): Saved {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return empty;
  }
  const result = z
    .object({
      cart: z.array(z.unknown()).catch([]),
      favorite: z.array(z.string()).catch([]),
      orders: z.array(z.unknown()).catch([]),
      phone: z.string().refine(validMobile).catch(""),
    })
    .safeParse(data);
  if (!result.success) return empty;
  const { cart, favorite, orders, phone } = result.data;
  const lines = new Map<string, CartLine>();
  for (const row of cart) {
    const valid = line.safeParse(row);
    if (!valid.success) continue;
    const l = valid.data;
    const product = products.find((p) => p.id === l.productId);
    const stock = product?.variants.find((v) => v.id === l.variantId)?.stock;
    if (!stock) continue;
    const key = JSON.stringify([l.productId, l.variantId]);
    lines.set(key, {
      ...l,
      quantity: Math.min(stock, (lines.get(key)?.quantity ?? 0) + l.quantity),
    });
  }
  return {
    cart: [...lines.values()],
    phone,
    favorite: [...new Set(favorite)].filter((id) =>
      products.some((p) => p.id === id),
    ),
    orders: orders.flatMap((value) => {
      const parsed = order.safeParse(value);
      return parsed.success ? [parsed.data] : [];
    }),
  };
}
