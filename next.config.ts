import type { NextConfig } from "next";
const config: NextConfig = {
  ...(process.env.POODVIN_STATIC === "1"
    ? { output: "export", trailingSlash: true }
    : {}),
  images: { unoptimized: true },
};
export default config;
