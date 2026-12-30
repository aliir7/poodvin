"use client";
import {
  createContext,
  useCallback,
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
  CheckoutOutcome,
  CommerceResult,
  CommerceProvider,
  CommerceSessionAdapter,
  CommerceSnapshot,
  Locale,
  Page,
  Product,
  ProductQuery,
  RemoteSessionConfig,
  PaymentStatus,
} from "./contracts";
import { createDemoSession, quoteDemo } from "./adapters/demo-session";
import type { DemoPayment } from "@/config/demo";
import { storageKey, empty } from "./demo-state";
import { queryProducts } from "./catalog";
import { commerceErrorText } from "./errors";
import { t } from "@/lib/i18n";

type Store = CommerceSnapshot & {
  ready: boolean;
  busy: boolean;
  sessionError: boolean;
  provider: CommerceProvider;
  lang: Locale;
  products: Product[];
  capabilities: Capabilities;
  revision: number;
  listProducts: (query?: ProductQuery) => Page<Product>;
  quote: (
    coupon?: string,
    shippingAddress?: string,
  ) => Promise<CommerceResult<CartQuote>>;
  add: (id: string, variant: string) => void;
  qty: (id: string, variant: string, n: number) => void;
  toggle: (id: string) => void;
  checkout: (
    request: Omit<CheckoutRequest, "locale">,
    payment: DemoPayment,
  ) => Promise<CommerceResult<CheckoutOutcome>>;
  paymentStatus: (reference: string) => Promise<CommerceResult<PaymentStatus>>;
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
const unavailable = { ok: false, code: "unavailable" } as const;
const unsupported = { ok: false, code: "unsupported" } as const;
type DemoSession = ReturnType<typeof createDemoSession>;
type RemoteSession = ReturnType<
  typeof import("./session/remote-session").createRemoteSession
>;

export function StoreProvider({
  children,
  products,
  lang,
  capabilities,
  provider,
  sessionConfig,
}: {
  children: ReactNode;
  products: Product[];
  lang: Locale;
  capabilities: Capabilities;
  provider: CommerceProvider;
  sessionConfig?: RemoteSessionConfig;
}) {
  const demo = useRef<DemoSession | null>(null);
  const remote = useRef<RemoteSession | null>(null);
  const current = useRef<CommerceSessionAdapter | null>(null);
  const busyRef = useRef(false);
  const [saved, setSaved] = useState<CommerceSnapshot>(empty);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sessionError, setSessionError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [revision, setRevision] = useState(0);
  const [notice, setNotice] = useState("");
  const [temporary, setTemporary] = useState(false);
  // Only public URL and allowlisted origins are passed as serialized configuration.
  const gatewayKey = JSON.stringify(sessionConfig ?? null);

  useEffect(() => {
    let active = true;
    setReady(false);
    setSaved(empty);
    setSessionError(false);
    setBusy(false);
    busyRef.current = false;
    if (provider === "demo") {
      const initialize = (initial: CommerceSnapshot) => {
        if (!active) return;
        demo.current = createDemoSession(products, initial);
        current.current = demo.current;
        setSaved(demo.current.snapshot());
        setRevision((n) => n + 1);
        setReady(true);
      };
      try {
        const raw = localStorage.getItem(storageKey);
        // The validator is only required when restoring existing demo data.
        if (raw) {
          void import("./demo-storage")
            .then(({ restoreDemo }) => initialize(restoreDemo(raw, products)))
            .catch(() => {
              if (active) {
                setTemporary(true);
                initialize(empty);
              }
            });
        } else initialize(empty);
      } catch {
        setTemporary(true);
        initialize(empty);
      }
    } else if (gatewayKey !== "null") {
      const config = JSON.parse(gatewayKey) as RemoteSessionConfig;
      // A read-only catalog or first-use demo never downloads the gateway module.
      void import("./session/remote-session")
        .then(async ({ createRemoteSession }) => {
          if (!active) return;
          const engine = createRemoteSession(config);
          remote.current = engine;
          current.current = engine;
          const snapshot = await engine.snapshot();
          if (!active) return;
          setSaved(snapshot);
          setRevision((n) => n + 1);
          setReady(true);
        })
        .catch(() => {
          if (active) setSessionError(true);
        });
    } else {
      setReady(true);
    }
    return () => {
      active = false;
      current.current = null;
      remote.current = null;
      demo.current = null;
    };
  }, [provider, gatewayKey, products, retry]);

  // The only persisted snapshots are demo data. Real sessions are backend-owned.
  function publish(snapshot: CommerceSnapshot) {
    setSaved(snapshot);
    setRevision((n) => n + 1);
    if (provider !== "demo" || temporary) return;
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
    } else setNotice(commerceErrorText(lang, result.code));
    return result;
  }

  function begin() {
    if (!ready || busyRef.current) return false;
    busyRef.current = true;
    setBusy(true);
    return true;
  }
  function finish(engine: CommerceSessionAdapter) {
    if (current.current === engine) {
      busyRef.current = false;
      setBusy(false);
    }
  }

  async function mutate(
    action: (
      engine: CommerceSessionAdapter,
    ) => ReturnType<CommerceSessionAdapter["addItem"]>,
    message?: string,
  ) {
    const engine = current.current;
    if (!engine || !begin()) return;
    try {
      // Demo is synchronous, so persist immediately and preserve the existing navigation flow.
      const pending = action(engine);
      const result = pending instanceof Promise ? await pending : pending;
      if (current.current !== engine) return;
      sync(result, message);
      // A lost response may follow a successful write. Reconcile; never replay a mutation.
      if (provider !== "demo" && !result.ok) {
        try {
          const state = await engine.snapshot();
          if (current.current === engine) publish(state);
        } catch {
          if (current.current === engine) {
            setSessionError(true);
            setReady(false);
          }
        }
      }
    } catch {
      if (current.current === engine) {
        setNotice(commerceErrorText(lang, "unavailable"));
        if (provider !== "demo") {
          setSessionError(true);
          setReady(false);
        }
      }
    } finally {
      finish(engine);
    }
  }

  const quote = useCallback(
    async (
      coupon = "",
      shippingAddress = "",
    ): Promise<CommerceResult<CartQuote>> => {
      if (!capabilities.cart) return unsupported;
      if (!ready) return notReady;
      if (provider === "demo") return quoteDemo(saved.cart, products, coupon);
      const engine = remote.current;
      if (!engine) return notReady;
      const result = await engine.quote(coupon, shippingAddress);
      return current.current === engine ? result : notReady;
    },
    [capabilities.cart, ready, provider, saved.cart, products],
  );
  const paymentStatus = useCallback(
    async (reference: string) => {
      const engine = remote.current;
      if (!engine || !ready) return notReady;
      const result = await engine.paymentStatus(reference);
      return current.current === engine ? result : notReady;
    },
    [ready],
  );

  return (
    <Context.Provider
      value={{
        ...saved,
        ready,
        busy,
        sessionError,
        provider,
        lang,
        products,
        capabilities,
        revision,
        listProducts: (query) => queryProducts(products, query),
        quote,
        add: (id, variant) => {
          if (capabilities.cart)
            void mutate(
              (engine) => engine.addItem(id, variant),
              t(lang, "سبد خرید به‌روز شد", "Cart updated"),
            );
        },
        qty: (id, variant, n) => {
          if (capabilities.cart)
            void mutate((engine) => engine.setQuantity(id, variant, n));
        },
        toggle: (id) => {
          if (capabilities.wishlist)
            void mutate((engine) => engine.toggleWishlist(id));
        },
        checkout: async (request, payment) => {
          if (!capabilities.checkout) return unsupported;
          const engine = current.current;
          if (!engine || !begin()) return notReady;
          try {
            if (demo.current === engine) {
              const result = demo.current.checkout(
                { ...request, locale: lang },
                payment,
              );
              if (result.ok) publish(demo.current.snapshot());
              return result;
            }
            // No test outcome is passed to the gateway. It owns payment and the order state.
            const result = await engine.checkout({ ...request, locale: lang });
            if (current.current !== engine) return notReady;
            if (!result.ok && result.code === "quote-expired")
              setRevision((n) => n + 1);
            return result;
          } catch {
            return unavailable;
          } finally {
            finish(engine);
          }
        },
        paymentStatus,
        requestOtp: (phone) => demo.current?.requestOtp(phone) ?? unsupported,
        login: (phone, code) => {
          const result = demo.current?.verifyOtp(phone, code) ?? unsupported;
          if (result.ok) publish(result.value);
          return result;
        },
        logout: () => {
          if (demo.current) sync(demo.current.logout());
        },
      }}
    >
      {sessionError && (
        <div className="container form-panel" role="alert">
          <p>
            {t(
              lang,
              "ارتباط با فروشگاه برقرار نشد. دوباره تلاش کنید.",
              "Could not connect to the store. Try again.",
            )}
          </p>
          <button
            className="secondary-button"
            onClick={() => setRetry((n) => n + 1)}
          >
            {t(lang, "تلاش مجدد", "Retry connection")}
          </button>
        </div>
      )}
      {temporary && provider === "demo" && (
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
