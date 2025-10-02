import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// Registrar compra de estoque
export const registerPurchase = mutation({
  args: {
    item: v.union(
      v.literal("milho"),
      v.literal("acucar"),
      v.literal("oleo"),
      v.literal("leite_condensado"),
      v.literal("corante"),
      v.literal("essencia_coco"),
      v.literal("caixinha_p"),
      v.literal("caixinha_m"),
      v.literal("caixinha_g"),
      v.literal("pegadores"),
      v.literal("batata"),
      v.literal("sal"),
      v.literal("gas"),
      v.literal("embalagem_p"),
      v.literal("embalagem_m"),
      v.literal("embalagem_g")
    ),
    quantity: v.number(),
    costPerUnit: v.number(),
    supplier: v.optional(v.string()),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Usuário não autenticado");

    const totalCost = args.quantity * args.costPerUnit;
    const purchaseDate = Date.now();

    // Registrar no histórico
    await ctx.db.insert("purchaseHistory", {
      userId,
      item: args.item,
      quantity: args.quantity,
      costPerUnit: args.costPerUnit,
      totalCost,
      supplier: args.supplier,
      purchaseDate,
      notes: args.notes,
    });

    // Atualizar estoque
    const inventoryItem = await ctx.db
      .query("inventory")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("item"), args.item))
      .unique();

    if (inventoryItem) {
      await ctx.db.patch(inventoryItem._id, {
        currentQuantity: inventoryItem.currentQuantity + args.quantity,
        costPerUnit: args.costPerUnit,
        lastPurchaseDate: purchaseDate,
        lastPurchaseQuantity: args.quantity,
      });
    }

    return { success: true };
  },
});

// Ver histórico de compras
export const getPurchaseHistory = query({
  args: {
    item: v.optional(v.union(
      v.literal("milho"),
      v.literal("acucar"),
      v.literal("oleo"),
      v.literal("leite_condensado"),
      v.literal("corante"),
      v.literal("essencia_coco"),
      v.literal("caixinha_p"),
      v.literal("caixinha_m"),
      v.literal("caixinha_g"),
      v.literal("pegadores"),
      v.literal("batata"),
      v.literal("sal"),
      v.literal("gas"),
      v.literal("embalagem_p"),
      v.literal("embalagem_m"),
      v.literal("embalagem_g")
    )),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    if (args.item) {
      return await ctx.db
        .query("purchaseHistory")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .filter((q) => q.eq(q.field("item"), args.item))
        .order("desc")
        .take(20);
    }

    return await ctx.db
      .query("purchaseHistory")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .take(50);
  },
});

// Inicializar estoque padrão
export const initializeInventory = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Usuário não autenticado");

    const existing = await ctx.db
      .query("inventory")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .first();

    if (!existing) {
      const defaultInventory = [
        // Insumos principais
        { item: "milho", currentQuantity: 5, unit: "kg", minAlert: 2, costPerUnit: 7.60 }, // R$ 38,00 / 5kg
        { item: "batata", currentQuantity: 5, unit: "kg", minAlert: 2, costPerUnit: 37.00 },
        { item: "acucar", currentQuantity: 5, unit: "kg", minAlert: 2, costPerUnit: 5.00 }, // R$ 25,00 / 5kg
        { item: "oleo", currentQuantity: 5, unit: "litros", minAlert: 2, costPerUnit: 8.00 },
        { item: "sal", currentQuantity: 1, unit: "kg", minAlert: 0.5, costPerUnit: 5.00 },
        { item: "leite_condensado", currentQuantity: 10, unit: "unidades", minAlert: 3, costPerUnit: 6.50 },
        
        // Temperos e essências
        { item: "essencia_coco", currentQuantity: 960, unit: "ml", minAlert: 200, costPerUnit: 0.022 }, // R$ 21,00 / 960ml
        { item: "corante", currentQuantity: 500, unit: "g", minAlert: 100, costPerUnit: 0.05 }, // R$ 25,00 / 500g
        
        // Embalagens
        { item: "caixinha_p", currentQuantity: 100, unit: "unidades", minAlert: 20, costPerUnit: 0.23 }, // R$ 11,50 / 50un
        { item: "caixinha_m", currentQuantity: 100, unit: "unidades", minAlert: 20, costPerUnit: 0.25 }, // R$ 12,60 / 50un
        { item: "caixinha_g", currentQuantity: 100, unit: "unidades", minAlert: 20, costPerUnit: 0.29 }, // R$ 14,40 / 50un
        { item: "pegadores", currentQuantity: 200, unit: "unidades", minAlert: 50, costPerUnit: 0.17 }, // R$ 17,00 / 100un
        
        // Gás
        { item: "gas", currentQuantity: 1, unit: "botijão", minAlert: 0.3, costPerUnit: 100.00 }, // Estimativa
      ];

      for (const item of defaultInventory) {
        await ctx.db.insert("inventory", {
          userId,
          item: item.item as any,
          currentQuantity: item.currentQuantity,
          unit: item.unit,
          minAlert: item.minAlert,
          costPerUnit: item.costPerUnit,
        });
      }
    }

    return { success: true };
  },
});

