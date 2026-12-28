export type Locale = "fa" | "en";
export type Localized = Record<Locale, string>;
export type ProductKind = "physical" | "digital";
export interface Variant {
  id: string;
  label: Localized;
  price: number;
  stock: number;
}
export interface Product {
  id: string;
  slug: string;
  name: Localized;
  description: Localized;
  category: string;
  edition?: "deluxe";
  kind: ProductKind;
  image: string;
  price: number;
  stock: number;
  platform: string;
  variants: Variant[];
}
export interface Category {
  slug: string;
  name: Localized;
  image: string;
}
export interface CartLine {
  productId: string;
  variantId: string;
  quantity: number;
}
export interface Order {
  id: string;
  lines: CartLine[];
  total: number;
  status: "paid-demo";
  codes: { name: string; code: string }[];
  createdAt: string;
}
export interface Capabilities {
  cart: boolean;
  checkout: boolean;
  otpDemo: boolean;
  wishlist: boolean;
  reviews: boolean;
  coupon: boolean;
  digitalDelivery: boolean;
}
export interface CommerceAdapter {
  capabilities: Capabilities;
  products(): Promise<Product[]>;
  categories(): Promise<Category[]>;
  product(slug: string): Promise<Product | undefined>;
}
