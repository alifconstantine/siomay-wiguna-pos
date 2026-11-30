import { mutation } from "./_generated/server";
import type { MutationCtx } from "./_generated/server";

export const SEED_CATEGORIES = [
  { slug: "paket", name: "Paketan", sortOrder: 1 },
  { slug: "prasmanan", name: "Prasmanan", sortOrder: 2 },
  { slug: "tambahan", name: "Tambahan", sortOrder: 3 },
];

export const SEED_MENU = [
  {
    slug: "pkt-4",
    name: "Paket Isi 4",
    category: "paket",
    price: 10000,
    portions: 1,
    desc: "2 Siomay, 1 Tahu Putih, 1 Kentang + Bumbu Kacang",
    imageUrl: "/images/menu/pkt-4.jpg",
    available: true,
    sortOrder: 1,
  },
  {
    slug: "pkt-5",
    name: "Paket Isi 5",
    category: "paket",
    price: 12500,
    portions: 1,
    desc: "2 Siomay, 1 Bakso, 1 Tahu, 1 Kol + Bumbu Kacang",
    imageUrl: "/images/menu/pkt-5.jpg",
    available: true,
    sortOrder: 2,
  },
  {
    slug: "pkt-6",
    name: "Paket Favorit Isi 6",
    category: "paket",
    price: 15000,
    portions: 1,
    desc: "3 Siomay, 1 Bakso, 1 Tahu, 1 Kentang/Pare",
    imageUrl: "/images/menu/pkt-6.jpg",
    available: true,
    sortOrder: 3,
  },
  {
    slug: "pkt-keluarga",
    name: "Paket Jamuan (Isi 18)",
    category: "paket",
    price: 45000,
    portions: 3,
    desc: "18 potong campuran lengkap + 3 bumbu pisah",
    imageUrl: "/images/menu/pkt-keluarga.jpg",
    available: true,
    sortOrder: 4,
  },
  {
    slug: "sat-siomay",
    name: "Siomay Ikan Tenggiri",
    category: "prasmanan",
    price: 3000,
    portions: 0.2,
    desc: "Siomay ikan tenggiri kukus segar (satuan)",
    imageUrl: "/images/menu/sat-siomay.jpg",
    available: true,
    sortOrder: 5,
  },
  {
    slug: "sat-telur",
    name: "Siomay Telur",
    category: "prasmanan",
    price: 3000,
    portions: 0.2,
    desc: "Adonan siomay tenggiri isi telur utuh",
    imageUrl: "/images/menu/sat-telur.jpg",
    available: true,
    sortOrder: 6,
  },
  {
    slug: "sat-bakso",
    name: "Bakso Sapi Kukus",
    category: "prasmanan",
    price: 3000,
    portions: 0.2,
    desc: "Bakso daging sapi kenyal siap campur",
    imageUrl: "/images/menu/sat-bakso.jpg",
    available: true,
    sortOrder: 7,
  },
  {
    slug: "sat-tahu-putih",
    name: "Tahu Putih Kukus",
    category: "prasmanan",
    price: 2500,
    portions: 0.2,
    desc: "Tahu putih lembut dengan isi siomay",
    imageUrl: "/images/menu/sat-tahu-putih.jpg",
    available: true,
    sortOrder: 8,
  },
  {
    slug: "sat-tahu-coklat",
    name: "Tahu Coklat Isi",
    category: "prasmanan",
    price: 2500,
    portions: 0.2,
    desc: "Tahu pong coklat berisi adonan tenggiri",
    imageUrl: "/images/menu/sat-tahu-coklat.jpg",
    available: true,
    sortOrder: 9,
  },
  {
    slug: "sat-pare",
    name: "Pare Isi Ikan",
    category: "prasmanan",
    price: 2500,
    portions: 0.2,
    desc: "Pare kukus empuk dengan isian siomay",
    imageUrl: "/images/menu/sat-pare.jpg",
    available: true,
    sortOrder: 10,
  },
  {
    slug: "sat-kentang",
    name: "Kentang Kukus",
    category: "prasmanan",
    price: 2500,
    portions: 0.2,
    desc: "Potongan kentang kukus pulen (satuan)",
    imageUrl: "/images/menu/sat-kentang.jpg",
    available: true,
    sortOrder: 11,
  },
  {
    slug: "sat-kol",
    name: "Kol Gulung Kukus",
    category: "prasmanan",
    price: 2500,
    portions: 0.2,
    desc: "Lembaran kol gulung kukus segar",
    imageUrl: "/images/menu/sat-kol.jpg",
    available: true,
    sortOrder: 12,
  },
  {
    slug: "add-bumbu",
    name: "Ekstra Bumbu Kacang",
    category: "tambahan",
    price: 3000,
    portions: 0,
    desc: "Bumbu kacang kental pisah per bungkus",
    imageUrl: "/images/menu/add-bumbu.jpg",
    available: true,
    sortOrder: 13,
  },
  {
    slug: "add-esteh",
    name: "Es Teh Manis",
    category: "tambahan",
    price: 5000,
    portions: 0,
    desc: "Teh melati seduh segar dengan es batu",
    imageUrl: "/images/menu/add-esteh.jpg",
    available: true,
    sortOrder: 14,
  },
  {
    slug: "add-mineral",
    name: "Air Mineral 600ml",
    category: "tambahan",
    price: 4000,
    portions: 0,
    desc: "Air mineral botol dingin atau biasa",
    imageUrl: "/images/menu/add-mineral.jpg",
    available: true,
    sortOrder: 15,
  },
];

