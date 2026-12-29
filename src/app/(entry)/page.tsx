import Home from "../[lang]/page";
import { commerce, storefrontSession } from "@/commerce";
import { StoreProvider } from "@/commerce/store-provider";
import { Shell } from "@/components/layout/shell";
export default async function Index() {
  const [products, session] = await Promise.all([
    commerce.products(),
    storefrontSession(),
  ]);
  return (
    <StoreProvider
      capabilities={session.capabilities}
      sessionConfig={session.sessionConfig}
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
