import { query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// Buscar vendas de todos os vendedores em um dia específico
export const getDailySalesReport = query({
  args: {
    date: v.string(), // formato: "YYYY-MM-DD"
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!profile || profile.role !== "MASTER") {
      throw new Error("Apenas o MASTER pode ver relatórios");
    }

    // Buscar todos os vendedores
    const sellers = await ctx.db
      .query("userProfiles")
      .filter((q) => q.eq(q.field("role"), "SELLER"))
      .collect();

    // Buscar vendas do dia de cada vendedor
    const sellersData = [];
    let totalRevenue = 0;

    for (const seller of sellers) {
      // Buscar vendas
      const sales = await ctx.db
        .query("dailySales")
        .withIndex("by_user_date", (q) => q.eq("userId", seller.userId))
        .filter((q) => q.eq(q.field("date"), args.date))
        .collect();

      // Buscar produtos vendidos
      const productSales = await ctx.db
        .query("productSales")
        .withIndex("by_user_date", (q) => q.eq("userId", seller.userId))
        .filter((q) => q.eq(q.field("date"), args.date))
        .collect();

      // Buscar consumo
      const consumption = await ctx.db
        .query("dailyConsumption")
        .withIndex("by_user_date", (q) => q.eq("userId", seller.userId))
        .filter((q) => q.eq(q.field("date"), args.date))
        .collect();

      const revenue = sales.reduce((sum, s) => sum + (s.cashSales || 0), 0);
      totalRevenue += revenue;

      // Buscar dados do usuário
      const user = await ctx.db.get(seller.userId);

      sellersData.push({
        userId: seller.userId,
        name: seller.name,
        email: user?.email || "N/A",
        profilePhoto: seller.profilePhoto,
        workLocation: seller.workLocation,
        revenue,
        sales: sales[0] || null,
        products: productSales,
        consumption,
      });
    }

    // Ordenar por faturamento (maior primeiro)
    sellersData.sort((a, b) => b.revenue - a.revenue);

    return {
      date: args.date,
      totalRevenue,
      sellers: sellersData,
    };
  },
});

// Buscar dados de um vendedor específico por mês
export const getSellerMonthData = query({
  args: {
    sellerId: v.id("users"),
    year: v.number(),
    month: v.number(), // 1-12
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return {
        sellerId: args.sellerId,
        year: args.year,
        month: args.month,
        days: [],
      };
    }

    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!profile || profile.role !== "MASTER") {
      return {
        sellerId: args.sellerId,
        year: args.year,
        month: args.month,
        days: [],
      };
    }

    // Calcular primeiro e último dia do mês
    const firstDay = `${args.year}-${String(args.month).padStart(2, '0')}-01`;
    const lastDay = `${args.year}-${String(args.month).padStart(2, '0')}-31`;

    // Buscar vendas do vendedor no mês
    const sales = await ctx.db
      .query("dailySales")
      .withIndex("by_user_date", (q) => q.eq("userId", args.sellerId))
      .filter((q) => q.and(
        q.gte(q.field("date"), firstDay),
        q.lte(q.field("date"), lastDay)
      ))
      .collect();

    // Buscar vendas de produtos
    const productSales = await ctx.db
      .query("productSales")
      .withIndex("by_user_date", (q) => q.eq("userId", args.sellerId))
      .filter((q) => q.and(
        q.gte(q.field("date"), firstDay),
        q.lte(q.field("date"), lastDay)
      ))
      .collect();

    // Buscar consumo de insumos
    const consumption = await ctx.db
      .query("dailyConsumption")
      .withIndex("by_user_date", (q) => q.eq("userId", args.sellerId))
      .filter((q) => q.and(
        q.gte(q.field("date"), firstDay),
        q.lte(q.field("date"), lastDay)
      ))
      .collect();

    // Organizar por dia
    const dayData: Record<string, any> = {};

    sales.forEach((sale) => {
      if (!dayData[sale.date]) {
        dayData[sale.date] = {
          date: sale.date,
          cashSales: 0,
          initialCash: 0,
          finalCash: 0,
          products: [],
          consumption: [],
        };
      }
      dayData[sale.date].cashSales += sale.cashSales || 0;
      dayData[sale.date].initialCash = sale.initialCash || 0;
      dayData[sale.date].finalCash = sale.finalCash || 0;
    });

    productSales.forEach((ps) => {
      if (!dayData[ps.date]) {
        dayData[ps.date] = {
          date: ps.date,
          cashSales: 0,
          initialCash: 0,
          finalCash: 0,
          products: [],
          consumption: [],
        };
      }
      dayData[ps.date].products.push({
        product: ps.product,
        size: ps.size,
        quantity: ps.quantity,
        totalValue: ps.totalValue,
      });
    });

    consumption.forEach((cons) => {
      if (!dayData[cons.date]) {
        dayData[cons.date] = {
          date: cons.date,
          cashSales: 0,
          initialCash: 0,
          finalCash: 0,
          products: [],
          consumption: [],
        };
      }
      dayData[cons.date].consumption.push({
        item: cons.item,
        quantityUsed: cons.quantityUsed,
        timestamp: cons.timestamp,
      });
    });

    return {
      sellerId: args.sellerId,
      year: args.year,
      month: args.month,
      days: Object.values(dayData),
    };
  },
});

