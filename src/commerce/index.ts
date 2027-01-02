// Server-side adapter selection. Only normalized public data crosses into client components.
import "server-only";
import { isFashion } from "../config/theme";
import { fashionAdapter } from "./adapters/fashion-demo";
import { demoAdapter } from "./adapters/demo";
import { createWooAdapter } from "./adapters/remote/woocommerce";
import { createRestAdapter } from "./adapters/remote/rest";
import { CommerceIntegrationError } from "./adapters/remote/http";
import type { CommerceAdapter } from "./contracts";

function select(): CommerceAdapter {
  const provider = process.env.POODVIN_PROVIDER || "demo";
  if (provider === "demo") return isFashion ? fashionAdapter : demoAdapter;
  if (provider === "rest")
    return createRestAdapter({
      url: process.env.POODVIN_REST_URL ?? "",
      token: process.env.POODVIN_REST_TOKEN,
    });
  if (provider === "woocommerce") {
    const currency = process.env.POODVIN_WOO_CURRENCY;
    if (currency !== "IRR" && currency !== "IRT")
      throw new CommerceIntegrationError(
        "configuration",
        "WooCommerce currency",
      );
    return createWooAdapter({
      url: process.env.POODVIN_WOO_URL ?? "",
      key: process.env.POODVIN_WOO_KEY ?? "",
      secret: process.env.POODVIN_WOO_SECRET ?? "",
      currency,
    });
  }
  throw new CommerceIntegrationError("configuration", "provider");
}
export const commerce = select();

import { resolveSessionProfile } from "./session/gateway-config";
let sessionProfile: ReturnType<typeof resolveSessionProfile> | undefined;
export function storefrontSession() {
  return (sessionProfile ??= resolveSessionProfile(
    commerce.provider,
    commerce.capabilities,
  ).catch((error: unknown) => {
    sessionProfile = undefined;
    throw error;
  }));
}
