import { privateMetadata } from "@/lib/seo/metadata";
import { PaymentResult } from "@/features/payment/result";
export default function Page() {
  return <PaymentResult />;
}

export async function generateMetadata(
  args: Parameters<ReturnType<typeof privateMetadata>>[0],
) {
  return {
    ...(await privateMetadata("payment-result")(args)),
    robots: { index: false, follow: false },
    referrer: "no-referrer" as const,
  };
}
