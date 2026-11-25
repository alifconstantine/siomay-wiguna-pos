import { mutation } from "./_generated/server";
import type { MutationCtx } from "./_generated/server";

export const SEED_MENU = [
  {
    slug: "pkt-4",
    name: "Paket Isi 4",
    category: "paket" as const,
    price: 10000,
    portions: 1,
    desc: "2 Siomay, 1 Tahu Putih, 1 Kentang + Bumbu Kacang",
    available: true,
    sortOrder: 1,
  },
  {
    slug: "pkt-5",
    name: "Paket Isi 5",
    category: "paket" as const,
    price: 12500,
    portions: 1,
    desc: "2 Siomay, 1 Bakso, 1 Tahu, 1 Kol + Bumbu Kacang",
    available: true,
    sortOrder: 2,
  },
  {
    slug: "pkt-6",
    name: "Paket Favorit Isi 6",
    category: "paket" as const,
    price: 15000,
    portions: 1,
    desc: "3 Siomay, 1 Bakso, 1 Tahu, 1 Kentang/Pare",
    available: true,
    sortOrder: 3,
  },
  {
    slug: "pkt-keluarga",
    name: "Paket Jamuan (Isi 18)",
    category: "paket" as const,
    price: 45000,
    portions: 3,
    desc: "18 potong campuran lengkap + 3 bumbu pisah",
    available: true,
    sortOrder: 4,
  },
  {
    slug: "sat-siomay",
    name: "Siomay Ikan Tenggiri",
    category: "prasmanan" as const,
    price: 3000,
    portions: 0.2,
    desc: "Siomay ikan tenggiri kukus segar (satuan)",
    available: true,
    sortOrder: 5,
  },
  {
    slug: "sat-telur",
    name: "Siomay Telur",
    category: "prasmanan" as const,
    price: 3000,
    portions: 0.2,
    desc: "Adonan siomay tenggiri isi telur utuh",
    available: true,
    sortOrder: 6,
  },
  {
    slug: "sat-bakso",
    name: "Bakso Sapi Kukus",
    category: "prasmanan" as const,
    price: 3000,
    portions: 0.2,
    desc: "Bakso daging sapi kenyal siap campur",
    available: true,
    sortOrder: 7,
  },
  {
    slug: "sat-tahu-putih",
    name: "Tahu Putih Kukus",
    category: "prasmanan" as const,
    price: 2500,
    portions: 0.2,
    desc: "Tahu putih lembut dengan isi siomay",
    available: true,
    sortOrder: 8,
  },
  {
    slug: "sat-tahu-coklat",
    name: "Tahu Coklat Isi",
    category: "prasmanan" as const,
    price: 2500,
    portions: 0.2,
    desc: "Tahu pong coklat berisi adonan tenggiri",
    available: true,
    sortOrder: 9,
  },
  {
    slug: "sat-pare",
    name: "Pare Isi Ikan",
    category: "prasmanan" as const,
    price: 2500,
    portions: 0.2,
    desc: "Pare kukus empuk dengan isian siomay",
    available: true,
    sortOrder: 10,
  },
  {
    slug: "sat-kentang",
    name: "Kentang Kukus",
    category: "prasmanan" as const,
    price: 2500,
    portions: 0.2,
    desc: "Potongan kentang kukus pulen (satuan)",
    available: true,
    sortOrder: 11,
  },
  {
    slug: "sat-kol",
    name: "Kol Gulung Kukus",
    category: "prasmanan" as const,
    price: 2500,
    portions: 0.2,
    desc: "Lembaran kol gulung kukus segar",
    available: true,
    sortOrder: 12,
  },
  {
    slug: "add-bumbu",
    name: "Ekstra Bumbu Kacang",
    category: "tambahan" as const,
    price: 3000,
    portions: 0,
    desc: "Bumbu kacang kental pisah per bungkus",
    available: true,
    sortOrder: 13,
  },
  {
    slug: "add-esteh",
    name: "Es Teh Manis",
    category: "tambahan" as const,
    price: 5000,
    portions: 0,
    desc: "Teh melati seduh segar dengan es batu",
    available: true,
    sortOrder: 14,
  },
  {
    slug: "add-mineral",
    name: "Air Mineral 600ml",
    category: "tambahan" as const,
    price: 4000,
    portions: 0,
    desc: "Air mineral botol dingin atau biasa",
    available: true,
    sortOrder: 15,
  },
];

export const SEED_STAFF = [
  {
    email: "admin@siomaywiguna.id",
    password: "wiguna123",
    name: "A Deden",
    role: "admin" as const,
    roleLabel: "Manajer & Admin",
    verified: true,
  },
  {
    email: "packing@siomaywiguna.id",
    password: "wiguna123",
    name: "A Alfan",
    role: "packing" as const,
    roleLabel: "Staf Packing",
    verified: true,
  },
  {
    email: "kasir@siomaywiguna.id",
    password: "wiguna123",
    name: "Rina",
    role: "kasir" as const,
    roleLabel: "Kasir Kedai",
    verified: true,
  },
];

async function seedCoreTables(ctx: MutationCtx, clearOrders: boolean) {
  if (clearOrders) {
    for (const row of await ctx.db.query("orders").collect()) {
      await ctx.db.delete(row._id);
    }
    for (const row of await ctx.db.query("appConfig").collect()) {
      await ctx.db.delete(row._id);
    }
  }

  const existingMenu = await ctx.db.query("menuItems").first();
  if (!existingMenu) {
    for (const item of SEED_MENU) {
      await ctx.db.insert("menuItems", item);
    }
  }

  const existingStaff = await ctx.db.query("staffAccounts").first();
  if (!existingStaff) {
    for (const account of SEED_STAFF) {
      await ctx.db.insert("staffAccounts", account);
    }
  }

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
