// Shared transport primitives. No provider secrets or browser session state.
export function isHttpEndpoint(url: URL) {
  return (
    !url.username &&
    !url.password &&
    !!url.hostname &&
    (url.protocol === "https:" ||
      (url.protocol === "http:" &&
        ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)))
  );
}

export function endpointUrl(value: string) {
  if (!/^https?:\/\//i.test(value) || /[\u0000-\u0020\u007f\\]/.test(value))
    throw new Error("Invalid endpoint");
  const url = new URL(value);
  if (!isHttpEndpoint(url) || url.search || url.hash)
    throw new Error("Invalid endpoint");
  url.pathname = url.pathname.replace(/\/*$/, "/");
  return url;
}

// Restrict relative API paths to the configured endpoint, before adding any
// Authorization header or sending cookies. Never follow untrusted redirects.
export function withinEndpoint(base: URL, path: string) {
  if (
    !path ||
    path.startsWith("/") ||
    /^[a-z][a-z0-9+.-]*:/i.test(path) ||
    /[\u0000-\u0020\u007f\\]/.test(path)
  )
    throw new Error("Invalid API path");
  const url = new URL(path, base);
  if (
    url.origin !== base.origin ||
    !url.pathname.startsWith(base.pathname) ||
    url.hash
  )
    throw new Error("Invalid API path");
  return url;
}

export function paymentRedirect(value: string, origins: readonly string[]) {
  try {
    if (!/^https?:\/\//i.test(value) || /[\u0000-\u0020\u007f\\]/.test(value))
      return undefined;
    const url = new URL(value);
    return isHttpEndpoint(url) && origins.includes(url.origin)
      ? url.href
      : undefined;
  } catch {
    return undefined;
  }
}

// Content-Length is only an early hint. Bound actual decoded bytes, including
// responses with no length or compressed content. Errors are normalized by callers.
export async function readBoundedJson(
  response: Response,
  maxBytes: number,
): Promise<unknown> {
  const mediaType = response.headers
    .get("content-type")
    ?.split(";")[0]
    .trim()
    .toLowerCase();
  if (
    !mediaType ||
    !/^application\/(?:[a-z0-9!#$&^_.+-]+\+)?json$/.test(mediaType)
  ) {
    void response.body?.cancel().catch(() => undefined);
    throw new Error("Expected JSON");
  }
  const length = response.headers.get("content-length");
  if (length && /^\d+$/.test(length) && Number(length) > maxBytes) {
    void response.body?.cancel().catch(() => undefined);
    throw new Error("JSON response too large");
  }
  if (!response.body) throw new Error("Missing JSON body");
  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  let json = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maxBytes) throw new Error("JSON response too large");
      json += decoder.decode(value, { stream: true });
    }
    json += decoder.decode();
    return JSON.parse(json) as unknown;
  } catch (error) {
    // Cancel oversized/malformed streams without consuming the remaining bytes.
    void reader.cancel().catch(() => undefined);
    throw error;
  } finally {
    reader.releaseLock();
  }
}