export const SEED_STAFF = [
  {
    email: "admin@siomaywiguna.id",
    password: "wiguna123",
    name: "Admin",
    role: "admin" as const,
    roleLabel: "Admin Kedai",
    verified: true,
  },
  {
    email: "packing@siomaywiguna.id",
    password: "wiguna123",
    name: "Staf Packing",
    role: "packing" as const,
    roleLabel: "Staf Packing",
    verified: true,
  },
  {
    email: "kasir@siomaywiguna.id",
    password: "wiguna123",
    name: "Kasir",
    role: "kasir" as const,
    roleLabel: "Kasir Kedai",
    verified: true,
  },
];

const SEED_IMAGE_MAP = new Map(SEED_MENU.map((m) => [m.slug, m.imageUrl]));

async function seedCoreTables(ctx: MutationCtx, clearOrders: boolean) {
  if (clearOrders) {
    for (const row of await ctx.db.query("orders").collect()) {
      await ctx.db.delete(row._id);
    }
    for (const row of await ctx.db.query("appConfig").collect()) {
      await ctx.db.delete(row._id);
    }
  }

  // 1. Ensure dynamic menuCategories exist
  const existingCats = await ctx.db.query("menuCategories").first();
  if (!existingCats) {
    for (const cat of SEED_CATEGORIES) {
      await ctx.db.insert("menuCategories", cat);
    }
  }

  // 2. Ensure menuItems exist & backfill default photos if missing
  const existingMenuList = await ctx.db.query("menuItems").collect();
  if (existingMenuList.length === 0) {
    for (const item of SEED_MENU) {
      await ctx.db.insert("menuItems", item);
    }
  } else {
    for (const item of existingMenuList) {
      if (!item.imageUrl && !item.imageStorageId) {
        const defaultImg = SEED_IMAGE_MAP.get(item.slug);
        if (defaultImg) {
          await ctx.db.patch(item._id, { imageUrl: defaultImg });
        }
      }
    }
  }

  // 3. Ensure staffAccounts exist & migrate admin name to "Admin"
  const existingStaff = await ctx.db.query("staffAccounts").collect();
  if (existingStaff.length === 0) {
    for (const account of SEED_STAFF) {
      await ctx.db.insert("staffAccounts", account);
    }
  } else {
    for (const acc of existingStaff) {
      if (acc.email === "admin@siomaywiguna.id" && acc.name !== "Admin") {
        await ctx.db.patch(acc._id, { name: "Admin", roleLabel: "Admin Kedai" });
      }
    }
    for (const sess of await ctx.db.query("staffSessions").collect()) {
      if (sess.email === "admin@siomaywiguna.id" && sess.name !== "Admin") {
        await ctx.db.patch(sess._id, { name: "Admin", roleLabel: "Admin Kedai" });
      }
    }
  }

  // 4. Ensure appConfig exists
  const existingConfig = await ctx.db
    .query("appConfig")
    .withIndex("by_key", (q) => q.eq("key", "main"))
    .first();
  if (!existingConfig) {
    await ctx.db.insert("appConfig", {
      key: "main",
      nextWebSeq: 101,
      nextDiSeq: 201,
      coBasePortions: 0,
      coTarget: 600,
    });
  }
}

export const ensureSeeded = mutation({
  args: {},
  handler: async (ctx) => {
    await seedCoreTables(ctx, false);
    return { ok: true };
  },
});

export const resetDemoData = mutation({
  args: {},
  handler: async (ctx) => {
    await seedCoreTables(ctx, true);
    return { ok: true };
  },
});
