import { publicMetadata } from "@/lib/seo/metadata";
import { Catalog } from "@/features/products/catalog";
export default function Page() {
  return <Catalog />;
}

export const generateMetadata = publicMetadata("shop");
