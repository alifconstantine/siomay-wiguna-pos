import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const listCategories = query({
  args: {},
  handler: async (ctx) => {
    const cats = await ctx.db.query("menuCategories").collect();
    return cats.sort((a, b) => a.sortOrder - b.sortOrder);
  },
});

export const createCategory = mutation({
  args: { name: v.string() },
  handler: async (ctx, args) => {
    const trimmed = args.name.trim();
    if (!trimmed) {
      return { ok: false as const, error: "Nama kategori tidak boleh kosong." };
    }
    const existing = await ctx.db.query("menuCategories").collect();
    const dup = existing.find(
      (c) => c.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (dup) {
      return { ok: false as const, error: `Kategori "${trimmed}" sudah ada.` };
    }

    const baseSlug = trimmed
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const slugExists = existing.some((c) => c.slug === baseSlug);
    const slug = slugExists
      ? `${baseSlug || "kat"}-${Date.now().toString(36).slice(-3)}`
      : baseSlug || `kat-${Date.now().toString(36).slice(-3)}`;

    const maxSort = existing.reduce((m, c) => Math.max(m, c.sortOrder), 0);
    const id = await ctx.db.insert("menuCategories", {
      slug,
      name: trimmed,
      sortOrder: maxSort + 1,
    });
    return { ok: true as const, id, slug, name: trimmed };
  },
});

export const deleteCategory = mutation({
  args: { id: v.id("menuCategories") },
  handler: async (ctx, args) => {
    const cat = await ctx.db.get(args.id);
    if (!cat) {
      return { ok: false as const, error: "Kategori tidak ditemukan." };
    }
    const allCats = await ctx.db.query("menuCategories").collect();
    if (allCats.length <= 1) {
      return {
        ok: false as const,
        error: "Minimal harus ada satu kategori menu.",
      };
    }

    const itemsInCat = (await ctx.db.query("menuItems").collect()).filter(
      (m) => m.category === cat.slug
    );
    if (itemsInCat.length > 0) {
      return {
        ok: false as const,
        error: `Kategori "${cat.name}" masih dipakai oleh ${itemsInCat.length} menu. Pindahkan atau hapus menu tersebut terlebih dahulu.`,
      };
    }

    await ctx.db.delete(cat._id);
    return { ok: true as const, name: cat.name };
  },
});

export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});

export const listMenu = query({
  args: {},
  handler: async (ctx) => {
    const items = await ctx.db.query("menuItems").collect();
    items.sort((a, b) => a.sortOrder - b.sortOrder);
    return await Promise.all(
      items.map(async (item) => {
        let resolvedImage = item.imageUrl;
        if (item.imageStorageId) {
          const storageUrl = await ctx.storage.getUrl(item.imageStorageId);
          if (storageUrl) resolvedImage = storageUrl;
        }
        return {
          ...item,
          resolvedImage: resolvedImage ?? null,
        };
      })
    );
  },
});

export const createMenuItem = mutation({
  args: {
    name: v.string(),
    category: v.string(),
    price: v.number(),
    portions: v.number(),
    desc: v.string(),
    imageUrl: v.optional(v.string()),
    imageStorageId: v.optional(v.id("_storage")),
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
      category: args.category.trim() || "paket",
      price: Math.max(0, Math.round(args.price)),
      portions: Math.max(0, args.portions),
      desc: args.desc.trim(),
      imageUrl: args.imageUrl?.trim() || undefined,
      imageStorageId: args.imageStorageId,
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
    category: v.string(),
    price: v.number(),
    portions: v.number(),
    desc: v.string(),
    imageUrl: v.optional(v.string()),
    imageStorageId: v.optional(v.id("_storage")),
    clearStorageImage: v.optional(v.boolean()),
    available: v.boolean(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db.get(args.id);
    if (!existing) return { ok: false };

    const patch: {
      name: string;
      category: string;
      price: number;
      portions: number;
      desc: string;
      available: boolean;
      imageUrl?: string;
      imageStorageId?: typeof args.imageStorageId;
    } = {
      name: args.name.trim(),
      category: args.category.trim() || "paket",
      price: Math.max(0, Math.round(args.price)),
      portions: Math.max(0, args.portions),
      desc: args.desc.trim(),
      available: args.available,
    };

    if (args.imageStorageId) {
      if (existing.imageStorageId && existing.imageStorageId !== args.imageStorageId) {
        await ctx.storage.delete(existing.imageStorageId).catch(() => {});
      }
      patch.imageStorageId = args.imageStorageId;
      patch.imageUrl = undefined;
    } else if (args.clearStorageImage) {
      if (existing.imageStorageId) {
        await ctx.storage.delete(existing.imageStorageId).catch(() => {});
      }
      patch.imageStorageId = undefined;
      patch.imageUrl = args.imageUrl?.trim() || undefined;
    } else if (args.imageUrl !== undefined) {
      patch.imageUrl = args.imageUrl.trim() || undefined;
    }

    await ctx.db.patch(args.id, patch);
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
    if (item.imageStorageId) {
      await ctx.storage.delete(item.imageStorageId).catch(() => {});
    }
    await ctx.db.delete(item._id);
    return { ok: true };
  },
});
