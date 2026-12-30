import { privateMetadata } from "@/lib/seo/metadata";
import { CheckoutPage } from "@/features/checkout/page";
export default function Page() {
  return <CheckoutPage />;
}

export const generateMetadata = privateMetadata("checkout");
