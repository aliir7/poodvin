import { z } from "zod";
import type { CommerceAdapter } from "../../contracts";
import { catalogAdapter } from "./catalog";
import {
  createReader,
  endpointBase,
  CommerceIntegrationError,
  invalid,
  MAX_PAGES,
  PAGE_SIZE,
  type Fetcher,
} from "./http";
import {
  capabilitySchema,
  categorySchema,
  pageSchema,
  productSchema,
} from "./schema";

export function createRestAdapter(
  config: { url: string; token?: string },
  fetcher?: Fetcher,
): CommerceAdapter {
  const read = createReader(
    endpointBase(config.url, "REST URL"),
    config.token ? `Bearer ${config.token}` : undefined,
    fetcher,
  );
  async function all<T>(path: string, schema: z.ZodType<T>): Promise<T[]> {
    const items: T[] = [];
    let total: number | undefined;
    let pageCount: number | undefined;
    for (let page = 1; page <= MAX_PAGES; page++) {
      const { data } = await read(path, pageSchema(schema), {
        page: String(page),
        pageSize: String(PAGE_SIZE),
      });
      if (data.pageCount > MAX_PAGES)
        throw new CommerceIntegrationError("catalog-limit", path);
      if (
        data.page !== page ||
        data.pageSize !== PAGE_SIZE ||
        data.pageCount !== Math.ceil(data.total / PAGE_SIZE) ||
        data.items.length !==
          Math.max(
            0,
            Math.min(PAGE_SIZE, data.total - (page - 1) * PAGE_SIZE),
          ) ||
        (total !== undefined &&
          (total !== data.total || pageCount !== data.pageCount))
      )
        invalid(path);
      total = data.total;
      pageCount = data.pageCount;
      items.push(...data.items);
      if (page >= pageCount) return items;
    }
    throw new CommerceIntegrationError("catalog-limit", path);
  }
  return catalogAdapter("rest", async () => {
    const [, products, categories] = await Promise.all([
      // A server claiming checkout support does not enable unimplemented UI.
      read("capabilities", capabilitySchema),
      all("products", productSchema),
      all("categories", categorySchema),
    ]);
    return { products, categories };
  });
}
