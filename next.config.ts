import type { NextConfig } from "next";
import { securityHeaders } from "./scripts/security-headers.mjs";

const isStatic = process.env.POODVIN_STATIC === "1";
const theme = process.env.POODVIN_THEME || "gaming";
if (!["gaming", "fashion"].includes(theme)) throw new Error("POODVIN_THEME must be gaming or fashion");
const config: NextConfig = {
  env: { NEXT_PUBLIC_POODVIN_THEME: theme },
  poweredByHeader: false,
  experimental: { globalNotFound: true },
  ...(isStatic
    ? { output: "export", trailingSlash: true }
    : process.env.NODE_ENV === "development"
      ? {}
      : {
          async headers() {
            return [
              { source: "/:path*", headers: securityHeaders(process.env) },
            ];
          },
        }),
  images: { unoptimized: true },
};
export default config;