// Calcular desempenho de todos os usuários
export const getUsersPerformance = query({
  args: {
    startDate: v.optional(v.string()),
    endDate: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!profile || profile.role !== "MASTER") {
      throw new Error("Apenas o MASTER pode ver desempenho");
    }

    // Definir período padrão (últimos 30 dias)
    const endDate = args.endDate || new Date().toISOString().split('T')[0];
    const startDate = args.startDate || (() => {
      const date = new Date();
      date.setDate(date.getDate() - 30);
      return date.toISOString().split('T')[0];
    })();

    // Buscar todos os perfis
    const allProfiles = await ctx.db
      .query("userProfiles")
      .collect();

    const usersPerformance = [];

    for (const userProfile of allProfiles) {
      // Buscar vendas do usuário
      const sales = await ctx.db
        .query("dailySales")
        .withIndex("by_user_date", (q) => q.eq("userId", userProfile.userId))
        .filter((q) => q.and(
          q.gte(q.field("date"), startDate),
          q.lte(q.field("date"), endDate)
        ))
        .collect();

      const productSales = await ctx.db
        .query("productSales")
        .withIndex("by_user_date", (q) => q.eq("userId", userProfile.userId))
        .filter((q) => q.and(
          q.gte(q.field("date"), startDate),
          q.lte(q.field("date"), endDate)
        ))
        .collect();

      // Calcular métricas
      const totalCashSales = sales.reduce((sum, s) => sum + (s.cashSales || 0), 0);
      const totalItems = productSales.reduce((sum, s) => sum + s.quantity, 0);
      const daysWorked = new Set(sales.map(s => s.date)).size;
      const avgPerDay = daysWorked > 0 ? totalCashSales / daysWorked : 0;

      // Buscar email
      const user = await ctx.db.get(userProfile.userId);

      usersPerformance.push({
        userId: userProfile.userId,
        name: userProfile.name,
        email: user?.email || "N/A",
        role: userProfile.role,
        isActive: userProfile.isActive,
        profilePhoto: userProfile.profilePhoto,
        metrics: {
          totalCashSales,
          totalItems,
          daysWorked,
          avgPerDay,
          salesCount: sales.length,
          ranking: 0,
          performanceScore: 0,
        },
      });
    }

    // Ordenar por total vendido (maior para menor)
    usersPerformance.sort((a, b) => b.metrics.totalCashSales - a.metrics.totalCashSales);

    // Adicionar ranking
    usersPerformance.forEach((user, index) => {
      user.metrics.ranking = index + 1;
    });

    // Calcular média geral para comparação
    const totalSales = usersPerformance.reduce((sum, u) => sum + u.metrics.totalCashSales, 0);
    const avgSales = usersPerformance.length > 0 ? totalSales / usersPerformance.length : 0;

    // Adicionar performance score (0-100)
    usersPerformance.forEach((user) => {
      if (avgSales > 0) {
        user.metrics.performanceScore = Math.min(100, Math.round((user.metrics.totalCashSales / avgSales) * 50));
      } else {
        user.metrics.performanceScore = 0;
      }
    });

    return usersPerformance;
  },
});

