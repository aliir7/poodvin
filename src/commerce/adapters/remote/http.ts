import { z } from "zod";
import {
  endpointUrl,
  withinEndpoint,
  readBoundedJson,
} from "../../../lib/security/transport";
export const MAX_CATALOG_RESPONSE_BYTES = 16 * 1024 * 1024;

export class CommerceIntegrationError extends Error {
  constructor(
    public readonly code:
      | "configuration"
      | "unavailable"
      | "unauthorized"
      | "invalid-response"
      | "catalog-limit",
    public readonly operation: string,
  ) {
    super(`Commerce integration: ${code} (${operation})`);
    this.name = "CommerceIntegrationError";
  }
}

// Do not include URLs, response bodies, or credentials in error messages.
export function invalid(operation: string): never {
  throw new CommerceIntegrationError("invalid-response", operation);
}

export function endpointBase(raw: string | undefined, operation: string): URL {
  try {
    return endpointUrl(raw ?? "");
  } catch {
    throw new CommerceIntegrationError("configuration", operation);
  }
}

export function parse<T>(
  schema: z.ZodType<T>,
  value: unknown,
  operation: string,
): T {
  const result = schema.safeParse(value);
  if (!result.success) invalid(operation);
  return result.data;
}

export type Fetcher = typeof fetch;
export function createReader(
  base: URL,
  authorization?: string,
  fetcher: Fetcher = fetch,
) {
  return async function read<T>(
    path: string,
    schema: z.ZodType<T>,
    query: Record<string, string> = {},
  ) {
    let url: URL;
    try {
      url = withinEndpoint(base, path);
    } catch {
      throw new CommerceIntegrationError(
        "configuration",
        "catalog request path",
      );
    }
    for (const [k, v] of Object.entries(query)) url.searchParams.set(k, v);
    let response: Response;
    try {
      response = await fetcher(url, {
        headers: {
          Accept: "application/json",
          ...(authorization ? { Authorization: authorization } : {}),
        },
        redirect: "error",
        cache: "force-cache",
        signal: AbortSignal.timeout(15_000),
      });
    } catch {
      throw new CommerceIntegrationError("unavailable", path);
    }
    if (!response.ok) {
      void response.body?.cancel().catch(() => undefined);
      throw new CommerceIntegrationError(
        [401, 403].includes(response.status) ? "unauthorized" : "unavailable",
        path,
      );
    }
    let body: unknown;
    try {
      body = await readBoundedJson(response, MAX_CATALOG_RESPONSE_BYTES);
    } catch {
      invalid(path);
    }
    return { data: parse(schema, body, path), headers: response.headers };
  };
}
export const MAX_PAGES = 100;
export const PAGE_SIZE = 100;
