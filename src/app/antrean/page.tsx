"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery } from "convex/react";
import { motion } from "motion/react";
import { api } from "@convex/_generated/api";
import { CustomerHeader } from "@/components/CustomerHeader";
import { useCustomerUi } from "@/components/CustomerUiContext";
import { QueueSectionSkeleton } from "@/components/Skeletons";
import {
  CUSTOMER_CART_KEY,
  formatRp,
  getOrderTotal,
  MY_ORDER_CODE_KEY,
} from "@/lib/format";

function QueueContent() {
  const searchParams = useSearchParams();
  const { setCartSummary, setMobileTab } = useCustomerUi();
  const orders = useQuery(api.orders.listOrders);
  const menuItems = useQuery(api.menu.listMenu);

  const [trackedCode, setTrackedCode] = useState<string>("");
  const [codeInput, setCodeInput] = useState<string>("");
  const [savedCart, setSavedCart] = useState<
    { menuSlug: string; qty: number }[]
  >([]);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(CUSTOMER_CART_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setSavedCart(parsed);
      }
    } catch {}
  }, []);

  useEffect(() => {
    const fromUrl = searchParams.get("kode");
    if (fromUrl) {
      const cleaned = fromUrl.trim().replace(/^#/, "").toUpperCase();
      setTrackedCode(cleaned);
      setCodeInput(cleaned);
      localStorage.setItem(MY_ORDER_CODE_KEY, cleaned);
      return;
    }
    const saved = localStorage.getItem(MY_ORDER_CODE_KEY);
    if (saved) {
      setTrackedCode(saved);
      setCodeInput(saved);
    }
  }, [searchParams]);

  const { cartCount, cartTotal } = useMemo(() => {
    if (!menuItems || savedCart.length === 0)
      return { cartCount: 0, cartTotal: 0 };
    let count = 0;
    let total = 0;
    for (const line of savedCart) {
      const m = menuItems.find((x) => x.slug === line.menuSlug && x.available);
      if (m) {
        count += line.qty;
        total += m.price * line.qty;
      }
    }
    return { cartCount: count, cartTotal: total };
  }, [savedCart, menuItems]);

  useEffect(() => {
    setCartSummary(cartCount, cartTotal);
  }, [cartCount, cartTotal, setCartSummary]);

  const readyOrders = orders
    ? orders.filter((o) => o.status === "siap_bayar")
    : [];
  const preparingOrders = orders
    ? orders.filter((o) => o.status === "packing" || o.status === "masuk")
    : [];

  const trackedOrder =
    orders && trackedCode
      ? orders.find((o) => o.code.toUpperCase() === trackedCode.toUpperCase())
      : null;

  const statusRank: Record<string, number> = {
    masuk: 1,
    packing: 2,
    siap_bayar: 3,
    selesai: 4,
  };

  const statusText: Record<string, string> = {
    masuk:
      "Pembayaran terverifikasi. Pesanan Anda sudah masuk antrean dapur.",
    packing:
      "Staf sedang menyiapkan dan memeriksa kelengkapan pesanan Anda.",
    siap_bayar:
      "Pesanan Anda sudah siap! Silakan tunjukkan kode ini di meja kasir.",
    selesai:
      "Pesanan telah diserahkan. Terima kasih sudah memesan Siomay Wiguna!",
  };

  function handleTrackSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = codeInput.trim().replace(/^#/, "").toUpperCase();
    setTrackedCode(cleaned);
    if (cleaned) {
      localStorage.setItem(MY_ORDER_CODE_KEY, cleaned);
    } else {
      localStorage.removeItem(MY_ORDER_CODE_KEY);
    }
  }

  return (
    <div className="cust-shell">
      <CustomerHeader active="queue" />

      <main className="queue-page view-enter">
        <div className="queue-container">
          <div className="queue-top-bar">
            <div>
              <h1 className="queue-heading">Antrean Pesanan Siomay Wiguna</h1>
              <p className="queue-lead">
                Status diperbarui otomatis saat pesanan diproses di dapur dan
                kasir.
              </p>
            </div>

            <form className="track-form" onSubmit={handleTrackSubmit}>
              <input
                type="text"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
                placeholder="Cek kode (WB-101)"
                aria-label="Lacak kode pesanan"
              />
              <button type="submit" className="btn-tonal-sm">
                Lacak
              </button>
              <Link
                href="/"
                className="btn-primary-sm"
                onClick={() => setMobileTab("menu")}
              >
                + Pesan Lagi
              </Link>
            </form>
          </div>

          {trackedOrder && (
            <motion.section
              className="tracker-card"
              aria-label="Status Pesanan Anda"
              initial={{ opacity: 0, y: 12, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 420, damping: 28 }}
            >
              <div className="tracker-head">
                <div>
                  <div className="tracker-id-row">
                    <span className="tracker-code mono">
                      #{trackedOrder.code}
                    </span>
                    <span className="badge-green">
                      {trackedOrder.paymentStatus === "lunas"
                        ? `Lunas • ${trackedOrder.paymentMethod || "Website"}`
                        : "Bayar di Kasir"}
                    </span>
                  </div>
                  <p className="tracker-customer">
                    {trackedOrder.customer} • {trackedOrder.fulfillment}
                  </p>
                  {trackedOrder.fulfillment === "Delivery Order" &&
                    trackedOrder.deliveryAddress && (
                      <p className="tracker-status-msg">
                        Alamat: {trackedOrder.deliveryAddress}
                        {trackedOrder.deliveryPhone
                          ? ` (${trackedOrder.deliveryPhone})`
                          : ""}
                      </p>
                    )}
                  <p className="tracker-status-msg">
                    {statusText[trackedOrder.status]}
                  </p>
                </div>
                <button
                  type="button"
                  className="btn-ghost-sm"
                  onClick={() => {
                    setTrackedCode("");
                    setCodeInput("");
                    localStorage.removeItem(MY_ORDER_CODE_KEY);
                  }}
                >
                  Tutup Pelacak
                </button>
              </div>

              <div className="tracker-stepper">
                {[
                  { rank: 1, label: "Pesanan Masuk" },
                  { rank: 2, label: "Sedang Dipacking" },
                  { rank: 3, label: "Siap Diambil" },
                ].map((step) => {
                  const current = statusRank[trackedOrder.status] ?? 1;
                  const cls =
                    current > step.rank
                      ? "is-done"
                      : current === step.rank
                      ? "is-current"
                      : "";
                  return (
                    <div key={step.rank} className={`tracker-step ${cls}`}>
                      <span className="step-num">{step.rank}</span>
                      <span>{step.label}</span>
                    </div>
                  );
                })}
              </div>

              <div className="tracker-items-line">
                <span>
                  {trackedOrder.items
                    .map((it) => `${it.qty}× ${it.name}`)
                    .join(" • ")}
                </span>
                <strong
                  className="mono"
                  style={{ color: "var(--md-sys-color-primary)" }}
                >
                  {formatRp(getOrderTotal(trackedOrder.items))}
                </strong>
              </div>
            </motion.section>
          )}

          {/* Section 1: Ready */}
          <section
            className="queue-section queue-section--ready"
            aria-label="Pesanan Siap Diambil"
          >
            <div className="queue-section-head">
              <h2>Siap Diambil di Kasir</h2>
              <span className="badge-green mono">
                {readyOrders.length} siap
              </span>
            </div>

            {!orders ? (
              <QueueSectionSkeleton count={2} />
            ) : readyOrders.length === 0 ? (
              <p className="queue-lead">
                Belum ada nomor antrean yang siap diambil.
              </p>
            ) : (
              <div className="ready-grid">
                {readyOrders.map((o) => {
                  const isMine =
                    trackedCode &&
                    o.code.toUpperCase() === trackedCode.toUpperCase();
                  return (
                    <motion.div
                      key={o._id}
                      layout
                      className={`ready-tile ${isMine ? "is-mine" : ""}`}
                    >
                      <span className="ready-tile-code mono">#{o.code}</span>
                      <span className="ready-tile-name">{o.customer}</span>
                      <span className="ready-tile-sub">
                        {o.paymentStatus === "lunas"
                          ? "Sudah Lunas • Langsung Ambil"
                          : o.fulfillment}
                      </span>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Section 2: Preparing */}
          <section
            className="queue-section"
            aria-label="Pesanan Sedang Disiapkan"
          >
            <div className="queue-section-head">
              <h2>Sedang Disiapkan</h2>
              <span className="badge-amber mono">
                {preparingOrders.length} diproses
              </span>
            </div>

            {!orders ? (
              <QueueSectionSkeleton count={3} />
            ) : preparingOrders.length === 0 ? (
              <p className="queue-lead">
                Belum ada pesanan yang sedang diproses.
              </p>
            ) : (
              <div className="prep-list">
                {preparingOrders.map((o) => {
                  const isMine =
                    trackedCode &&
                    o.code.toUpperCase() === trackedCode.toUpperCase();
                  return (
                    <motion.div
                      key={o._id}
                      layout
                      className={`prep-tile ${isMine ? "is-mine" : ""}`}
                    >
                      <div>
                        <span className="prep-code mono">#{o.code}</span>
                        <span className="prep-name">{o.customer}</span>
                      </div>
                      <span
                        className={
                          o.status === "packing" ? "badge-amber" : "badge-blue"
                        }
                      >
                        {o.status === "packing" ? "Dipacking" : "Antre"}
                      </span>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default function CustomerQueuePage() {
  return (
    <Suspense
      fallback={
        <div className="cust-shell">
          <CustomerHeader active="queue" />
          <main className="queue-page">
            <div className="queue-container">
              <section className="queue-section">
                <QueueSectionSkeleton count={3} />
              </section>
            </div>
          </main>
        </div>
      }
    >
      <QueueContent />
    </Suspense>
  );
}
