import Home from "../[lang]/page";
import { commerce } from "@/commerce";
import { Shell, StoreProvider } from "@/components/store";
export default async function Index() {
  const products = await commerce.products();
  return (
    <StoreProvider lang="fa" products={products}>
      <Shell>
        <Home params={Promise.resolve({ lang: "fa" })} />
      </Shell>
    </StoreProvider>
  );
}
