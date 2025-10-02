import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// Registrar vendas do dia
export const registerDailySales = mutation({
  args: {
    date: v.string(),
    initialCash: v.number(), // Dinheiro inicial no caixa
    finalCash: v.number(), // Dinheiro final no caixa
    productSales: v.array(v.object({
      product: v.union(v.literal("pipoca"), v.literal("batata")),
      size: v.union(v.literal("P"), v.literal("M"), v.literal("G")),
      quantity: v.number(),
      totalValue: v.number(),
    })),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Usuário não autenticado");

    // Cada vendedor tem suas próprias vendas
    const cashSales = args.finalCash - args.initialCash;
    const timestamp = Date.now();

    // Registrar venda diária
    await ctx.db.insert("dailySales", {
      userId, // Vendas do próprio vendedor
      sellerId: userId, // O vendedor que fez a venda
      date: args.date,
      initialCash: args.initialCash,
      finalCash: args.finalCash,
      cashSales,
      timestamp,
    });

    // Registrar vendas por produto
    for (const sale of args.productSales) {
      await ctx.db.insert("productSales", {
        userId, // Vendas do próprio vendedor
        sellerId: userId, // O vendedor que fez a venda
        date: args.date,
        product: sale.product,
        size: sale.size,
        quantity: sale.quantity,
        totalValue: sale.totalValue,
        timestamp,
      });
    }

    return { success: true, cashSales };
  },
});

// Buscar minhas vendas (do vendedor logado)
export const getMySales = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    return await ctx.db
      .query("dailySales")
      .withIndex("by_seller_date", (q) => q.eq("sellerId", userId))
      .order("desc")
      .take(30);
  },
});

// Buscar vendas do dia
export const getDailySales = query({
  args: { date: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const dailySale = await ctx.db
      .query("dailySales")
      .withIndex("by_user_date", (q) => q.eq("userId", userId).eq("date", args.date))
      .unique();

    const productSales = await ctx.db
      .query("productSales")
      .withIndex("by_user_date", (q) => q.eq("userId", userId).eq("date", args.date))
      .collect();

    return { dailySale, productSales };
  },
});

// Relatório semanal
export const getWeeklyReport = query({
  args: { startDate: v.string(), endDate: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const sales = await ctx.db
      .query("dailySales")
      .withIndex("by_user_date", (q) => q.eq("userId", userId))
      .filter((q) => q.and(
        q.gte(q.field("date"), args.startDate),
        q.lte(q.field("date"), args.endDate)
      ))
      .collect();

    const productSales = await ctx.db
      .query("productSales")
      .withIndex("by_user_date", (q) => q.eq("userId", userId))
      .filter((q) => q.and(
        q.gte(q.field("date"), args.startDate),
        q.lte(q.field("date"), args.endDate)
      ))
      .collect();

    const totalRevenue = sales.reduce((sum, sale) => sum + (sale.cashSales || sale.totalCash || 0), 0);
    const totalProfit = totalRevenue; // Simplificado - lucro é o total de vendas em dinheiro

    return { sales, productSales, totalRevenue, totalProfit };
  },
});

// Salvar resumo financeiro do dia
export const saveFinancialSummary = mutation({
  args: {
    date: v.string(),
    cashInHand: v.number(),
    previousCashInBox: v.number(),
    cashToLeave: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Usuário não autenticado");

    // Buscar vendas do dia
    const productSales = await ctx.db
      .query("productSales")
      .withIndex("by_user_date", (q) => q.eq("userId", userId).eq("date", args.date))
      .collect();

    const totalSold = productSales.reduce((sum, sale) => sum + sale.totalValue, 0);

    // Calcular valores
    const totalCash = args.cashInHand + args.previousCashInBox - args.cashToLeave;
    const netProfit = totalSold - (args.previousCashInBox - args.cashToLeave);

    // Atualizar ou inserir resumo financeiro
    const existing = await ctx.db
      .query("financialSummaries")
      .withIndex("by_user_date", (q) => q.eq("userId", userId).eq("date", args.date))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        totalSold,
        cashInHand: args.cashInHand,
        previousCashInBox: args.previousCashInBox,
        cashToLeave: args.cashToLeave,
        totalCash,
        netProfit,
      });
    } else {
      await ctx.db.insert("financialSummaries", {
        userId,
        date: args.date,
        totalSold,
        cashInHand: args.cashInHand,
        previousCashInBox: args.previousCashInBox,
        cashToLeave: args.cashToLeave,
        totalCash,
        netProfit,
      });
    }

    return { success: true, totalSold, totalCash, netProfit };
  },
});

