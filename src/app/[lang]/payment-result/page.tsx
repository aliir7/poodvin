import { PaymentResult } from "@/features/payment/result";
export const metadata = {
  robots: { index: false, follow: false },
  referrer: "no-referrer" as const,
};
export default function Page() {
  return <PaymentResult />;
}
