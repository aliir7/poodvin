import { privateMetadata } from "@/lib/seo/metadata";
import { CartPage } from "@/features/cart/page";
export default function Page() {
  return <CartPage />;
}

export const generateMetadata = privateMetadata("cart");
