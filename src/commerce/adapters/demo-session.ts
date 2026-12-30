import type {
  CartLine,
  CartQuote,
  CheckoutRequest,
  CommerceResult,
  CommerceSessionAdapter,
  CommerceSnapshot,
  Order,
  Product,
} from "../contracts";
import { isCouponValid, totals } from "./demo-pricing";
import { empty } from "../demo-state";
import { normalizeDigits, normalizeMobile, validMobile } from "../../lib/input";
import { DEMO_OTP, type DemoPayment } from "../../config/demo";

export function quoteDemo(
  lines: CartLine[],
  products: Product[],
  coupon = "",
): CommerceResult<CartQuote> {
  try {
    if (coupon.length > 100) return { ok: false, code: "invalid-coupon" };
    const normalized = normalizeDigits(coupon);
    return {
      ok: true,
      value: {
        ...totals(lines, products, normalized),
        currency: "IRT",
        couponStatus: !normalized.trim()
          ? "none"
          : isCouponValid(normalized)
            ? "applied"
            : "invalid",
      },
    };
  } catch {
    return { ok: false, code: "invalid-cart" };
  }
}

function demoId() {
  return (
    "DEMO-" +
    Array.from(crypto.getRandomValues(new Uint8Array(5)), (b) =>
      b.toString(16).padStart(2, "0"),
    )
      .join("")
      .toUpperCase()
  );
}

// A single instance belongs to a browser storefront, never a shared server singleton.
// The React provider persists snapshots. The engine is the sole writer.
export function createDemoSession(
  products: Product[],
  initial: CommerceSnapshot = empty,
) {
  let state = initial;
  let challenge: string | undefined;
  function change(next: CommerceSnapshot): CommerceResult<CommerceSnapshot> {
    state = next;
    return { ok: true, value: state };
  }
  function setQuantity(
    productId: string,
    variantId: string,
    quantity: number,
  ): CommerceResult<CommerceSnapshot> {
    const variant = products
      .find((p) => p.id === productId)
      ?.variants.find((v) => v.id === variantId);
    if (!variant) return { ok: false, code: "invalid-product" };
    if (!Number.isSafeInteger(quantity) || quantity < 0)
      return { ok: false, code: "invalid-quantity" };
    if (quantity > variant.stock) return { ok: false, code: "stock-limit" };
    const matches = (line: CartLine) =>
      line.productId === productId && line.variantId === variantId;
    const updated = { productId, variantId, quantity };
    const cart =
      quantity === 0
        ? state.cart.filter((line) => !matches(line))
        : state.cart.some(matches)
          ? state.cart.map((line) => (matches(line) ? updated : line))
          : [...state.cart, updated];
    return change({ ...state, cart });
  }

  return {
    snapshot: () => state,
    setQuantity,
    addItem(productId: string, variantId: string) {
      const current = state.cart.find(
        (line) => line.productId === productId && line.variantId === variantId,
      );
      return setQuantity(productId, variantId, (current?.quantity ?? 0) + 1);
    },
    toggleWishlist(productId: string) {
      if (!products.some((p) => p.id === productId))
        return { ok: false, code: "invalid-product" } as const;
      return change({
        ...state,
        favorite: state.favorite.includes(productId)
          ? state.favorite.filter((id) => id !== productId)
          : [...state.favorite, productId],
      });
    },
    quote: (coupon = "") => quoteDemo(state.cart, products, coupon),
    checkout(request: CheckoutRequest, testOutcome: DemoPayment = "success") {
      if (!state.cart.length) return { ok: false, code: "empty-cart" } as const;
      const quote = quoteDemo(state.cart, products, request.coupon);
      if (!quote.ok) return quote;
      if (quote.value.couponStatus === "invalid")
        return { ok: false, code: "invalid-coupon" } as const;
      if (
        request.customer.name.trim().length < 2 ||
        request.customer.name.length > 200 ||
        request.customer.phone.length > 20 ||
        !validMobile(request.customer.phone) ||
        !["fa", "en"].includes(request.locale)
      ) {
        return { ok: false, code: "invalid-customer" } as const;
      }
      if (
        (request.shippingAddress?.length ?? 0) > 1000 ||
        (quote.value.shippingRequired &&
          (request.shippingAddress?.trim().length ?? 0) < 5)
      ) {
        return { ok: false, code: "shipping-required" } as const;
      }
      if (testOutcome !== "success")
        return { ok: false, code: "payment-failed" } as const;
      const order: Order = {
        id: demoId(),
        lines: state.cart.map((line) => ({ ...line })),
        total: quote.value.total,
        status: "paid-demo",
        createdAt: new Date().toISOString(),
        codes: state.cart.flatMap((line) => {
          const product = products.find((p) => p.id === line.productId);
          return product?.kind === "digital"
            ? Array.from({ length: line.quantity }, () => ({
                name: product.name[request.locale],
                code: demoId(),
              }))
            : [];
        }),
      };
      change({ ...state, cart: [], orders: [order, ...state.orders] });
      return { ok: true, value: { kind: "demo-complete", order } } as const;
    },
    requestOtp(phone: string) {
      challenge = undefined;
      if (!validMobile(phone))
        return { ok: false, code: "invalid-customer" } as const;
      challenge = normalizeMobile(phone);
      return { ok: true, value: { phone: challenge } } as const;
    },
    verifyOtp(phone: string, code: string) {
      const normalized = normalizeMobile(phone);
      if (
        !challenge ||
        challenge !== normalized ||
        normalizeDigits(code) !== DEMO_OTP
      ) {
        return { ok: false, code: "invalid-otp" } as const;
      }
      challenge = undefined;
      return change({ ...state, phone: normalized });
    },
    logout() {
      challenge = undefined;
      return change({ ...state, phone: "" });
    },
  } satisfies CommerceSessionAdapter;
}
