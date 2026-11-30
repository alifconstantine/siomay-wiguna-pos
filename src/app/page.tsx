"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery } from "convex/react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { api } from "@convex/_generated/api";
import { CustomerHeader } from "@/components/CustomerHeader";
import { useCustomerUi } from "@/components/CustomerUiContext";
import {
  ArrowRightIcon,
  CheckIcon,
  QrCodeIcon,
  SearchIcon,
} from "@/components/Icons";
import { MenuGridSkeleton } from "@/components/Skeletons";
import {
  CUSTOMER_CART_KEY,
  formatRp,
  MY_ORDER_CODE_KEY,
  SAUCE_OPTIONS,
} from "@/lib/format";

type CategoryFilter = "semua" | "paket" | "prasmanan" | "tambahan";

interface CartLine {
  menuSlug: string;
  qty: number;
}

const M3_SPRING = {
  type: "spring" as const,
  stiffness: 460,
  damping: 27,
  mass: 0.85,
};

function CustomerOrderInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { mobileTab, setMobileTab, setCartSummary } = useCustomerUi();

  const menuItems = useQuery(api.menu.listMenu);
  const createVerifiedOrder = useMutation(api.orders.createVerifiedWebsiteOrder);

  const [category, setCategory] = useState<CategoryFilter>("semua");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartHydrated, setCartHydrated] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [fulfillment, setFulfillment] = useState<
    "Makan di Tempat" | "Ambil di Kedai"
  >("Makan di Tempat");
  const [sauce, setSauce] = useState<string>(SAUCE_OPTIONS[0]);
  const [note, setNote] = useState("");

  // Payment Mockup Modal state
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [payMethod, setPayMethod] = useState<
    "QRIS Website" | "Transfer Website"
  >("QRIS Website");
  const [isPaying, setIsPaying] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Restore draft cart from sessionStorage
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(CUSTOMER_CART_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setCart(parsed);
      }
    } catch {}
    setCartHydrated(true);
  }, []);

  useEffect(() => {
    if (!cartHydrated) return;
    try {
      sessionStorage.setItem(CUSTOMER_CART_KEY, JSON.stringify(cart));
    } catch {}
  }, [cart, cartHydrated]);

  useEffect(() => {
    if (searchParams.get("tab") === "pesanan") {
      setMobileTab("pesanan");
    }
  }, [searchParams, setMobileTab]);

  const filteredMenu = useMemo(() => {
    if (!menuItems) return [];
    const q = search.trim().toLowerCase();
    return menuItems.filter((item) => {
      if (!item.available) return false;
      const matchCat = category === "semua" || item.category === category;
      const matchSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.desc.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [menuItems, category, search]);

  const resolvedCart = useMemo(() => {
    if (!menuItems) return [];
    return cart
      .map((line) => {
        const item = menuItems.find(
          (m) => m.slug === line.menuSlug && m.available
        );
        if (!item) return null;
        return {
          ...item,
          qty: line.qty,
          lineTotal: item.price * line.qty,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [cart, menuItems]);

  const totalItems = resolvedCart.reduce((sum, it) => sum + it.qty, 0);
  const totalAmount = resolvedCart.reduce((sum, it) => sum + it.lineTotal, 0);

  // Sync cart totals to persistent floating pill dock
  useEffect(() => {
    setCartSummary(totalItems, totalAmount);
  }, [totalItems, totalAmount, setCartSummary]);

  function adjustCart(menuSlug: string, delta: number) {
    setCart((prev) => {
      const idx = prev.findIndex((c) => c.menuSlug === menuSlug);
      if (idx === -1 && delta > 0) return [...prev, { menuSlug, qty: delta }];
      if (idx === -1) return prev;
      const nextQty = prev[idx].qty + delta;
      if (nextQty <= 0) return prev.filter((c) => c.menuSlug !== menuSlug);
      return prev.map((c, i) => (i === idx ? { ...c, qty: nextQty } : c));
    });
  }

  function handleOpenPayment() {
    setErrorMsg(null);
    if (resolvedCart.length === 0) return;
    if (!customerName.trim()) {
      setErrorMsg(
        "Masukkan nama Anda terlebih dahulu agar pesanan tidak tertukar."
      );
      return;
    }
    setPaymentModalOpen(true);
  }

  async function handleConfirmMockupPayment() {
    if (isPaying || resolvedCart.length === 0) return;
    setIsPaying(true);
    setErrorMsg(null);
    try {
      const res = await createVerifiedOrder({
        customer: customerName.trim(),
        fulfillment,
        sauce,
        note: note.trim(),
        paymentMethod: payMethod,
        items: resolvedCart.map((c) => ({ menuSlug: c.slug, qty: c.qty })),
      });
      localStorage.setItem(MY_ORDER_CODE_KEY, res.code);
      sessionStorage.removeItem(CUSTOMER_CART_KEY);
      setCart([]);
      setCartSummary(0, 0);
      setPaymentModalOpen(false);
      setMobileTab("menu");
      router.push(`/antrean?kode=${encodeURIComponent(res.code)}`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Gagal memverifikasi pesanan. Silakan coba lagi."
      );
    } finally {
      setIsPaying(false);
    }
  }

  return (
    <div className="cust-shell">
      <CustomerHeader active="order" />

      <main className="pos-layout cust-layout-responsive view-enter">
        {/* Left: Menu Catalog */}
        <section
          key={mobileTab === "menu" ? "catalog-active" : "catalog-bg"}
          className={`pos-catalog ${
            mobileTab === "pesanan" ? "is-mobile-hidden" : "view-enter"
          }`}
          aria-label="Katalog Menu Siomay Wiguna"
        >
          <div className="catalog-toolbar">
            <div>
              <h1 className="view-title" style={{ marginBottom: 10 }}>
                Pesan Siomay Wiguna
              </h1>
              <LayoutGroup id="m3-cust-cat-pills">
                <div
                  className="segmented"
                  role="tablist"
                  aria-label="Kategori Menu"
                >
                  {(
                    [
                      ["semua", "Semua"],
                      ["paket", "Paketan"],
                      ["prasmanan", "Prasmanan"],
                      ["tambahan", "Tambahan"],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={category === key}
                      className={`seg-btn ${category === key ? "is-active" : ""}`}
                      onClick={() => setCategory(key)}
                    >
                      {category === key && (
                        <motion.span
                          layoutId="m3-cust-cat-pill"
                          className="seg-pill-bg"
                          transition={M3_SPRING}
                        />
                      )}
                      {label}
                    </button>
                  ))}
                </div>
              </LayoutGroup>
            </div>

            <div className="search-field">
              <SearchIcon />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari menu siomay..."
                aria-label="Cari menu"
              />
            </div>
          </div>

          <div className="menu-grid">
            {!menuItems ? (
              <MenuGridSkeleton count={6} />
            ) : filteredMenu.length === 0 ? (
              <div className="empty-station" style={{ gridColumn: "1 / -1" }}>
                <h3>Menu tidak ditemukan</h3>
                <p>Coba kata kunci lain atau pilih kategori Semua.</p>
              </div>
            ) : (
              filteredMenu.map((item) => {
                const inCart = cart.find((c) => c.menuSlug === item.slug);
                const qty = inCart?.qty ?? 0;
                return (
                  <article
                    key={item._id}
                    className={`menu-tile ${qty > 0 ? "is-in-cart" : ""}`}
                    onClick={() => adjustCart(item.slug, 1)}
                  >
                    <h2 className="menu-name">{item.name}</h2>
                    <p className="menu-desc">{item.desc}</p>
                    <div className="menu-tile-bottom">
                      <span className="menu-price mono">
                        {formatRp(item.price)}
                      </span>
                      {qty > 0 ? (
                        <div
                          className="stepper"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            className="stepper-btn"
                            aria-label={`Kurangi ${item.name}`}
                            onClick={() => adjustCart(item.slug, -1)}
                          >
                            −
                          </button>
                          <span className="stepper-val mono">{qty}</span>
                          <button
                            type="button"
                            className="stepper-btn"
                            aria-label={`Tambah ${item.name}`}
                            onClick={() => adjustCart(item.slug, 1)}
                          >
                            +
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="btn-add-tile"
                          onClick={(e) => {
                            e.stopPropagation();
                            adjustCart(item.slug, 1);
                          }}
                        >
                          + Tambah
                        </button>
                      )}
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </section>

        {/* Right: Customer Order Cart */}
        <aside
          key={mobileTab === "pesanan" ? "ticket-active" : "ticket-bg"}
          className={`pos-ticket ${
            mobileTab === "pesanan" ? "is-mobile-active view-enter" : ""
          }`}
          aria-label="Pesanan Anda"
        >
          <div className="ticket-header">
            <div className="ticket-title-group">
              <h2 className="panel-title">Pesanan Anda</h2>
              <span className="badge-green">Tanpa Login</span>
            </div>
            {cart.length > 0 && (
              <button
                type="button"
                className="btn-ghost-sm"
                onClick={() => setCart([])}
              >
                Kosongkan
              </button>
            )}
          </div>

          <div className="ticket-form">
            <div
              className="channel-group"
              role="radiogroup"
              aria-label="Cara Pengambilan"
            >
              <button
                type="button"
                className={`channel-btn ${
                  fulfillment === "Makan di Tempat" ? "is-selected" : ""
                }`}
                onClick={() => setFulfillment("Makan di Tempat")}
              >
                Makan di Tempat
              </button>
              <button
                type="button"
                className={`channel-btn ${
                  fulfillment === "Ambil di Kedai" ? "is-selected" : ""
                }`}
                onClick={() => setFulfillment("Ambil di Kedai")}
              >
                Bawa Pulang
              </button>
            </div>

            <div className="form-row">
              <div className="field">
                <label htmlFor="custName">Nama Pemesan</label>
                <input
                  id="custName"
                  type="text"
                  value={customerName}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder="Mis. Diana / Meja 4"
                />
              </div>
              <div className="field">
                <label htmlFor="custSauce">Bumbu Kacang</label>
                <select
                  id="custSauce"
                  value={sauce}
                  onChange={(e) => setSauce(e.target.value)}
                >
                  {SAUCE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="field">
              <label htmlFor="custNote">Catatan (Opsional)</label>
              <input
                id="custNote"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Contoh: Tambah jeruk limau"
              />
            </div>

            {errorMsg && <div className="login-error">{errorMsg}</div>}
          </div>

          <div className="cart-list">
            {resolvedCart.length === 0 ? (
              <div className="cart-empty">
                <strong>Keranjang masih kosong</strong>
                <p>Pilih menu Paketan atau Prasmanan Satuan terlebih dahulu.</p>
                {mobileTab === "pesanan" && (
                  <button
                    type="button"
                    className="btn-tonal-sm"
                    style={{ marginTop: 10 }}
                    onClick={() => setMobileTab("menu")}
                  >
                    Pilih Menu
                  </button>
                )}
              </div>
            ) : (
              resolvedCart.map((it) => (
                <div key={it.slug} className="cart-row">
                  <div className="cart-row-info">
                    <span className="cart-row-name">{it.name}</span>
                    <span className="cart-row-sub mono">
                      {it.qty} × {formatRp(it.price)}
                    </span>
                  </div>
                  <div className="cart-row-right">
                    <div className="stepper">
                      <button
                        type="button"
                        className="stepper-btn"
                        aria-label={`Kurangi ${it.name}`}
                        onClick={() => adjustCart(it.slug, -1)}
                      >
                        −
                      </button>
                      <span className="stepper-val mono">{it.qty}</span>
                      <button
                        type="button"
                        className="stepper-btn"
                        aria-label={`Tambah ${it.name}`}
                        onClick={() => adjustCart(it.slug, 1)}
                      >
                        +
                      </button>
                    </div>
                    <span className="cart-row-total mono">
                      {formatRp(it.lineTotal)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="ticket-footer">
            <div className="summary-total">
              <div>
                <span className="summary-label">Total</span>
                <span className="summary-count mono">{totalItems} item</span>
              </div>
              <strong className="summary-price mono">
                {formatRp(totalAmount)}
              </strong>
            </div>
            <button
              type="button"
              className="btn-primary btn-block"
              disabled={resolvedCart.length === 0}
              onClick={handleOpenPayment}
            >
              <span>Lanjut ke Pembayaran</span>
              <ArrowRightIcon />
            </button>
          </div>
        </aside>
      </main>

      {/* M3 Expressive Payment Verification Dialog */}
      <AnimatePresence>
        {paymentModalOpen && (
          <motion.div
            className="modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="payModalTitle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => {
              if (e.target === e.currentTarget && !isPaying) {
                setPaymentModalOpen(false);
              }
            }}
          >
            <motion.div
              className="modal-card"
              initial={{ opacity: 0, scale: 0.92, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={M3_SPRING}
            >
              <div className="dialog-head">
                <h3 id="payModalTitle">Verifikasi Pembayaran</h3>
                <span className="badge-amber">Simulasi Bayar</span>
              </div>

              <p
                style={{
                  margin: 0,
                  fontSize: 13.5,
                  color: "var(--md-sys-color-on-surface-variant)",
                }}
              >
                Pesanan atas nama <strong>{customerName.trim()}</strong> akan
                langsung masuk ke dapur Siomay Wiguna setelah pembayaran
                terverifikasi.
              </p>

              <div
                className="channel-group"
                role="radiogroup"
                aria-label="Metode Pembayaran Online"
              >
                <button
                  type="button"
                  className={`channel-btn ${
                    payMethod === "QRIS Website" ? "is-selected" : ""
                  }`}
                  onClick={() => setPayMethod("QRIS Website")}
                >
                  QRIS
                </button>
                <button
                  type="button"
                  className={`channel-btn ${
                    payMethod === "Transfer Website" ? "is-selected" : ""
                  }`}
                  onClick={() => setPayMethod("Transfer Website")}
                >
                  Transfer Bank
                </button>
              </div>

              {payMethod === "QRIS Website" ? (
                <div className="noncash-box">
                  <div className="qris-pattern">
                    <QrCodeIcon />
                  </div>
                  <div>
                    <strong>QRIS Siomay Wiguna</strong>
                    <p
                      style={{
                        margin: "4px 0 0",
                        fontSize: 13,
                        color: "var(--md-sys-color-on-surface-variant)",
                      }}
                    >
                      Pindai kode QRIS untuk membayar{" "}
                      <strong className="mono">{formatRp(totalAmount)}</strong>.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="noncash-box">
                  <div>
                    <strong>Virtual Account Bank BJB / BCA</strong>
                    <p
                      style={{
                        margin: "4px 0 0",
                        fontSize: 13,
                        color: "var(--md-sys-color-on-surface-variant)",
                      }}
                    >
                      a.n. Wiguna Igi • No. VA{" "}
                      <strong className="mono">8801 0812 4490</strong>
                      <br />
                      Nominal tepat:{" "}
                      <strong className="mono">{formatRp(totalAmount)}</strong>
                    </p>
                  </div>
                </div>
              )}

              <div className="thermal-preview">
                {resolvedCart.map((it) => (
                  <div key={it.slug} className="thermal-row">
                    <span>
                      {it.qty}× {it.name}
                    </span>
                    <span className="mono">{formatRp(it.lineTotal)}</span>
                  </div>
                ))}
                <div
                  className="thermal-row"
                  style={{
                    borderTop: "1px dashed var(--md-sys-color-outline)",
                    paddingTop: 8,
                    marginTop: 4,
                  }}
                >
                  <strong>Total Pembayaran</strong>
                  <strong
                    className="mono"
                    style={{ color: "var(--md-sys-color-primary)" }}
                  >
                    {formatRp(totalAmount)}
                  </strong>
                </div>
              </div>

              {errorMsg && <div className="login-error">{errorMsg}</div>}

              <div className="dialog-actions">
                <button
                  type="button"
                  className="btn-secondary-sm"
                  disabled={isPaying}
                  onClick={() => setPaymentModalOpen(false)}
                >
                  Batal
                </button>
                <button
                  type="button"
                  className="btn-primary-sm"
                  disabled={isPaying}
                  onClick={handleConfirmMockupPayment}
                >
                  <CheckIcon />
                  <span>
                    {isPaying ? "Memverifikasi..." : "Simulasi Sudah Bayar"}
                  </span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function CustomerOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="cust-shell">
          <CustomerHeader active="order" />
          <main className="pos-layout cust-layout-responsive">
            <section className="pos-catalog">
              <div className="menu-grid">
                <MenuGridSkeleton count={6} />
              </div>
            </section>
          </main>
        </div>
      }
    >
      <CustomerOrderInner />
    </Suspense>
  );
}
