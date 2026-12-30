import { privateMetadata } from "@/lib/seo/metadata";
import { LoginPage } from "@/features/account/login";
export default function Page() {
  return <LoginPage />;
}

export const generateMetadata = privateMetadata("login");
