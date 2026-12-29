import type {
  Category,
  CommerceAdapter,
  CommerceProvider,
  Product,
} from "../../contracts";
import { queryProducts } from "../../catalog";
import { invalid } from "./http";

export const catalogOnly = {
  cart: false,
  checkout: false,
  otpDemo: false,
  wishlist: false,
  reviews: false,
  coupon: false,
  digitalDelivery: false,
} as const;

export function catalogAdapter(
  provider: Exclude<CommerceProvider, "demo">,
  load: () => Promise<{ products: Product[]; categories: Category[] }>,
): CommerceAdapter {
  let pending: ReturnType<typeof load> | undefined;
  const snapshot = () =>
    (pending ??= load()
      .then((data) => {
        const unique = (values: string[]) =>
          new Set(values).size === values.length;
        const slugs = new Set(data.categories.map((c) => c.slug));
        if (
          !unique(data.products.map((p) => p.id)) ||
          !unique(data.products.map((p) => p.slug)) ||
          !unique(data.categories.map((c) => c.slug)) ||
          data.products.some((p) =>
            [p.category, ...(p.categorySlugs ?? [])].some(
              (c) => c && !slugs.has(c),
            ),
          )
        ) {
          invalid("catalog consistency");
        }
        return data;
      })
      .catch((error: unknown) => {
        pending = undefined;
        throw error;
      }));
  return {
    provider,
    capabilities: catalogOnly,
    products: async () => (await snapshot()).products,
    categories: async () => (await snapshot()).categories,
    product: async (slug) =>
      (await snapshot()).products.find((p) => p.slug === slug),
    listProducts: async (query) =>
      queryProducts((await snapshot()).products, query),
  };
}
