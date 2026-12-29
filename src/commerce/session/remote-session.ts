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
import { normalizeMobile } from "../../lib/input";
import {
  snapshotSchema,
  quoteSchema,
  redirectSchema,
  paymentStatusSchema,
  resultSchema,
  reference,
  errorSchema,
} from "./schema";

const unavailable = { ok: false, code: "unavailable" } as const;
function validGatewayUrl(value: string) {
  try {
    const url = new URL(value);
    return (
      !url.username &&
      !url.password &&
      (url.protocol === "https:" ||
        (url.protocol === "http:" &&
          ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)))
    );
  } catch {
    return false;
  }
}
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
  const base = new URL(config.url);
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
      const response = await fetcher(new URL(path, base), {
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
      const raw: unknown = await response.json();
      if (!response.ok) {
        if (response.status < 400 || response.status >= 500) return unavailable;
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
    addItem: (productId: string, variantId: string) =>
      change("session/cart/items", { productId, variantId }),
    setQuantity: (productId: string, variantId: string, quantity: number) =>
      change("session/cart/items", { productId, variantId, quantity }, "PUT"),
    toggleWishlist: (productId: string) =>
      change("session/wishlist", { productId }),
    quote: (
      coupon = "",
      shippingAddress = "",
    ): Promise<CommerceResult<CartQuote>> =>
      request("session/quote", quoteSchema, { coupon, shippingAddress }),
    async checkout(
      input: CheckoutRequest,
    ): Promise<CommerceResult<CheckoutOutcome>> {
      if (!reference.safeParse(input.quoteReference).success)
        return { ok: false, code: "quote-expired" };
      const body = {
        customer: {
          name: input.customer.name.trim(),
          phone: normalizeMobile(input.customer.phone),
        },
        shippingAddress: input.shippingAddress?.trim() ?? "",
        coupon: input.coupon?.trim() ?? "",
        locale: input.locale,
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
      if (
        !validGatewayUrl(result.value.url) ||
        !config.paymentOrigins.includes(new URL(result.value.url).origin)
      )
        return unavailable;
      return result;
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
