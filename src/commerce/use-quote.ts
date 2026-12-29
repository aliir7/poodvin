"use client";
import { useEffect, useState } from "react";
import type { CartQuote, CommerceResult } from "./contracts";
import { useStore } from "./store-provider";
import { quoteDemo } from "./adapters/demo-session";

export type QuoteState = {
  result?: CommerceResult<CartQuote>;
  shippingRequired?: boolean;
  refresh: () => void;
};
export function useQuote(
  coupon = "",
  shippingAddress = "",
  enabled = true,
): QuoteState {
  const { provider, quote, cart, products, ready, revision } = useStore();
  const [refresh, setRefresh] = useState(0);
  const [state, setState] = useState<{
    key: string;
    result: CommerceResult<CartQuote>;
  }>();
  const key = JSON.stringify([
    provider,
    cart,
    revision,
    coupon,
    shippingAddress,
    refresh,
  ]);
  useEffect(() => {
    if (provider === "demo" || !ready || !enabled) return;
    let active = true;
    // Do not repeatedly submit partially typed coupon/address values.
    const timer = setTimeout(() => {
      void quote(coupon, shippingAddress).then((result) => {
        if (active) setState({ key, result });
      });
    }, 200);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [provider, quote, ready, enabled, key, coupon, shippingAddress]);
  return {
    result:
      !ready || !enabled
        ? undefined
        : provider === "demo"
          ? quoteDemo(cart, products, coupon)
          : state?.key === key
            ? state.result
            : undefined,
    shippingRequired: state?.result.ok
      ? state.result.value.shippingRequired
      : undefined,
    refresh: () => setRefresh((n) => n + 1),
  };
}