// Buscar resumo financeiro do dia
export const getFinancialSummary = query({
  args: { date: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    return await ctx.db
      .query("financialSummaries")
      .withIndex("by_user_date", (q) => q.eq("userId", userId).eq("date", args.date))
      .unique();
  },
});

// Registrar vendas rápidas (contagem automática)
export const registerQuickSale = mutation({
  args: {
    date: v.string(),
    period: v.union(v.literal("morning"), v.literal("afternoon"), v.literal("fullday")),
    sales: v.object({
      pipocaP: v.object({ had: v.number(), left: v.number(), sold: v.number() }),
      pipocaM: v.object({ had: v.number(), left: v.number(), sold: v.number() }),
      pipocaG: v.object({ had: v.number(), left: v.number(), sold: v.number() }),
      batataP: v.object({ had: v.number(), left: v.number(), sold: v.number() }),
      batataM: v.object({ had: v.number(), left: v.number(), sold: v.number() }),
      batataG: v.object({ had: v.number(), left: v.number(), sold: v.number() }),
    }),
    financial: v.object({
      initialCash: v.number(),
      finalCash: v.number(),
      cashSales: v.number(),
      cardValue: v.number(),
      totalSales: v.number(),
    }),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Usuário não autenticado");

    const timestamp = Date.now();

    // Salvar venda diária com informações expandidas
    await ctx.db.insert("dailySales", {
      userId,
      sellerId: userId,
      date: args.date,
      initialCash: args.financial.initialCash,
      finalCash: args.financial.finalCash,
      cashSales: args.financial.cashSales,
      timestamp,
    });

    // Salvar vendas de pipoca
    if (args.sales.pipocaP.sold > 0) {
      await ctx.db.insert("productSales", {
        userId,
        sellerId: userId,
        date: args.date,
        product: "pipoca",
        size: "P",
        quantity: args.sales.pipocaP.sold,
        totalValue: 0, // Valor calculado depois se necessário
        timestamp,
      });
    }
    if (args.sales.pipocaM.sold > 0) {
      await ctx.db.insert("productSales", {
        userId,
        sellerId: userId,
        date: args.date,
        product: "pipoca",
        size: "M",
        quantity: args.sales.pipocaM.sold,
        totalValue: 0,
        timestamp,
      });
    }
    if (args.sales.pipocaG.sold > 0) {
      await ctx.db.insert("productSales", {
        userId,
        sellerId: userId,
        date: args.date,
        product: "pipoca",
        size: "G",
        quantity: args.sales.pipocaG.sold,
        totalValue: 0,
        timestamp,
      });
    }

    // Salvar vendas de batata
    if (args.sales.batataP.sold > 0) {
      await ctx.db.insert("productSales", {
        userId,
        sellerId: userId,
        date: args.date,
        product: "batata",
        size: "P",
        quantity: args.sales.batataP.sold,
        totalValue: 0,
        timestamp,
      });
    }
    if (args.sales.batataM.sold > 0) {
      await ctx.db.insert("productSales", {
        userId,
        sellerId: userId,
        date: args.date,
        product: "batata",
        size: "M",
        quantity: args.sales.batataM.sold,
        totalValue: 0,
        timestamp,
      });
    }
    if (args.sales.batataG.sold > 0) {
      await ctx.db.insert("productSales", {
        userId,
        sellerId: userId,
        date: args.date,
        product: "batata",
        size: "G",
        quantity: args.sales.batataG.sold,
        totalValue: 0,
        timestamp,
      });
    }

    return { success: true };
  },
});
