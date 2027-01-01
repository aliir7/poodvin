import type { NextConfig } from "next";
import { securityHeaders } from "./scripts/security-headers.mjs";

const isStatic = process.env.POODVIN_STATIC === "1";
const config: NextConfig = {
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
