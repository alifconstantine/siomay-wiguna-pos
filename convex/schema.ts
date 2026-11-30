import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  menuCategories: defineTable({
    slug: v.string(),
    name: v.string(),
    sortOrder: v.number(),
  }).index("by_slug", ["slug"]),

  menuItems: defineTable({
    slug: v.string(),
    name: v.string(),
    category: v.string(),
    price: v.number(),
    portions: v.number(),
    desc: v.string(),
    imageUrl: v.optional(v.string()),
    imageStorageId: v.optional(v.id("_storage")),
    available: v.boolean(),
    sortOrder: v.number(),
  }).index("by_slug", ["slug"]),

  orders: defineTable({
    code: v.string(),
    channel: v.union(v.literal("WEB"), v.literal("DI")),
    customer: v.string(),
    pickupSlot: v.string(),
    fulfillment: v.string(),
    deliveryAddress: v.optional(v.string()),
    deliveryPhone: v.optional(v.string()),
    sauce: v.string(),
    note: v.string(),
    createdAtText: v.string(),
    status: v.union(
      v.literal("masuk"),
      v.literal("packing"),
      v.literal("siap_bayar"),
      v.literal("selesai")
    ),
    paymentStatus: v.union(v.literal("belum_bayar"), v.literal("lunas")),
    paymentMethod: v.optional(v.string()),
    paidAmount: v.number(),
    paidAtText: v.optional(v.string()),
    portions: v.number(),
    items: v.array(
      v.object({
        menuSlug: v.string(),
        name: v.string(),
        qty: v.number(),
        price: v.number(),
        checked: v.boolean(),
      })
    ),
    sauceChecked: v.boolean(),
    createdAtMs: v.number(),
  })
    .index("by_code", ["code"])
    .index("by_status", ["status"])
    .index("by_created", ["createdAtMs"]),

  staffAccounts: defineTable({
    email: v.string(),
    password: v.string(),
    name: v.string(),
    role: v.union(v.literal("admin"), v.literal("packing"), v.literal("kasir")),
    roleLabel: v.string(),
    verified: v.boolean(),
  }).index("by_email", ["email"]),

  staffSessions: defineTable({
    token: v.string(),
    staffId: v.id("staffAccounts"),
    email: v.string(),
    name: v.string(),
    role: v.union(v.literal("admin"), v.literal("packing"), v.literal("kasir")),
    roleLabel: v.string(),
    createdAtMs: v.number(),
  }).index("by_token", ["token"]),

  appConfig: defineTable({
    key: v.string(),
    nextWebSeq: v.number(),
    nextDiSeq: v.number(),
    coBasePortions: v.number(),
    coTarget: v.number(),
  }).index("by_key", ["key"]),
});
