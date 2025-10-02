import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// Inicializar preços padrão dos produtos
export const initializeProductPrices = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Usuário não autenticado");

    const existing = await ctx.db
      .query("productPrices")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .first();

    if (!existing) {
      const defaultPrices = [
        { product: "pipoca", size: "P", price: 5.00 },
        { product: "pipoca", size: "M", price: 7.00 },
        { product: "pipoca", size: "G", price: 10.00 },
        { product: "batata", size: "P", price: 5.00 },
        { product: "batata", size: "M", price: 7.00 },
        { product: "batata", size: "G", price: 10.00 },
      ];

      for (const price of defaultPrices) {
        await ctx.db.insert("productPrices", {
          userId,
          ...price,
        } as any);
      }
    }

    return { success: true };
  },
});

// Buscar preços dos produtos
export const getProductPrices = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    return await ctx.db
      .query("productPrices")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();
  },
});

// Atualizar preço de um produto
export const updateProductPrice = mutation({
  args: {
    product: v.union(v.literal("pipoca"), v.literal("batata")),
    size: v.union(v.literal("P"), v.literal("M"), v.literal("G")),
    price: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Usuário não autenticado");

    const existing = await ctx.db
      .query("productPrices")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) => q.and(
        q.eq(q.field("product"), args.product),
        q.eq(q.field("size"), args.size)
      ))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, { price: args.price });
    } else {
      await ctx.db.insert("productPrices", {
        userId,
        product: args.product,
        size: args.size,
        price: args.price,
      });
    }

    return { success: true };
  },
});