// Buscar estoque
export const getInventory = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    return await ctx.db
      .query("inventory")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();
  },
});

// Atualizar quantidade do estoque
export const updateInventoryQuantity = mutation({
  args: {
    item: v.union(
      v.literal("milho"),
      v.literal("acucar"),
      v.literal("oleo"),
      v.literal("leite_condensado"),
      v.literal("corante"),
      v.literal("essencia_coco"),
      v.literal("embalagem_p"),
      v.literal("embalagem_m"),
      v.literal("embalagem_g"),
      v.literal("batata"),
      v.literal("gas")
    ),
    newQuantity: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Usuário não autenticado");

    const inventoryItem = await ctx.db
      .query("inventory")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("item"), args.item))
      .unique();

    if (inventoryItem) {
      await ctx.db.patch(inventoryItem._id, {
        currentQuantity: args.newQuantity,
      });
    }

    return { success: true };
  },
});

// Registrar consumo diário
export const registerDailyConsumption = mutation({
  args: {
    date: v.string(),
    consumption: v.array(v.object({
      item: v.union(
        v.literal("milho"),
        v.literal("acucar"),
        v.literal("oleo"),
        v.literal("leite_condensado"),
        v.literal("corante"),
        v.literal("essencia_coco"),
        v.literal("caixinha_p"),
        v.literal("caixinha_m"),
        v.literal("caixinha_g"),
        v.literal("pegadores"),
        v.literal("batata"),
        v.literal("sal"),
        v.literal("gas"),
        // Compatibilidade
        v.literal("embalagem_p"),
        v.literal("embalagem_m"),
        v.literal("embalagem_g")
      ),
      quantityUsed: v.number(),
    })),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Usuário não autenticado");

    // Buscar perfil do usuário para encontrar o mestre
    const userProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    // NOVO v2.7: Gerar ID único para agrupar itens da mesma solicitação
    const requestGroupId = `${userId}_${Date.now()}`;

    // Cada vendedor registra consumo como PENDENTE
    for (const consumption of args.consumption) {
      await ctx.db.insert("dailyConsumption", {
        userId, // Estoque do próprio vendedor
        sellerId: userId, // Quem registrou o consumo
        date: args.date,
        item: consumption.item,
        quantityUsed: consumption.quantityUsed,
        timestamp: Date.now(), // Data e hora automática
        // NOVO v2.7: Inicia como PENDENTE
        approvalStatus: "pending",
        requestGroupId, // Agrupa todos os itens desta solicitação
      });

      // NOVO v2.7: NÃO desconta automaticamente mais
      // O estoque só será descontado quando o mestre APROVAR
    }

    return { success: true, requestGroupId };
  },
});

// Alertas de estoque baixo
export const getLowStockAlerts = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const inventory = await ctx.db
      .query("inventory")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    return inventory.filter(item => item.currentQuantity <= item.minAlert);
  },
});

// NOVO v2.7: Buscar vendedores com solicitações pendentes
export const getSellersWithPendingRequests = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    // Buscar todos os vendedores do mestre
    const sellers = await ctx.db
      .query("userProfiles")
      .withIndex("by_master", (q) => q.eq("masterId", userId))
      .filter((q) => q.eq(q.field("role"), "SELLER"))
      .collect();

    // Para cada vendedor, contar solicitações pendentes
    const sellersWithCounts = await Promise.all(
      sellers.map(async (seller) => {
        const pendingRequests = await ctx.db
          .query("dailyConsumption")
          .withIndex("by_seller", (q) => q.eq("sellerId", seller.userId))
          .filter((q) => q.eq(q.field("approvalStatus"), "pending"))
          .collect();

        // Agrupar por requestGroupId para contar solicitações únicas
        const uniqueGroups = new Set(pendingRequests.map(r => r.requestGroupId));

        // Pegar última solicitação
        const lastRequest = pendingRequests.sort((a, b) => b.timestamp - a.timestamp)[0];

        return {
          sellerId: seller.userId,
          sellerName: seller.name,
          sellerPhoto: seller.profilePhoto,
          pendingCount: uniqueGroups.size,
          lastRequestDate: lastRequest?.timestamp,
        };
      })
    );

    return sellersWithCounts.filter(s => s.pendingCount > 0);
  },
});

// NOVO v2.7: Buscar solicitações pendentes de um vendedor específico
export const getPendingRequestsBySeller = query({
  args: { sellerId: v.id("users") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    // Buscar todas as solicitações pendentes do vendedor
    const requests = await ctx.db
      .query("dailyConsumption")
      .withIndex("by_seller", (q) => q.eq("sellerId", args.sellerId))
      .filter((q) => q.eq(q.field("approvalStatus"), "pending"))
      .collect();

    // Agrupar por requestGroupId
    const grouped = requests.reduce((acc, req) => {
      const groupId = req.requestGroupId || req._id.toString();
      if (!acc[groupId]) {
        acc[groupId] = [];
      }
      acc[groupId].push(req);
      return acc;
    }, {} as Record<string, typeof requests>);

    // Transformar em array de grupos
    return Object.entries(grouped).map(([groupId, items]) => ({
      groupId,
      timestamp: items[0].timestamp,
      date: items[0].date,
      items: items.map(item => ({
        id: item._id,
        item: item.item,
        quantityUsed: item.quantityUsed,
      })),
    }));
  },
});

