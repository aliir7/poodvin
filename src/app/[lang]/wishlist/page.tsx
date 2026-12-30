import { privateMetadata } from "@/lib/seo/metadata";
import { WishlistPage } from "@/features/wishlist/page";
export default function Page() {
  return <WishlistPage />;
}

export const generateMetadata = privateMetadata("wishlist");
