import { z } from "zod";
import { capabilitySchema, integer } from "../adapters/remote/schema";
import type { CommerceErrorCode } from "../contracts";
import { normalizeMobile, validMobile } from "../../lib/input";
export const id = z.string().min(1).max(200);
export const reference = z
  .string()
  .min(1)
  .max(200)
  .regex(/^[A-Za-z0-9_-]+$/);
const line = z.object({
  productId: id,
  variantId: id,
  quantity: integer.min(1).max(9999),
});
export const snapshotSchema = z
  .object({
    cart: z.array(line).max(200),
    favorite: z.array(id).max(1000),
  })
  .refine(
    (s) =>
      new Set(s.cart.map((l) => JSON.stringify([l.productId, l.variantId])))
        .size === s.cart.length &&
      new Set(s.favorite).size === s.favorite.length,
  );
export const quoteSchema = z
  .object({
    subtotal: integer,
    discount: integer,
    shipping: integer,
    total: integer,
    shippingRequired: z.boolean(),
    currency: z.literal("IRT"),
    couponStatus: z.enum(["none", "applied", "invalid"]),
    reference,
    checkoutReady: z.boolean(),
  })
  .refine(
    (q) =>
      q.discount <= q.subtotal &&
      Number.isSafeInteger(q.subtotal - q.discount + q.shipping) &&
      q.total === q.subtotal - q.discount + q.shipping &&
      !(q.checkoutReady && q.couponStatus === "invalid"),
  );
// These limits mirror the storefront fields. The backend must enforce its own
// validation, authorization, inventory and quote binding.
export const quantity = integer.max(9999);
export const couponInput = z
  .string()
  .max(100)
  .transform((v) => v.trim());
export const addressInput = z
  .string()
  .max(1000)
  .transform((v) => v.trim());
export const customerInput = z.object({
  name: z
    .string()
    .max(200)
    .transform((v) => v.trim())
    .refine((v) => v.length >= 2),
  phone: z.string().max(20).refine(validMobile).transform(normalizeMobile),
});
export const checkoutLocale = z.enum(["fa", "en"]);
export const redirectSchema = z.object({
  kind: z.literal("redirect"),
  url: z.string().max(4096),
  reference,
});
export const paymentStatusSchema = z.object({
  reference,
  status: z.enum(["pending", "paid", "failed", "cancelled"]),
});
export const gatewayCapabilitiesSchema = capabilitySchema.extend({
  sessionVersion: z.literal(1),
});
const publicErrors = [
  "invalid-product",
  "invalid-quantity",
  "stock-limit",
  "invalid-cart",
  "empty-cart",
  "invalid-coupon",
  "invalid-customer",
  "shipping-required",
  "quote-expired",
  "payment-failed",
  "unsupported",
  "unavailable",
] as const satisfies readonly CommerceErrorCode[];
export const errorSchema = z.object({
  ok: z.literal(false),
  code: z.enum(publicErrors),
});
export const resultSchema = <T>(schema: z.ZodType<T>) =>
  z.discriminatedUnion("ok", [
    z.object({ ok: z.literal(true), value: schema }),
    errorSchema,
  ]);
