import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

function formatNowWib() {
  // Format HH:mm in WIB (UTC+7) reliably on Convex runtime
  const wib = new Date(Date.now() + 7 * 60 * 60 * 1000);
  const hh = String(wib.getUTCHours()).padStart(2, "0");
  const mm = String(wib.getUTCMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

export const listOrders = query({
  args: {},
  handler: async (ctx) => {
    const orders = await ctx.db
      .query("orders")
      .withIndex("by_created")
      .order("desc")
      .collect();
    return orders;
  },
});

export const getOrderByCode = query({
  args: { code: v.string() },
  handler: async (ctx, args) => {
    const cleaned = args.code.trim().replace(/^#/, "").toUpperCase();
    if (!cleaned) return null;
    return await ctx.db
      .query("orders")
      .withIndex("by_code", (q) => q.eq("code", cleaned))
      .first();
  },
});

export const getConfig = query({
  args: {},
  handler: async (ctx) => {
    const config = await ctx.db
      .query("appConfig")
      .withIndex("by_key", (q) => q.eq("key", "main"))
      .first();
    return (
      config ?? {
        key: "main",
        nextWebSeq: 101,
        nextDiSeq: 201,
        coBasePortions: 0,
        coTarget: 600,
      }
    );
  },
});

/**
 * Customer Website Order — ONLY persisted after mockup payment verification.
 * Enters POS immediately as channel="WEB", paymentStatus="lunas", status="masuk".
 */
export const createVerifiedWebsiteOrder = mutation({
  args: {
    customer: v.string(),
    fulfillment: v.string(),
    deliveryAddress: v.optional(v.string()),
    deliveryPhone: v.optional(v.string()),
    sauce: v.string(),
    note: v.string(),
    paymentMethod: v.string(),
    items: v.array(
      v.object({
        menuSlug: v.string(),
        qty: v.number(),
      })
    ),
  },
  handler: async (ctx, args) => {
    if (args.items.length === 0) {
      throw new Error("Keranjang pesanan masih kosong.");
    }

    const menuList = await ctx.db.query("menuItems").collect();
    const menuMap = new Map(menuList.map((m) => [m.slug, m]));

    let totalAmount = 0;
    let totalPortions = 0;
    const resolvedItems = args.items.map((it) => {
      const m = menuMap.get(it.menuSlug);
      if (!m) throw new Error(`Menu ${it.menuSlug} tidak ditemukan.`);
      totalAmount += m.price * it.qty;
      totalPortions += m.portions * it.qty;
      return {
        menuSlug: m.slug,
        name: m.name,
        qty: it.qty,
        price: m.price,
        checked: false,
      };
    });

    const config = await ctx.db
      .query("appConfig")
      .withIndex("by_key", (q) => q.eq("key", "main"))
      .first();

    const seq = config ? config.nextWebSeq : 101;
    const code = `WB-${seq}`;

    if (config) {
      await ctx.db.patch(config._id, { nextWebSeq: seq + 1 });
    } else {
      await ctx.db.insert("appConfig", {
        key: "main",
        nextWebSeq: seq + 1,
        nextDiSeq: 201,
        coBasePortions: 0,
        coTarget: 600,
      });
    }

    const nowText = formatNowWib();
    const orderId = await ctx.db.insert("orders", {
      code,
      channel: "WEB",
      customer: args.customer.trim() || "Pelanggan Website",
      pickupSlot: "Sekarang",
      fulfillment: args.fulfillment,
      deliveryAddress: args.deliveryAddress?.trim() || undefined,
      deliveryPhone: args.deliveryPhone?.trim() || undefined,
      sauce: args.sauce,
      note: args.note.trim(),
      createdAtText: nowText,
      status: "masuk",
      paymentStatus: "lunas",
      paymentMethod: args.paymentMethod,
      paidAmount: totalAmount,
      paidAtText: nowText,
      portions: Math.max(1, Math.round(totalPortions)),
      items: resolvedItems,
      sauceChecked: false,
      createdAtMs: Date.now(),
    });

    return { orderId, code, totalAmount };
  },
});

/**
 * Staff POS Order — Supports Langsung ("DI", unpaid until Kasir) or Website manual entry ("WEB").
 */
export const createStaffOrder = mutation({
  args: {
    channel: v.union(v.literal("WEB"), v.literal("DI")),
    customer: v.string(),
    pickupSlot: v.string(),
    fulfillment: v.string(),
    deliveryAddress: v.optional(v.string()),
    deliveryPhone: v.optional(v.string()),
    sauce: v.string(),
    note: v.string(),
    items: v.array(
      v.object({
        menuSlug: v.string(),
        qty: v.number(),
      })
    ),
  },
  handler: async (ctx, args) => {
    if (args.items.length === 0) {
      throw new Error("Keranjang pesanan masih kosong.");
    }

    const menuList = await ctx.db.query("menuItems").collect();
    const menuMap = new Map(menuList.map((m) => [m.slug, m]));

    let totalAmount = 0;
    let totalPortions = 0;
    const resolvedItems = args.items.map((it) => {
      const m = menuMap.get(it.menuSlug);
      if (!m) throw new Error(`Menu ${it.menuSlug} tidak ditemukan.`);
      totalAmount += m.price * it.qty;
      totalPortions += m.portions * it.qty;
      return {
        menuSlug: m.slug,
        name: m.name,
        qty: it.qty,
        price: m.price,
        checked: false,
      };
    });

    const config = await ctx.db
      .query("appConfig")
      .withIndex("by_key", (q) => q.eq("key", "main"))
      .first();

    const isWeb = args.channel === "WEB";
    const seq = isWeb
      ? (config?.nextWebSeq ?? 101)
      : (config?.nextDiSeq ?? 201);
    const code = `${isWeb ? "WB" : "DI"}-${seq}`;

    if (config) {
      await ctx.db.patch(
        config._id,
        isWeb ? { nextWebSeq: seq + 1 } : { nextDiSeq: seq + 1 }
      );
    }

    const nowText = formatNowWib();
    const orderId = await ctx.db.insert("orders", {
      code,
      channel: args.channel,
      customer:
        args.customer.trim() ||
        (isWeb ? "Pelanggan Website" : "Pelanggan Langsung"),
      pickupSlot: args.pickupSlot,
      fulfillment: args.fulfillment,
      deliveryAddress: args.deliveryAddress?.trim() || undefined,
      deliveryPhone: args.deliveryPhone?.trim() || undefined,
      sauce: args.sauce,
      note: args.note.trim(),
      createdAtText: nowText,
      status: "masuk",
      paymentStatus: isWeb ? "lunas" : "belum_bayar",
      paymentMethod: isWeb ? "QRIS Website" : undefined,
      paidAmount: isWeb ? totalAmount : 0,
      paidAtText: isWeb ? nowText : undefined,
      portions: Math.max(1, Math.round(totalPortions)),
      items: resolvedItems,
      sauceChecked: false,
      createdAtMs: Date.now(),
    });

    return { orderId, code };
  },
});

export const startPacking = mutation({
  args: { orderId: v.id("orders") },
  handler: async (ctx, args) => {
    const order = await ctx.db.get(args.orderId);
    if (!order) return;
    if (order.status === "masuk") {
      await ctx.db.patch(order._id, { status: "packing" });
    }
  },
});

export const togglePackingItem = mutation({
  args: {
    orderId: v.id("orders"),
    itemIndex: v.number(),
  },
  handler: async (ctx, args) => {
    const order = await ctx.db.get(args.orderId);
    if (!order) return;
    const nextItems = order.items.map((it, idx) =>
      idx === args.itemIndex ? { ...it, checked: !it.checked } : it
    );
    await ctx.db.patch(order._id, {
      status: order.status === "masuk" ? "packing" : order.status,
      items: nextItems,
    });
  },
});

export const togglePackingSauce = mutation({
  args: { orderId: v.id("orders") },
  handler: async (ctx, args) => {
    const order = await ctx.db.get(args.orderId);
    if (!order) return;
    await ctx.db.patch(order._id, {
      status: order.status === "masuk" ? "packing" : order.status,
      sauceChecked: !order.sauceChecked,
    });
  },
});

export const checkAllPacking = mutation({
  args: { orderId: v.id("orders") },
  handler: async (ctx, args) => {
    const order = await ctx.db.get(args.orderId);
    if (!order) return;
    await ctx.db.patch(order._id, {
      status: "packing",
      items: order.items.map((it) => ({ ...it, checked: true })),
      sauceChecked: true,
    });
  },
});

export const sendToCashier = mutation({
  args: { orderId: v.id("orders") },
  handler: async (ctx, args) => {
    const order = await ctx.db.get(args.orderId);
    if (!order) return { ok: false };
    const allChecked =
      order.sauceChecked && order.items.every((it) => it.checked);
    if (!allChecked) return { ok: false };
    await ctx.db.patch(order._id, { status: "siap_bayar" });
    return { ok: true };
  },
});

export const completeCashierOrder = mutation({
  args: {
    orderId: v.id("orders"),
    paymentMethod: v.optional(v.string()),
    paidAmount: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const order = await ctx.db.get(args.orderId);
    if (!order) return { ok: false };
    const total = order.items.reduce((sum, it) => sum + it.qty * it.price, 0);

    // Already paid online via Website -> just hand over & finish without double charging
    if (order.paymentStatus === "lunas") {
      await ctx.db.patch(order._id, {
        status: "selesai",
      });
      return { ok: true };
    }

    const method = args.paymentMethod || "Tunai";
    const paid = method === "Tunai" ? (args.paidAmount ?? total) : total;
    if (method === "Tunai" && paid < total) {
      return { ok: false };
    }

    await ctx.db.patch(order._id, {
      status: "selesai",
      paymentStatus: "lunas",
      paymentMethod: method,
      paidAmount: paid,
      paidAtText: formatNowWib(),
    });
    return { ok: true };
  },
});