// Ver estoques de todos os vendedores
export const getAllInventories = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!profile || profile.role !== "MASTER") {
      throw new Error("Apenas o MASTER pode ver todos os estoques");
    }

    // Buscar todos os perfis (incluindo o mestre)
    const allProfiles = await ctx.db
      .query("userProfiles")
      .collect();

    const inventories = [];

    for (const userProfile of allProfiles) {
      const inventory = await ctx.db
        .query("inventory")
        .withIndex("by_user", (q) => q.eq("userId", userProfile.userId))
        .collect();

      if (inventory.length > 0) {
        inventories.push({
          userId: userProfile.userId,
          userName: userProfile.name,
          userRole: userProfile.role,
          inventory,
        });
      }
    }

    return inventories;
  },
});

// Ver vendas de todos os vendedores
export const getAllSales = query({
  args: {
    startDate: v.string(),
    endDate: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!profile || profile.role !== "MASTER") {
      throw new Error("Apenas o MASTER pode ver todas as vendas");
    }

    // Buscar todos os perfis
    const allProfiles = await ctx.db
      .query("userProfiles")
      .collect();

    const allSales = [];

    for (const userProfile of allProfiles) {
      const sales = await ctx.db
        .query("dailySales")
        .withIndex("by_user_date", (q) => q.eq("userId", userProfile.userId))
        .filter((q) => q.and(
          q.gte(q.field("date"), args.startDate),
          q.lte(q.field("date"), args.endDate)
        ))
        .collect();

      const productSales = await ctx.db
        .query("productSales")
        .withIndex("by_user_date", (q) => q.eq("userId", userProfile.userId))
        .filter((q) => q.and(
          q.gte(q.field("date"), args.startDate),
          q.lte(q.field("date"), args.endDate)
        ))
        .collect();

      if (sales.length > 0 || productSales.length > 0) {
        allSales.push({
          userId: userProfile.userId,
          userName: userProfile.name,
          userRole: userProfile.role,
          sales,
          productSales,
          totalCashSales: sales.reduce((sum, s) => sum + (s.cashSales || 0), 0),
          totalItems: productSales.reduce((sum, s) => sum + s.quantity, 0),
        });
      }
    }

    return allSales;
  },
});

// Ver consumo de estoque de todos
export const getAllConsumption = query({
  args: {
    startDate: v.string(),
    endDate: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!profile || profile.role !== "MASTER") {
      throw new Error("Apenas o MASTER pode ver todo o consumo");
    }

    // Buscar todos os perfis
    const allProfiles = await ctx.db
      .query("userProfiles")
      .collect();

    const allConsumption = [];

    for (const userProfile of allProfiles) {
      const consumption = await ctx.db
        .query("dailyConsumption")
        .withIndex("by_user_date", (q) => q.eq("userId", userProfile.userId))
        .filter((q) => q.and(
          q.gte(q.field("date"), args.startDate),
          q.lte(q.field("date"), args.endDate)
        ))
        .collect();

      if (consumption.length > 0) {
        allConsumption.push({
          userId: userProfile.userId,
          userName: userProfile.name,
          userRole: userProfile.role,
          consumption,
        });
      }
    }

    return allConsumption;
  },
});
