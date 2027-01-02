import { z } from "zod";
export const placeholder = "/images/product-placeholder.svg";
export const integer = z
  .number()
  .int()
  .nonnegative()
  .max(Number.MAX_SAFE_INTEGER);
const identifier = z.string().min(1).max(200);
export const slug = z
  .string()
  .min(1)
  .max(200)
  .regex(/^[\p{L}\p{N}\p{M}_-]+$/u);
const localized = z.object({
  fa: z.string().max(20_000),
  en: z.string().max(20_000),
});
export function safeUrl(value: string) {
  try {
    if (!/^https:\/\//i.test(value) || /[\u0000-\u0020\u007f\\]/.test(value))
      return false;
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}
const image = z
  .string()
  .max(2048)
  .refine(
    (v) =>
      safeUrl(v) ||
      /^\/images\/[a-zA-Z0-9_/-]+\.(?:webp|png|jpg|jpeg|svg|avif)$/i.test(v),
  );
const variant = z.object({
  id: identifier,
  label: localized,
  price: integer,
  stock: integer,
  size: z.string().min(1).max(50).optional(),
  color: z.object({ id: identifier, label: localized, hex: z.string().regex(/^#[0-9a-fA-F]{6}$/) }).optional(),
  image: image.optional(),
});
const unique = (values: string[]) => new Set(values).size === values.length;
export const productSchema = z
  .object({
    id: identifier,
    slug,
    name: localized,
    description: localized,
    category: z.union([slug, z.literal("")]),
    categorySlugs: z.array(slug).max(100).optional(),
    edition: z.literal("deluxe").optional(),
    kind: z.enum(["physical", "digital"]),
    image,
    gallery: z.array(image).max(20).optional(),
    material: localized.optional(),
    price: integer,
    stock: integer,
    platform: z.string().max(200),
    variants: z.array(variant).min(1).max(1000),
    purchaseUrl: z.string().max(2048).refine(safeUrl).optional(),
  })
  .refine((p) => unique(p.variants.map((v) => v.id)), "Duplicate variants");
export const categorySchema = z.object({ slug, name: localized, image });
export const pageSchema = <T>(item: z.ZodType<T>) =>
  z.object({
    items: z.array(item).max(100),
    total: integer,
    page: integer.min(1),
    pageSize: integer.min(1).max(100),
    pageCount: integer,
  });
export const capabilitySchema = z.object({
  cart: z.boolean(),
  checkout: z.boolean(),
  otpDemo: z.boolean(),
  wishlist: z.boolean(),
  reviews: z.boolean(),
  coupon: z.boolean(),
  digitalDelivery: z.boolean(),
});
