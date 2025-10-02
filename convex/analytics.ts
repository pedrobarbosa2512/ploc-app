import { query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// Análise de duração de itens
export const getItemDuration = query({
  args: { item: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    // Buscar histórico de consumo do item
    const consumptions = await ctx.db
      .query("dailyConsumption")
      .withIndex("by_item", (q) => q.eq("item", args.item as any))
      .filter((q) => q.eq(q.field("userId"), userId))
      .order("desc")
      .take(30); // Últimos 30 registros

    if (consumptions.length === 0) return null;

    // Calcular consumo médio diário
    const totalConsumed = consumptions.reduce((sum, c) => sum + c.quantityUsed, 0);
    const daysWithConsumption = new Set(consumptions.map(c => c.date)).size;
    const avgDailyConsumption = totalConsumed / daysWithConsumption;

    // Buscar estoque atual
    const inventory = await ctx.db
      .query("inventory")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("item"), args.item as any))
      .unique();

    if (!inventory) return null;

    // Calcular quantos dias vai durar
    const daysRemaining = avgDailyConsumption > 0 
      ? Math.floor(inventory.currentQuantity / avgDailyConsumption)
      : 999;

    // Calcular desde quando está usando
    const firstConsumption = consumptions[consumptions.length - 1];
    const lastConsumption = consumptions[0];
    const daysSinceStart = Math.floor(
      (lastConsumption.timestamp - firstConsumption.timestamp) / (1000 * 60 * 60 * 24)
    );

    return {
      item: args.item,
      currentQuantity: inventory.currentQuantity,
      unit: inventory.unit,
      avgDailyConsumption,
      daysRemaining,
      daysSinceStart,
      totalConsumed,
      consumptionCount: consumptions.length,
    };
  },
});

// Histórico de consumo detalhado
export const getConsumptionHistory = query({
  args: { 
    startDate: v.optional(v.string()),
    endDate: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    let query = ctx.db
      .query("dailyConsumption")
      .withIndex("by_user_date", (q) => q.eq("userId", userId));

    if (args.startDate && args.endDate) {
      query = query.filter((q) => q.and(
        q.gte(q.field("date"), args.startDate!),
        q.lte(q.field("date"), args.endDate!)
      ));
    }

    const consumptions = await query.order("desc").take(100);

    // Buscar informações dos vendedores
    const sellersMap = new Map();
    for (const consumption of consumptions) {
      if (!sellersMap.has(consumption.sellerId)) {
        const profile = await ctx.db.get(consumption.sellerId);
        if (profile) {
          const userProfile = await ctx.db
            .query("userProfiles")
            .withIndex("by_user", (q) => q.eq("userId", consumption.sellerId))
            .unique();
          sellersMap.set(consumption.sellerId, userProfile?.name || "Desconhecido");
        }
      }
    }

    return consumptions.map(c => ({
      ...c,
      sellerName: sellersMap.get(c.sellerId) || "Desconhecido",
    }));
  },
});

// Lista de compras automática
export const getShoppingList = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const inventory = await ctx.db
      .query("inventory")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const shoppingList = [];

    for (const item of inventory) {
      // Buscar consumo dos últimos 7 dias
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      const startDate = sevenDaysAgo.toISOString().split('T')[0];

      const recentConsumptions = await ctx.db
        .query("dailyConsumption")
        .withIndex("by_item", (q) => q.eq("item", item.item))
        .filter((q) => q.and(
          q.eq(q.field("userId"), userId),
          q.gte(q.field("date"), startDate)
        ))
        .collect();

      if (recentConsumptions.length === 0) continue;

      const totalConsumed = recentConsumptions.reduce((sum, c) => sum + c.quantityUsed, 0);
      const avgDailyConsumption = totalConsumed / 7;
      const daysRemaining = avgDailyConsumption > 0 
        ? item.currentQuantity / avgDailyConsumption 
        : 999;

      // Se vai acabar em menos de 5 dias ou já está abaixo do mínimo
      if (daysRemaining < 5 || item.currentQuantity <= item.minAlert) {
        const quantityNeeded = Math.max(
          item.minAlert * 2 - item.currentQuantity,
          avgDailyConsumption * 10 // 10 dias de estoque
        );

        const estimatedCost = item.costPerUnit 
          ? quantityNeeded * item.costPerUnit 
          : 0;

        shoppingList.push({
          item: item.item,
          currentQuantity: item.currentQuantity,
          quantityNeeded: Math.ceil(quantityNeeded),
          unit: item.unit,
          daysRemaining: Math.floor(daysRemaining),
          estimatedCost,
          priority: item.currentQuantity <= item.minAlert ? 'high' : 'medium',
        });
      }
    }

    return shoppingList.sort((a, b) => {
      if (a.priority === 'high' && b.priority !== 'high') return -1;
      if (a.priority !== 'high' && b.priority === 'high') return 1;
      return a.daysRemaining - b.daysRemaining;
    });
  },
});

// Análise de lucro real por produto
export const getRealProfit = query({
  args: { 
    startDate: v.string(),
    endDate: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    // Buscar vendas do período
    const productSales = await ctx.db
      .query("productSales")
      .withIndex("by_user_date", (q) => q.eq("userId", userId))
      .filter((q) => q.and(
        q.gte(q.field("date"), args.startDate),
        q.lte(q.field("date"), args.endDate)
      ))
      .collect();

    // Buscar consumo do período
    const consumptions = await ctx.db
      .query("dailyConsumption")
      .withIndex("by_user_date", (q) => q.eq("userId", userId))
      .filter((q) => q.and(
        q.gte(q.field("date"), args.startDate),
        q.lte(q.field("date"), args.endDate)
      ))
      .collect();

    // Calcular custo total de consumo
    const inventory = await ctx.db
      .query("inventory")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const inventoryMap = new Map(inventory.map(i => [i.item, i]));
    
    let totalCost = 0;
    for (const consumption of consumptions) {
      const item = inventoryMap.get(consumption.item);
      if (item?.costPerUnit) {
        totalCost += consumption.quantityUsed * item.costPerUnit;
      }
    }

    // Calcular receita total
    const totalRevenue = productSales.reduce((sum, sale) => sum + sale.totalValue, 0);

    // Calcular lucro real
    const realProfit = totalRevenue - totalCost;
    const profitMargin = totalRevenue > 0 ? (realProfit / totalRevenue) * 100 : 0;

    return {
      totalRevenue,
      totalCost,
      realProfit,
      profitMargin,
      itemsSold: productSales.reduce((sum, sale) => sum + sale.quantity, 0),
      salesCount: productSales.length,
    };
  },
});
