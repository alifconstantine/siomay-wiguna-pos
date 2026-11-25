import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const listMenu = query({
  args: {},
  handler: async (ctx) => {
    const items = await ctx.db.query("menuItems").collect();
    return items.sort((a, b) => a.sortOrder - b.sortOrder);
  },
});

export const createMenuItem = mutation({
  args: {
    name: v.string(),
    category: v.union(v.literal("paket"), v.literal("prasmanan"), v.literal("tambahan")),
    price: v.number(),
    portions: v.number(),
    desc: v.string(),
    available: v.boolean(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db.query("menuItems").collect();
    const maxSort = existing.reduce((m, it) => Math.max(m, it.sortOrder), 0);
    const baseSlug = args.name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const slug = `${baseSlug || "menu"}-${Date.now().toString(36).slice(-4)}`;

    const id = await ctx.db.insert("menuItems", {
      slug,
      name: args.name.trim(),
      category: args.category,
      price: Math.max(0, Math.round(args.price)),
      portions: Math.max(0, args.portions),
      desc: args.desc.trim(),
      available: args.available,
      sortOrder: maxSort + 1,
    });
    return { id, slug };
  },
});

export const updateMenuItem = mutation({
  args: {
    id: v.id("menuItems"),
    name: v.string(),
    category: v.union(v.literal("paket"), v.literal("prasmanan"), v.literal("tambahan")),
    price: v.number(),
    portions: v.number(),
    desc: v.string(),
    available: v.boolean(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, {
      name: args.name.trim(),
      category: args.category,
      price: Math.max(0, Math.round(args.price)),
      portions: Math.max(0, args.portions),
      desc: args.desc.trim(),
      available: args.available,
    });
    return { ok: true };
  },
});

export const toggleMenuAvailability = mutation({
  args: { id: v.id("menuItems") },
  handler: async (ctx, args) => {
    const item = await ctx.db.get(args.id);
    if (!item) return { ok: false };
    await ctx.db.patch(item._id, { available: !item.available });
    return { ok: true, available: !item.available };
  },
});

export const deleteMenuItem = mutation({
  args: { id: v.id("menuItems") },
  handler: async (ctx, args) => {
    const item = await ctx.db.get(args.id);
    if (!item) return { ok: false };
    await ctx.db.delete(item._id);
    return { ok: true };
  },
});
