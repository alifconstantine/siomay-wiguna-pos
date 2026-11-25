"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import {
  BagIcon,
  BoardIcon,
  MenuGridIcon,
  WigunaEmblem,
} from "@/components/Icons";
import { formatRp, getCurrentWibTime } from "@/lib/format";

interface CustomerHeaderProps {
  active: "order" | "queue";
  mobileTab?: "menu" | "pesanan" | "antrean";
  cartCount?: number;
  cartTotal?: number;
  onSelectMenu?: () => void;
  onSelectPesanan?: () => void;
}

export function CustomerHeader({
  active,
  mobileTab,
  cartCount = 0,
  cartTotal = 0,
  onSelectMenu,
  onSelectPesanan,
}: CustomerHeaderProps) {
  const orders = useQuery(api.orders.listOrders);
  const [clock, setClock] = useState("12:00 WIB");

  useEffect(() => {
    setClock(getCurrentWibTime());
    const id = setInterval(() => setClock(getCurrentWibTime()), 30000);
    return () => clearInterval(id);
  }, []);

  const activeQueueCount = orders
    ? orders.filter((o) => o.status !== "selesai").length
    : 0;

  const currentMobileTab =
    mobileTab ?? (active === "queue" ? "antrean" : "menu");

  const showPriceBubble =
    cartCount > 0 && currentMobileTab !== "pesanan";

  return (
    <>
      <header className="cust-header">
        <Link href="/" className="cust-brand" onClick={() => onSelectMenu?.()}>
          <div className="brand-emblem">
            <WigunaEmblem />
          </div>
          <div>
            <span className="cust-title" style={{ display: "block" }}>
              Siomay Wiguna
            </span>
            <span className="cust-sub">Jl. Cilolohan No. 2, Tasikmalaya</span>
          </div>
        </Link>

        {/* Desktop / Tablet Top Tabs */}
        <nav className="cust-tabs" aria-label="Menu Pelanggan">
          <Link
            href="/"
            className={`cust-tab ${active === "order" ? "is-active" : ""}`}
          >
            Pesan Menu
          </Link>
          <Link
            href="/antrean"
            className={`cust-tab ${active === "queue" ? "is-active" : ""}`}
          >
            Antrean
            {activeQueueCount > 0 && (
              <span className="cust-tab-badge mono">{activeQueueCount}</span>
            )}
          </Link>
        </nav>

        <div className="cust-header-right">
          <span className="cust-clock mono">{clock}</span>
          <Link href="/login" className="cust-staff-link">
            POS Staf
          </Link>
        </div>
      </header>

      {/* Mobile 3-Tab Bottom Navigation Bar with Centered Speech-Bubble Price Callout */}
      <nav className="cust-bottom-nav" aria-label="Navigasi Pelanggan Mobile">
        {/* Tab 1: Menu */}
        {onSelectMenu ? (
          <button
            type="button"
            className={`cust-bottom-item ${
              currentMobileTab === "menu" ? "is-active" : ""
            }`}
            onClick={onSelectMenu}
          >
            <MenuGridIcon className="w-5 h-5" />
            <span>Menu</span>
          </button>
        ) : (
          <Link
            href="/"
            className={`cust-bottom-item ${
              currentMobileTab === "menu" ? "is-active" : ""
            }`}
          >
            <MenuGridIcon className="w-5 h-5" />
            <span>Menu</span>
          </Link>
        )}

        {/* Tab 2 (Center): Pesanan + Message-Callout Price Bubble */}
        <div className="cust-bottom-slot">
          {showPriceBubble &&
            (onSelectPesanan ? (
              <button
                type="button"
                className="price-callout"
                onClick={onSelectPesanan}
                aria-label={`Lihat pesanan sebesar ${formatRp(cartTotal)}`}
              >
                <span className="price-callout-val mono">
                  {formatRp(cartTotal)}
                </span>
              </button>
            ) : (
              <Link
                href="/?tab=pesanan"
                className="price-callout"
                aria-label={`Lihat pesanan sebesar ${formatRp(cartTotal)}`}
              >
                <span className="price-callout-val mono">
                  {formatRp(cartTotal)}
                </span>
              </Link>
            ))}

          {onSelectPesanan ? (
            <button
              type="button"
              className={`cust-bottom-item ${
                currentMobileTab === "pesanan" ? "is-active" : ""
              }`}
              onClick={onSelectPesanan}
            >
              <span className="cust-bottom-icon-wrap">
                <BagIcon className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="cust-bottom-badge mono">{cartCount}</span>
                )}
              </span>
              <span>Pesanan</span>
            </button>
          ) : (
            <Link
              href="/?tab=pesanan"
              className={`cust-bottom-item ${
                currentMobileTab === "pesanan" ? "is-active" : ""
              }`}
            >
              <span className="cust-bottom-icon-wrap">
                <BagIcon className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="cust-bottom-badge mono">{cartCount}</span>
                )}
              </span>
              <span>Pesanan</span>
            </Link>
          )}
        </div>

        {/* Tab 3: Antrean */}
        <Link
          href="/antrean"
          className={`cust-bottom-item ${
            currentMobileTab === "antrean" ? "is-active" : ""
          }`}
        >
          <span className="cust-bottom-icon-wrap">
            <BoardIcon className="w-5 h-5" />
            {activeQueueCount > 0 && (
              <span className="cust-bottom-badge mono">{activeQueueCount}</span>
            )}
          </span>
          <span>Antrean</span>
        </Link>
      </nav>
    </>
  );
}
