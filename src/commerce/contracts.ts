export type Locale = "fa" | "en";
export type Localized = Record<Locale, string>;
export type ProductKind = "physical" | "digital";
export interface ColorOption { id: string; label: Localized; hex: string }
export interface Variant {
  id: string;
  label: Localized;
  price: number;
  stock: number;
  size?: string;
  color?: ColorOption;
  image?: string;
}
export interface Product {
  id: string;
  slug: string;
  name: Localized;
  description: Localized;
  category: string;
  categorySlugs?: string[];
  purchaseUrl?: string;
  edition?: "deluxe";
  kind: ProductKind;
  image: string;
  gallery?: string[];
  material?: Localized;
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
  status: "paid-demo" | "pending" | "paid" | "failed" | "cancelled";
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
export type CommerceProvider = "demo" | "woocommerce" | "rest";
export interface CommerceAdapter {
  provider: CommerceProvider;
  capabilities: Capabilities;
  // Full published catalog for build-time route generation.
  products(): Promise<Product[]>;
  listProducts(query?: ProductQuery): Promise<Page<Product>>;
  listReviews?(productId: string, page?: number): Promise<Page<Review>>;
  categories(): Promise<Category[]>;
  product(slug: string): Promise<Product | undefined>;
}

export type ProductSort = "featured" | "low" | "high";
export interface ProductQuery {
  q?: string;
  category?: string;
  kind?: ProductKind;
  platform?: string;
  size?: string;
  color?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: ProductSort;
  page?: number;
  pageSize?: number;
}
export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
}
export interface Customer {
  name: string;
  phone: string;
}
export interface CheckoutRequest {
  customer: Customer;
  shippingAddress?: string;
  coupon?: string;
  locale: Locale;
  quoteReference?: string;
}
export interface CartQuote {
  subtotal: number;
  discount: number;
  shipping: number;
  shippingRequired: boolean;
  total: number;
  currency: "IRT";
  couponStatus: "none" | "applied" | "invalid";
  reference?: string;
  // Remote quotes must explicitly state whether they are ready for checkout.
  checkoutReady?: boolean;
}
export interface Review {
  id: string;
  productId: string;
  author: string;
  rating: number;
  comment: string;
  createdAt: string;
}
export interface CommerceSnapshot {
  cart: CartLine[];
  favorite: string[];
  orders: Order[];
  phone: string;
}
export type CommerceErrorCode =
  | "not-ready"
  | "invalid-product"
  | "invalid-quantity"
  | "stock-limit"
  | "invalid-cart"
  | "empty-cart"
  | "invalid-coupon"
  | "invalid-customer"
  | "shipping-required"
  | "quote-expired"
  | "payment-failed"
  | "invalid-otp"
  | "unsupported"
  | "unavailable";
export type CommerceResult<T> =
  { ok: true; value: T } | { ok: false; code: CommerceErrorCode };

export type CheckoutOutcome =
  | { kind: "demo-complete"; order: Order }
  | { kind: "redirect"; url: string; reference: string };

// The real adapter owns secure session state and returns authoritative snapshots.
// Demo operations are synchronous; remote implementations may return promises.
type Awaitable<T> = T | Promise<T>;
export interface CommerceSessionAdapter {
  snapshot(): Awaitable<CommerceSnapshot>;
  addItem(
    productId: string,
    variantId: string,
  ): Awaitable<CommerceResult<CommerceSnapshot>>;
  setQuantity(
    productId: string,
    variantId: string,
    quantity: number,
  ): Awaitable<CommerceResult<CommerceSnapshot>>;
  toggleWishlist(
    productId: string,
  ): Awaitable<CommerceResult<CommerceSnapshot>>;
  quote(
    coupon?: string,
    shippingAddress?: string,
  ): Awaitable<CommerceResult<CartQuote>>;
  checkout(
    request: CheckoutRequest,
  ): Awaitable<CommerceResult<CheckoutOutcome>>;
  requestOtp?(phone: string): Awaitable<CommerceResult<{ phone: string }>>;
  verifyOtp?(
    phone: string,
    code: string,
  ): Awaitable<CommerceResult<CommerceSnapshot>>;
  logout?(): Awaitable<CommerceResult<CommerceSnapshot>>;
}

export interface RemoteSessionConfig {
  url: string;
  paymentOrigins: string[];
}
export interface PaymentStatus {
  reference: string;
  status: "pending" | "paid" | "failed" | "cancelled";
}
