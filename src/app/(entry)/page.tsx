import Home from "../[lang]/page";
import { commerce } from "@/commerce";
import { StoreProvider } from "@/commerce/store-provider";
import { Shell } from "@/components/layout/shell";
export default async function Index() {
  const products = await commerce.products();
  return (
    <StoreProvider
      capabilities={commerce.capabilities}
      provider={commerce.provider}
      lang="fa"
      products={products}
    >
      <Shell>
        <Home params={Promise.resolve({ lang: "fa" })} />
      </Shell>
    </StoreProvider>
  );
}
