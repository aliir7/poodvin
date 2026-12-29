import "server-only";
import type {
  Capabilities,
  CommerceProvider,
  RemoteSessionConfig,
} from "../contracts";
import {
  endpointBase,
  createReader,
  CommerceIntegrationError,
} from "../adapters/remote/http";
import { catalogOnly } from "../adapters/remote/catalog";
import { gatewayCapabilitiesSchema } from "./schema";

type SessionProfile = {
  capabilities: Capabilities;
  sessionConfig?: RemoteSessionConfig;
};
export async function resolveSessionProfile(
  provider: CommerceProvider,
  fallback: Capabilities,
): Promise<SessionProfile> {
  const raw = process.env.POODVIN_SESSION_URL;
  // Demo must never call a remote session gateway, even with environment variables set.
  if (provider === "demo" || !raw) return { capabilities: fallback };
  const base = endpointBase(raw, "session gateway URL");
  const { data } = await createReader(base)(
    "capabilities",
    gatewayCapabilitiesSchema,
  );
  const capabilities: Capabilities = {
    ...catalogOnly,
    cart: data.cart,
    wishlist: data.wishlist,
    checkout: data.cart && data.checkout,
    coupon: data.cart && data.coupon,
  };
  if (!capabilities.cart && !capabilities.wishlist) return { capabilities };
  const paymentOrigins = (process.env.POODVIN_PAYMENT_ORIGINS ?? "")
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean)
    .map((v) => {
      const url = endpointBase(v, "payment origin");
      if (url.pathname !== "/")
        throw new CommerceIntegrationError(
          "configuration",
          "payment origin must not include path",
        );
      return url.origin;
    });
  if (capabilities.checkout && paymentOrigins.length === 0)
    throw new CommerceIntegrationError(
      "configuration",
      "checkout payment origins",
    );
  return {
    capabilities,
    sessionConfig: {
      url: base.href,
      paymentOrigins: [...new Set(paymentOrigins)],
    },
  };
}
