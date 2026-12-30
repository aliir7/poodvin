import { z } from "zod";
import type {
  CartQuote,
  CheckoutOutcome,
  CheckoutRequest,
  CommerceResult,
  CommerceSessionAdapter,
  CommerceSnapshot,
  PaymentStatus,
  RemoteSessionConfig,
} from "../contracts";
import {
  endpointUrl,
  withinEndpoint,
  paymentRedirect,
  readBoundedJson,
} from "../../lib/security/transport";
import {
  snapshotSchema,
  quoteSchema,
  redirectSchema,
  paymentStatusSchema,
  resultSchema,
  reference,
  errorSchema,
  id,
  quantity,
  couponInput,
  addressInput,
  customerInput,
  checkoutLocale,
} from "./schema";

const unavailable = { ok: false, code: "unavailable" } as const;
const MAX_SESSION_RESPONSE_BYTES = 2 * 1024 * 1024;
const snapshot = (data: z.infer<typeof snapshotSchema>): CommerceSnapshot => ({
  cart: data.cart,
  favorite: data.favorite,
  phone: "",
  orders: [],
});

export function createRemoteSession(
  config: RemoteSessionConfig,
  fetcher: typeof fetch = fetch,
) {
  const base = endpointUrl(config.url);
  // A checkout retry using the same quote and request reuses the idempotency key.
  // The backend must enforce idempotency and single consumption of a quote.
  let attempt: { input: string; key: string } | undefined;
  async function request<T>(
    path: string,
    schema: z.ZodType<T>,
    body?: unknown,
    method = "POST",
    key?: string,
  ): Promise<CommerceResult<T>> {
    try {
      const response = await fetcher(withinEndpoint(base, path), {
        method: body === undefined ? "GET" : method,
        credentials: "include",
        cache: "no-store",
        redirect: "error",
        referrerPolicy: "no-referrer",
        headers: {
          Accept: "application/json",
          "X-Poodvin-Request": "1",
          ...(body === undefined ? {} : { "Content-Type": "application/json" }),
          ...(key ? { "Idempotency-Key": key } : {}),
        },
        signal: AbortSignal.timeout(15_000),
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      });
      // Only a valid explicit application error on 4xx is shown. Never accept success on HTTP errors.
      if (!response.ok && (response.status < 400 || response.status >= 500)) {
        void response.body?.cancel().catch(() => undefined);
        return unavailable;
      }
      const raw = await readBoundedJson(response, MAX_SESSION_RESPONSE_BYTES);
      if (!response.ok) {
        const error = errorSchema.safeParse(raw);
        return error.success ? error.data : unavailable;
      }
      const parsed = resultSchema(schema).safeParse(raw);
      return parsed.success ? parsed.data : unavailable;
    } catch {
      return unavailable;
    }
  }
  async function change(
    path: string,
    body: unknown,
    method = "POST",
  ): Promise<CommerceResult<CommerceSnapshot>> {
    const result = await request(path, snapshotSchema, body, method);
    return result.ok ? { ok: true, value: snapshot(result.value) } : result;
  }
  const adapter = {
    async snapshot() {
      const result = await request("session", snapshotSchema);
      if (!result.ok) throw Error("Session unavailable");
      return snapshot(result.value);
    },
    async addItem(productId: string, variantId: string) {
      if (!id.safeParse(productId).success || !id.safeParse(variantId).success)
        return { ok: false, code: "invalid-product" } as const;
      return change("session/cart/items", { productId, variantId });
    },
    async setQuantity(productId: string, variantId: string, count: number) {
      if (!id.safeParse(productId).success || !id.safeParse(variantId).success)
        return { ok: false, code: "invalid-product" } as const;
      if (!quantity.safeParse(count).success)
        return { ok: false, code: "invalid-quantity" } as const;
      return change(
        "session/cart/items",
        { productId, variantId, quantity: count },
        "PUT",
      );
    },
    async toggleWishlist(productId: string) {
      if (!id.safeParse(productId).success)
        return { ok: false, code: "invalid-product" } as const;
      return change("session/wishlist", { productId });
    },
    async quote(
      coupon = "",
      shippingAddress = "",
    ): Promise<CommerceResult<CartQuote>> {
      const code = couponInput.safeParse(coupon);
      const address = addressInput.safeParse(shippingAddress);
      if (!code.success) return { ok: false, code: "invalid-coupon" };
      if (!address.success) return { ok: false, code: "shipping-required" };
      return request("session/quote", quoteSchema, {
        coupon: code.data,
        shippingAddress: address.data,
      });
    },
    async checkout(
      input: CheckoutRequest,
    ): Promise<CommerceResult<CheckoutOutcome>> {
      if (!reference.safeParse(input.quoteReference).success)
        return { ok: false, code: "quote-expired" };
      const customer = customerInput.safeParse(input.customer);
      const locale = checkoutLocale.safeParse(input.locale);
      const address = addressInput.safeParse(input.shippingAddress ?? "");
      const coupon = couponInput.safeParse(input.coupon ?? "");
      if (!customer.success || !locale.success)
        return { ok: false, code: "invalid-customer" };
      if (!address.success) return { ok: false, code: "shipping-required" };
      if (!coupon.success) return { ok: false, code: "invalid-coupon" };
      const body = {
        customer: customer.data,
        shippingAddress: address.data,
        coupon: coupon.data,
        locale: locale.data,
        quoteReference: input.quoteReference,
      };
      const serialized = JSON.stringify(body);
      if (attempt?.input !== serialized)
        attempt = { input: serialized, key: crypto.randomUUID() };
      const result = await request(
        "session/checkout",
        redirectSchema,
        body,
        "POST",
        attempt.key,
      );
      if (!result.ok) return result;
      const url = paymentRedirect(result.value.url, config.paymentOrigins);
      return url ? { ok: true, value: { ...result.value, url } } : unavailable;
    },
    async paymentStatus(
      paymentReference: string,
    ): Promise<CommerceResult<PaymentStatus>> {
      if (!reference.safeParse(paymentReference).success) return unavailable;
      const result = await request(
        "session/checkout/status?reference=" +
          encodeURIComponent(paymentReference),
        paymentStatusSchema,
      );
      return result.ok && result.value.reference !== paymentReference
        ? unavailable
        : result;
    },
  } satisfies CommerceSessionAdapter & {
    paymentStatus(reference: string): Promise<CommerceResult<PaymentStatus>>;
  };
  return adapter;
}