// NOVO v2.7: Aprovar solicitação
export const approveRequest = mutation({
  args: { requestGroupId: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Usuário não autenticado");

    // Buscar todos os itens da solicitação
    const items = await ctx.db
      .query("dailyConsumption")
      .withIndex("by_group", (q) => q.eq("requestGroupId", args.requestGroupId))
      .filter((q) => q.eq(q.field("approvalStatus"), "pending"))
      .collect();

    if (items.length === 0) {
      throw new Error("Solicitação não encontrada ou já processada");
    }

    const sellerId = items[0].sellerId;

    // Buscar perfil do vendedor para encontrar o mestre
    const sellerProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", sellerId))
      .unique();

    // Aprovar cada item e descontar do estoque
    for (const item of items) {
      // Marcar como aprovado
      await ctx.db.patch(item._id, {
        approvalStatus: "approved",
        approvedBy: userId,
        approvedAt: Date.now(),
      });

      // Descontar do estoque do vendedor
      const sellerInventory = await ctx.db
        .query("inventory")
        .withIndex("by_user", (q) => q.eq("userId", sellerId))
        .filter((q) => q.eq(q.field("item"), item.item))
        .unique();

      if (sellerInventory) {
        await ctx.db.patch(sellerInventory._id, {
          currentQuantity: Math.max(0, sellerInventory.currentQuantity - item.quantityUsed),
        });
      }

      // Descontar do estoque do MESTRE
      const masterId = sellerProfile?.masterId || userId;
      const masterInventory = await ctx.db
        .query("inventory")
        .withIndex("by_user", (q) => q.eq("userId", masterId))
        .filter((q) => q.eq(q.field("item"), item.item))
        .unique();

      if (masterInventory) {
        await ctx.db.patch(masterInventory._id, {
          currentQuantity: Math.max(0, masterInventory.currentQuantity - item.quantityUsed),
        });
      }
    }

    return { success: true, itemsApproved: items.length };
  },
});

// NOVO v2.7: Rejeitar solicitação
export const rejectRequest = mutation({
  args: { requestGroupId: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Usuário não autenticado");

    // Buscar todos os itens da solicitação
    const items = await ctx.db
      .query("dailyConsumption")
      .withIndex("by_group", (q) => q.eq("requestGroupId", args.requestGroupId))
      .filter((q) => q.eq(q.field("approvalStatus"), "pending"))
      .collect();

    if (items.length === 0) {
      throw new Error("Solicitação não encontrada ou já processada");
    }

    // Rejeitar cada item (NÃO desconta do estoque)
    for (const item of items) {
      await ctx.db.patch(item._id, {
        approvalStatus: "rejected",
        approvedBy: userId,
        approvedAt: Date.now(),
      });
    }

    return { success: true, itemsRejected: items.length };
  },
});

// NOVO v2.7: Excluir solicitação
export const deleteRequest = mutation({
  args: { requestGroupId: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Usuário não autenticado");

    // Buscar todos os itens da solicitação
    const items = await ctx.db
      .query("dailyConsumption")
      .withIndex("by_group", (q) => q.eq("requestGroupId", args.requestGroupId))
      .filter((q) => q.eq(q.field("approvalStatus"), "pending"))
      .collect();

    if (items.length === 0) {
      throw new Error("Solicitação não encontrada ou já processada");
    }

    // Deletar cada item permanentemente
    for (const item of items) {
      await ctx.db.delete(item._id);
    }

    return { success: true, itemsDeleted: items.length };
  },
});

// NOVO v2.6: Atualizar item de inventário completo
export const updateInventoryItem = mutation({
  args: {
    itemId: v.id("inventory"),
    useCustomUnit: v.optional(v.boolean()),
    customUnitName: v.optional(v.string()),
    quantityPerUnit: v.optional(v.number()),
    currentQuantity: v.number(),
    minAlert: v.number(),
    costPerUnit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Usuário não autenticado");

    // Verificar se o item pertence ao usuário
    const item = await ctx.db.get(args.itemId);
    if (!item) {
      throw new Error("Item não encontrado");
    }

    // Preparar dados de atualização
    const updateData: any = {
      currentQuantity: args.currentQuantity,
      minAlert: args.minAlert,
    };

    // Adicionar campos opcionais apenas se fornecidos
    if (args.useCustomUnit !== undefined) {
      updateData.useCustomUnit = args.useCustomUnit;
    }
    if (args.customUnitName !== undefined) {
      updateData.customUnitName = args.customUnitName;
    }
    if (args.quantityPerUnit !== undefined) {
      updateData.quantityPerUnit = args.quantityPerUnit;
    }
    if (args.costPerUnit !== undefined) {
      updateData.costPerUnit = args.costPerUnit;
    }

    // Atualizar item
    await ctx.db.patch(args.itemId, updateData);

    return { success: true };
  },
});
