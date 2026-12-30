import { privateMetadata } from "@/lib/seo/metadata";
import { AccountPage } from "@/features/account/page";
export default function Page() {
  return <AccountPage />;
}

export const generateMetadata = privateMetadata("account");
