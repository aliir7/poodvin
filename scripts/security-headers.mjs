// Security baseline shared by the Node server and static-host configuration.
// SSG hydration uses inline scripts; a nonce would require dynamic rendering.
/** @param {Record<string, string | undefined>} env */
export function securityHeaders(env = process.env) {
  const sources = ["'self'"];
  if (
    (env.POODVIN_PROVIDER === "woocommerce" ||
      env.POODVIN_PROVIDER === "rest") &&
    env.POODVIN_SESSION_URL
  ) {
    // Only the configured PUBLIC session origin is allowed in connect-src.
    // The catalog API and merchant credentials never belong in the browser.
    const raw = env.POODVIN_SESSION_URL;
    let url;
    try {
      url = new URL(raw);
      const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
      if (
        !/^https?:\/\//i.test(raw) ||
        /[\u0000-\u0020\u007f\\]/.test(raw) ||
        url.username ||
        url.password ||
        url.search ||
        url.hash ||
        !(url.protocol === "https:" || (local && url.protocol === "http:"))
      )
        throw new Error();
    } catch {
      throw new Error("Invalid public session gateway URL");
    }
    sources.push(url.origin);
  }
  const policy = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' https: data:",
    "font-src 'self'",
    "connect-src " + [...new Set(sources)].join(" "),
    "object-src 'none'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
  ].join("; ");
  return [
    { key: "Content-Security-Policy", value: policy },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Referrer-Policy", value: "no-referrer" },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=()",
    },
  ];
}

// Netlify/Cloudflare Pages-style static host file; other hosts need equivalent
// response-header configuration. The file is not itself a browser policy.
/** @param {Record<string, string | undefined>} env */
export function staticHeaders(env = process.env) {
  return (
    "/*\n" +
    securityHeaders(env)
      .map(({ key, value }) => "  " + key + ": " + value)
      .join("\n") +
    "\n"
  );
}
