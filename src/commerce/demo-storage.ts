import { z } from "zod";
import type { CartLine, Product, CommerceSnapshot } from "./contracts";
import { normalizeMobile, validMobile } from "../lib/input";

const line = z.object({
  productId: z.string().min(1).max(200),
  variantId: z.string().min(1).max(200),
  quantity: z.number().int().positive().max(9999),
});
const demoCode = z.string().regex(/^DEMO-[0-9A-F]{10}$/);
const order = z.object({
  id: demoCode,
  createdAt: z.iso.datetime(),
  lines: z.array(line).max(200),
  total: z.number().int().nonnegative(),
  status: z.literal("paid-demo"),
  codes: z
    .array(z.object({ name: z.string().max(200), code: demoCode }))
    .max(5000),
});
export type Saved = CommerceSnapshot;
import { empty } from "./demo-state";
export { empty, storageKey } from "./demo-state";
export function restoreDemo(raw: string, products: Product[]): Saved {
  // A manipulated or oversized local snapshot is never treated as identity or payment proof.
  if (raw.length > 2 * 1024 * 1024) return empty;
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
      phone: z
        .string()
        .max(20)
        .refine(validMobile)
        .transform(normalizeMobile)
        .catch(""),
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
