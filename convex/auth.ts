import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

function generateToken() {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export const loginStaff = mutation({
  args: {
    email: v.string(),
    password: v.string(),
  },
  handler: async (ctx, args) => {
    const normalizedEmail = args.email.trim().toLowerCase();
    const account = await ctx.db
      .query("staffAccounts")
      .withIndex("by_email", (q) => q.eq("email", normalizedEmail))
      .first();

    if (!account || !account.verified) {
      return {
        ok: false as const,
        error: "Email belum terdaftar sebagai akun staf terverifikasi Siomay Wiguna.",
      };
    }

    if (account.password !== args.password) {
      return {
        ok: false as const,
        error: "Kata sandi tidak sesuai. Periksa kembali kata sandi Anda.",
      };
    }

    const token = generateToken();
    await ctx.db.insert("staffSessions", {
      token,
      staffId: account._id,
      email: account.email,
      name: account.name,
      role: account.role,
      roleLabel: account.roleLabel,
      createdAtMs: Date.now(),
    });

    return {
      ok: true as const,
      token,
      staff: {
        email: account.email,
        name: account.name,
        role: account.role,
        roleLabel: account.roleLabel,
      },
    };
  },
});

export const getSession = query({
  args: { token: v.optional(v.string()) },
  handler: async (ctx, args) => {
    if (!args.token) return null;
    const session = await ctx.db
      .query("staffSessions")
      .withIndex("by_token", (q) => q.eq("token", args.token!))
      .first();
    if (!session) return null;
    return {
      email: session.email,
      name: session.name,
      role: session.role,
      roleLabel: session.roleLabel,
    };
  },
});

export const logoutStaff = mutation({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    const session = await ctx.db
      .query("staffSessions")
      .withIndex("by_token", (q) => q.eq("token", args.token))
      .first();
    if (session) {
      await ctx.db.delete(session._id);
    }
    return { ok: true };
  },
});
