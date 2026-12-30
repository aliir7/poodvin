import { privateMetadata } from "@/lib/seo/metadata";
import { Catalog } from "@/features/products/catalog";
export default function Page() {
  return <Catalog search />;
}

export const generateMetadata = privateMetadata("search");
