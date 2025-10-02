import { query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// Relatório de desempenho de cada vendedor
export const getSellerPerformance = query({
  args: {
    startDate: v.string(),
    endDate: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    // Verificar se é MASTER
    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!profile || profile.role !== "MASTER") {
      throw new Error("Apenas o MASTER pode ver este relatório");
    }

    // Buscar todos os vendedores
    const sellers = await ctx.db
      .query("userProfiles")
      .withIndex("by_master", (q) => q.eq("masterId", userId))
      .collect();

    const performance = [];

    for (const seller of sellers) {
      // Vendas do vendedor
      const sales = await ctx.db
        .query("dailySales")
        .withIndex("by_seller_date", (q) => q.eq("sellerId", seller.userId))
        .filter((q) => q.and(
          q.gte(q.field("date"), args.startDate),
          q.lte(q.field("date"), args.endDate)
        ))
        .collect();

      // Vendas por produto
      const productSales = await ctx.db
        .query("productSales")
        .withIndex("by_seller_date", (q) => q.eq("sellerId", seller.userId))
        .filter((q) => q.and(
          q.gte(q.field("date"), args.startDate),
          q.lte(q.field("date"), args.endDate)
        ))
        .collect();

      // Consumo de estoque
      const consumption = await ctx.db
        .query("dailyConsumption")
        .withIndex("by_seller", (q) => q.eq("sellerId", seller.userId))
        .filter((q) => q.and(
          q.gte(q.field("date"), args.startDate),
          q.lte(q.field("date"), args.endDate)
        ))
        .collect();

      // Calcular estatísticas
      const totalCashSales = sales.reduce((sum, sale) => sum + (sale.cashSales || 0), 0);
      const totalItems = productSales.reduce((sum, sale) => sum + sale.quantity, 0);
      const daysWorked = new Set(sales.map(s => s.date)).size;

      performance.push({
        sellerId: seller.userId,
        sellerName: seller.name,
        isActive: seller.isActive,
        stats: {
          totalCashSales,
          totalItems,
          daysWorked,
          avgSalesPerDay: daysWorked > 0 ? totalCashSales / daysWorked : 0,
          salesCount: sales.length,
          consumptionCount: consumption.length,
        },
        recentSales: sales.slice(0, 5),
        productBreakdown: productSales.reduce((acc: any, sale) => {
          const key = `${sale.product}_${sale.size}`;
          if (!acc[key]) {
            acc[key] = { product: sale.product, size: sale.size, quantity: 0, value: 0 };
          }
          acc[key].quantity += sale.quantity;
          acc[key].value += sale.totalValue;
          return acc;
        }, {}),
      });
    }

    return performance.sort((a, b) => b.stats.totalCashSales - a.stats.totalCashSales);
  },
});

// Detalhes completos de um vendedor específico
export const getSellerDetails = query({
  args: {
    sellerId: v.id("users"),
    startDate: v.string(),
    endDate: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    // Verificar se é MASTER
    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!profile || profile.role !== "MASTER") {
      throw new Error("Apenas o MASTER pode ver este relatório");
    }

    // Buscar perfil do vendedor
    const sellerProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", args.sellerId))
      .unique();

    if (!sellerProfile) return null;

    // Todas as vendas
    const allSales = await ctx.db
      .query("dailySales")
      .withIndex("by_seller_date", (q) => q.eq("sellerId", args.sellerId))
      .filter((q) => q.and(
        q.gte(q.field("date"), args.startDate),
        q.lte(q.field("date"), args.endDate)
      ))
      .collect();

    // Todos os produtos vendidos
    const allProductSales = await ctx.db
      .query("productSales")
      .withIndex("by_seller_date", (q) => q.eq("sellerId", args.sellerId))
      .filter((q) => q.and(
        q.gte(q.field("date"), args.startDate),
        q.lte(q.field("date"), args.endDate)
      ))
      .collect();

    // Todo o consumo
    const allConsumption = await ctx.db
      .query("dailyConsumption")
      .withIndex("by_seller", (q) => q.eq("sellerId", args.sellerId))
      .filter((q) => q.and(
        q.gte(q.field("date"), args.startDate),
        q.lte(q.field("date"), args.endDate)
      ))
      .collect();

    return {
      seller: sellerProfile,
      sales: allSales,
      productSales: allProductSales,
      consumption: allConsumption,
      summary: {
        totalCashSales: allSales.reduce((sum, s) => sum + (s.cashSales || 0), 0),
        totalItems: allProductSales.reduce((sum, s) => sum + s.quantity, 0),
        daysWorked: new Set(allSales.map(s => s.date)).size,
        totalConsumption: allConsumption.length,
      }
    };
  },
});
