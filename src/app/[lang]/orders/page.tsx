import { privateMetadata } from "@/lib/seo/metadata";
import { OrdersPage } from "@/features/orders/page";
export default function Page() {
  return <OrdersPage />;
}

export const generateMetadata = privateMetadata("orders");
