"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { useQuery } from "convex/react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { api } from "@convex/_generated/api";
import { BagIcon, MenuGridIcon, QueueClockIcon } from "@/components/Icons";
import { formatRp } from "@/lib/format";

export type CustomerMobileTab = "menu" | "pesanan";

interface CustomerUiContextValue {
  mobileTab: CustomerMobileTab;
  setMobileTab: (tab: CustomerMobileTab) => void;
  cartCount: number;
  cartTotal: number;
  setCartSummary: (count: number, total: number) => void;
}

const CustomerUiContext = createContext<CustomerUiContextValue | null>(null);

export function useCustomerUi() {
  const ctx = useContext(CustomerUiContext);
  if (!ctx) {
    throw new Error("useCustomerUi must be used inside CustomerUiProvider");
  }
  return ctx;
}

const BOUNCY_SPRING = {
  type: "spring" as const,
  stiffness: 460,
  damping: 25,
  mass: 0.85,
};

function CustomerMobilePillDock() {
  const pathname = usePathname();
  const router = useRouter();
  const { mobileTab, setMobileTab, cartCount, cartTotal } = useCustomerUi();

  const isCustomerRoute = pathname === "/" || pathname === "/antrean";
  const orders = useQuery(api.orders.listOrders, isCustomerRoute ? {} : "skip");

  if (!isCustomerRoute) return null;

  const activeQueueCount = orders
    ? orders.filter((o) => o.status !== "selesai").length
    : 0;

  const activePill: "menu" | "pesanan" | "antrean" =
    pathname === "/antrean" ? "antrean" : mobileTab;

  const showPriceBubble = cartCount > 0 && activePill !== "pesanan";

  function goMenu() {
    setMobileTab("menu");
    if (pathname !== "/") {
      router.push("/");
    }
  }

  function goPesanan() {
    setMobileTab("pesanan");
    if (pathname !== "/") {
      router.push("/?tab=pesanan");
    }
  }

  function goAntrean() {
    if (pathname !== "/antrean") {
      router.push("/antrean");
    }
  }

  return (
    <div className="cust-bottom-dock">
      <LayoutGroup id="m3-mobile-pill-dock">
        <nav className="cust-bottom-nav" aria-label="Navigasi Pelanggan Mobile">
          {/* Tab 1: Menu */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.93 }}
            className={`cust-bottom-item ${activePill === "menu" ? "is-active" : ""}`}
            aria-current={activePill === "menu" ? "page" : undefined}
            onClick={goMenu}
          >
            {activePill === "menu" && (
              <motion.span
                layoutId="m3-mobile-nav-pill"
                className="cust-bottom-pill-bg"
                transition={BOUNCY_SPRING}
              />
            )}
            <motion.span
              className="cust-bottom-icon-wrap"
              animate={{
                scale: activePill === "menu" ? [1, 1.2, 1] : 1,
                y: activePill === "menu" ? -1 : 0,
              }}
              transition={{ duration: 0.34, ease: [0.34, 1.56, 0.64, 1] }}
            >
              <MenuGridIcon className="w-5 h-5" filled={activePill === "menu"} />
            </motion.span>
            <span>Menu</span>
          </motion.button>

          {/* Tab 2 (Center): Pesanan + Centered Sharp-Tail Price Callout */}
          <div className="cust-bottom-slot">
            <div className="price-callout-anchor">
              <AnimatePresence>
                {showPriceBubble && (
                  <motion.button
                    key="price-callout"
                    type="button"
                    className="price-callout"
                    onClick={goPesanan}
                    aria-label={`Lihat pesanan sebesar ${formatRp(cartTotal)}`}
                    initial={{ opacity: 0, y: 10, scale: 0.78 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.8 }}
                    whileTap={{ scale: 0.94 }}
                    transition={{
                      type: "spring",
                      stiffness: 500,
                      damping: 22,
                      mass: 0.75,
                    }}
                  >
                    <motion.span
                      key={cartTotal}
                      initial={{ scale: 0.86 }}
                      animate={{ scale: 1 }}
                      transition={{
                        type: "spring",
                        stiffness: 560,
                        damping: 20,
                      }}
                      className="price-callout-val mono"
                    >
                      {formatRp(cartTotal)}
                    </motion.span>
                  </motion.button>
                )}
              </AnimatePresence>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.93 }}
              className={`cust-bottom-item ${
                activePill === "pesanan" ? "is-active" : ""
              }`}
              aria-current={activePill === "pesanan" ? "page" : undefined}
              onClick={goPesanan}
            >
              {activePill === "pesanan" && (
                <motion.span
                  layoutId="m3-mobile-nav-pill"
                  className="cust-bottom-pill-bg"
                  transition={BOUNCY_SPRING}
                />
              )}
              <motion.span
                className="cust-bottom-icon-wrap"
                animate={{
                  scale: activePill === "pesanan" ? [1, 1.2, 1] : 1,
                  y: activePill === "pesanan" ? -1 : 0,
                }}
                transition={{ duration: 0.34, ease: [0.34, 1.56, 0.64, 1] }}
              >
                <BagIcon className="w-5 h-5" filled={activePill === "pesanan"} />
                <AnimatePresence>
                  {cartCount > 0 && (
                    <motion.span
                      key={cartCount}
                      initial={{ scale: 0.6 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0.5, opacity: 0 }}
                      transition={{
                        type: "spring",
                        stiffness: 560,
                        damping: 20,
                      }}
                      className="cust-bottom-badge mono"
                    >
                      {cartCount}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.span>
              <span>Pesanan</span>
            </motion.button>
          </div>

          {/* Tab 3: Antrean */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.93 }}
            className={`cust-bottom-item ${
              activePill === "antrean" ? "is-active" : ""
            }`}
            aria-current={activePill === "antrean" ? "page" : undefined}
            onClick={goAntrean}
          >
            {activePill === "antrean" && (
              <motion.span
                layoutId="m3-mobile-nav-pill"
                className="cust-bottom-pill-bg"
                transition={BOUNCY_SPRING}
              />
            )}
            <motion.span
              className="cust-bottom-icon-wrap"
              animate={{
                scale: activePill === "antrean" ? [1, 1.2, 1] : 1,
                y: activePill === "antrean" ? -1 : 0,
              }}
              transition={{ duration: 0.34, ease: [0.34, 1.56, 0.64, 1] }}
            >
              <QueueClockIcon
                className="w-5 h-5"
                filled={activePill === "antrean"}
              />
              {activeQueueCount > 0 && (
                <span className="cust-bottom-badge mono">
                  {activeQueueCount}
                </span>
              )}
            </motion.span>
            <span>Antrean</span>
          </motion.button>
        </nav>
      </LayoutGroup>
    </div>
  );
}

export function CustomerUiProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mobileTab, setMobileTab] = useState<CustomerMobileTab>("menu");
  const [cartCount, setCartCount] = useState(0);
  const [cartTotal, setCartTotal] = useState(0);

  const setCartSummary = useCallback((count: number, total: number) => {
    setCartCount((prev) => (prev === count ? prev : count));
    setCartTotal((prev) => (prev === total ? prev : total));
  }, []);

  const value = useMemo(
    () => ({
      mobileTab,
      setMobileTab,
      cartCount,
      cartTotal,
      setCartSummary,
    }),
    [mobileTab, cartCount, cartTotal, setCartSummary]
  );

  return (
    <CustomerUiContext.Provider value={value}>
      {children}
      <CustomerMobilePillDock />
    </CustomerUiContext.Provider>
  );
}
