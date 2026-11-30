export const STAFF_TOKEN_KEY = "siomay_wiguna_staff_token";
export const MY_ORDER_CODE_KEY = "siomay_wiguna_my_order_code";
export const CUSTOMER_CART_KEY = "siomay_wiguna_customer_cart";

export const SAUCE_OPTIONS = [
  "Bumbu Pisah • Sedang",
  "Bumbu Pisah • Pedas",
  "Bumbu Campur • Sedang",
  "Bumbu Campur • Pedas",
  "Tanpa Pedas (Manis)",
] as const;

export const FULFILLMENT_OPTIONS = [
  "Makan di Tempat",
  "Bawa Pulang",
  "Delivery Order",
] as const;

export type FulfillmentType = (typeof FULFILLMENT_OPTIONS)[number];

export const PICKUP_SLOTS = [
  "Sekarang",
  "12:30 WIB",
  "15:00 WIB",
  "17:00 WIB",
] as const;

export interface OrderItem {
  menuSlug: string;
  name: string;
  qty: number;
  price: number;
  checked: boolean;
}

export interface OrderRecord {
  _id: string;
  code: string;
  channel: "WEB" | "DI";
  customer: string;
  pickupSlot: string;
  fulfillment: string;
  deliveryAddress?: string;
  deliveryPhone?: string;
  sauce: string;
  note: string;
  createdAtText: string;
  status: "masuk" | "packing" | "siap_bayar" | "selesai";
  paymentStatus: "belum_bayar" | "lunas";
  paymentMethod?: string;
  paidAmount: number;
  paidAtText?: string;
  portions: number;
  items: OrderItem[];
  sauceChecked: boolean;
  createdAtMs: number;
}

export function formatRp(amount: number): string {
  return "Rp" + Math.round(amount).toLocaleString("id-ID");
}

export function getOrderTotal(items: { qty: number; price: number }[]): number {
  return items.reduce((sum, it) => sum + it.qty * it.price, 0);
}

export function getChannelLabel(channel: "WEB" | "DI"): string {
  return channel === "WEB" ? "Website" : "Langsung";
}

export function getChecklistStats(order: {
  items: { checked: boolean }[];
  sauceChecked: boolean;
}) {
  const total = order.items.length + 1;
  const checked =
    order.items.filter((i) => i.checked).length + (order.sauceChecked ? 1 : 0);
  return { checked, total, complete: checked === total };
}

export function getCurrentWibTime(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return `${hh}:${mm} WIB`;
}
