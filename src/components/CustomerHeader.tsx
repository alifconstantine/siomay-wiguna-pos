"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useQuery } from "convex/react";
import { LayoutGroup, motion } from "motion/react";
import { api } from "@convex/_generated/api";
import { WigunaEmblem } from "@/components/Icons";
import { useCustomerUi } from "@/components/CustomerUiContext";
import { getCurrentWibTime } from "@/lib/format";

interface CustomerHeaderProps {
  active: "order" | "queue";
}

export function CustomerHeader({ active }: CustomerHeaderProps) {
  const orders = useQuery(api.orders.listOrders);
  const { setMobileTab } = useCustomerUi();
  const [clock, setClock] = useState("12:00 WIB");

  useEffect(() => {
    setClock(getCurrentWibTime());
    const id = setInterval(() => setClock(getCurrentWibTime()), 30000);
    return () => clearInterval(id);
  }, []);

  const activeQueueCount = orders
    ? orders.filter((o) => o.status !== "selesai").length
    : 0;

  return (
    <header className="cust-header">
      <Link href="/" className="cust-brand" onClick={() => setMobileTab("menu")}>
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

      {/* Desktop / Tablet M3 Expressive Pill Tabs */}
      <LayoutGroup id="m3-desktop-cust-tabs">
        <nav className="cust-tabs" aria-label="Menu Pelanggan">
          <Link
            href="/"
            className={`cust-tab ${active === "order" ? "is-active" : ""}`}
            onClick={() => setMobileTab("menu")}
          >
            {active === "order" && (
              <motion.span
                layoutId="m3-desktop-tab-pill"
                className="cust-tab-pill-bg"
                transition={{
                  type: "spring",
                  stiffness: 460,
                  damping: 28,
                }}
              />
            )}
            <span>Pesan Menu</span>
          </Link>
          <Link
            href="/antrean"
            className={`cust-tab ${active === "queue" ? "is-active" : ""}`}
          >
            {active === "queue" && (
              <motion.span
                layoutId="m3-desktop-tab-pill"
                className="cust-tab-pill-bg"
                transition={{
                  type: "spring",
                  stiffness: 460,
                  damping: 28,
                }}
              />
            )}
            <span>Antrean</span>
            {activeQueueCount > 0 && (
              <span className="cust-tab-badge mono">{activeQueueCount}</span>
            )}
          </Link>
        </nav>
      </LayoutGroup>

      <div className="cust-header-right">
        <span className="cust-clock mono">{clock}</span>
        <Link href="/login" className="cust-staff-link">
          POS Staf
        </Link>
      </div>
    </header>
  );
}
