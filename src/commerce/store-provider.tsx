"use client";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type {
  Capabilities,
  CartQuote,
  CheckoutRequest,
  CommerceResult,
  CommerceProvider,
  CommerceSnapshot,
  Locale,
  Order,
  Page,
  Product,
  ProductQuery,
} from "./contracts";
import { createDemoSession, quoteDemo } from "./adapters/demo-session";
import type { DemoPayment } from "@/config/demo";
import { restoreDemo, storageKey, empty } from "./demo-storage";
import { queryProducts } from "./catalog";
import { commerceErrorText } from "./errors";
import { t } from "@/lib/i18n";

type Store = CommerceSnapshot & {
  ready: boolean;
  provider: CommerceProvider;
  lang: Locale;
  products: Product[];
  capabilities: Capabilities;
  listProducts: (query?: ProductQuery) => Page<Product>;
  quote: (coupon?: string) => CommerceResult<CartQuote>;
  add: (id: string, variant: string) => void;
  qty: (id: string, variant: string, n: number) => void;
  toggle: (id: string) => void;
  checkout: (
    request: Omit<CheckoutRequest, "locale">,
    payment: DemoPayment,
  ) => CommerceResult<Order>;
  requestOtp: (phone: string) => CommerceResult<{ phone: string }>;
  login: (phone: string, code: string) => CommerceResult<CommerceSnapshot>;
  logout: () => void;
};

const Context = createContext<Store | null>(null);
export function useStore() {
  const state = useContext(Context);
  if (!state) throw Error("Missing store");
  return state;
}
const notReady = { ok: false, code: "not-ready" } as const;

export function StoreProvider({
  children,
  products,
  lang,
  capabilities,
  provider,
}: {
  children: ReactNode;
  products: Product[];
  lang: Locale;
  capabilities: Capabilities;
  provider: CommerceProvider;
}) {
  const session = useRef<ReturnType<typeof createDemoSession> | null>(null);
  const [saved, setSaved] = useState<CommerceSnapshot>(empty);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState("");
  const [temporary, setTemporary] = useState(false);

  useEffect(() => {
    if (provider !== "demo") {
      setSaved(empty);
      setReady(true);
      return;
    }
    let initial = empty;
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) initial = restoreDemo(raw, products);
    } catch {
      setTemporary(true);
    }
    session.current = createDemoSession(products, initial);
    setSaved(session.current.snapshot());
    setReady(true);
    return () => {
      session.current = null;
    };
  }, [products, provider]);

  // Persist accepted mutations before a full page navigation can occur.
  function publish(snapshot: CommerceSnapshot) {
    setSaved(snapshot);
    if (temporary) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(snapshot));
    } catch {
      setTemporary(true);
    }
  }

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 2200);
    return () => clearTimeout(timer);
  }, [notice]);

  function sync(result: CommerceResult<CommerceSnapshot>, message?: string) {
    if (result.ok) {
      publish(result.value);
      if (message) setNotice(message);
    } else {
      setNotice(commerceErrorText(lang, result.code));
    }
    return result;
  }

  return (
    <Context.Provider
      value={{
        ...saved,
        ready,
        provider,
        lang,
        products,
        capabilities,
        listProducts: (query) => queryProducts(products, query),
        quote: (coupon) =>
          capabilities.cart
            ? quoteDemo(saved.cart, products, coupon)
            : { ok: false, code: "unsupported" },
        add: (id, variant) =>
          sync(
            session.current?.addItem(id, variant) ?? notReady,
            t(lang, "سبد خرید به‌روز شد", "Cart updated"),
          ),
        qty: (id, variant, n) =>
          sync(session.current?.setQuantity(id, variant, n) ?? notReady),
        toggle: (id) => sync(session.current?.toggleWishlist(id) ?? notReady),
        checkout: (request, payment) => {
          if (!session.current) return notReady;
          const result = session.current.checkout(
            { ...request, locale: lang },
            payment,
          );
          if (!result.ok) return result;
          publish(session.current.snapshot());
          return { ok: true, value: result.value.order };
        },
        requestOtp: (phone) => session.current?.requestOtp(phone) ?? notReady,
        login: (phone, code) => {
          const result = session.current?.verifyOtp(phone, code) ?? notReady;
          if (result.ok) publish(result.value);
          return result;
        },
        logout: () => sync(session.current?.logout() ?? notReady),
      }}
    >
      {temporary && (
        <p className="demo-note" role="status">
          {t(
            lang,
            "ذخیره‌سازی مرورگر در دسترس نیست. اطلاعات این دمو با بارگذاری دوباره پاک می‌شود.",
            "Browser storage unavailable. Demo data will reset on reload.",
          )}
        </p>
      )}
      {children}
      {notice && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}
    </Context.Provider>
  );
}
