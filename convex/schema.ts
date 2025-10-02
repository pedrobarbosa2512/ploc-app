import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  // Perfis de usuário com roles
  userProfiles: defineTable({
    userId: v.id("users"),
    role: v.union(v.literal("MASTER"), v.literal("SELLER")),
    name: v.string(),
    masterId: v.optional(v.id("users")), // ID do mestre (para vendedores)
    isActive: v.boolean(),
    createdAt: v.number(),
    profilePhoto: v.optional(v.string()), // URL da foto de perfil
    workLocation: v.optional(v.string()), // Local de trabalho do vendedor
  }).index("by_user", ["userId"])
    .index("by_master", ["masterId"]),

  // Configurações de preços dos produtos
  productPrices: defineTable({
    userId: v.id("users"),
    product: v.union(v.literal("pipoca"), v.literal("batata"), v.literal("pipoca_doce"), v.literal("pipoca_salgada")), // Aceita produtos antigos
    size: v.union(v.literal("P"), v.literal("M"), v.literal("G")),
    price: v.number(),
    cost: v.optional(v.number()), // Custo (só visível para MASTER)
  }).index("by_user", ["userId"]),

  // Registro de vendas diárias
  dailySales: defineTable({
    userId: v.id("users"),
    sellerId: v.optional(v.id("users")), // ID do vendedor que fez a venda (opcional para compatibilidade)
    date: v.string(), // YYYY-MM-DD
    // Campos novos (sistema simplificado)
    initialCash: v.optional(v.number()), // Dinheiro inicial no caixa
    finalCash: v.optional(v.number()), // Dinheiro final no caixa
    cashSales: v.optional(v.number()), // Vendas em dinheiro (calculado: finalCash - initialCash)
    timestamp: v.optional(v.number()), // Data e hora do registro
    // Campos antigos (para compatibilidade)
    totalCash: v.optional(v.number()),
    cashInBox: v.optional(v.number()),
    initialChange: v.optional(v.number()),
    finalChange: v.optional(v.number()),
    netProfit: v.optional(v.number()),
  }).index("by_user_date", ["userId", "date"])
    .index("by_seller_date", ["sellerId", "date"]),

  // Vendas por produto
  productSales: defineTable({
    userId: v.id("users"),
    sellerId: v.optional(v.id("users")), // ID do vendedor (opcional para compatibilidade)
    date: v.string(),
    product: v.union(v.literal("pipoca"), v.literal("batata"), v.literal("pipoca_doce"), v.literal("pipoca_salgada")), // Aceita produtos antigos
    size: v.union(v.literal("P"), v.literal("M"), v.literal("G")),
    quantity: v.number(),
    totalValue: v.number(),
    timestamp: v.optional(v.number()), // Data e hora do registro
  }).index("by_user_date", ["userId", "date"])
    .index("by_seller_date", ["sellerId", "date"]),

  // Estoque de insumos
  inventory: defineTable({
    userId: v.id("users"),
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
      // Compatibilidade com nomes antigos
      v.literal("embalagem_p"),
      v.literal("embalagem_m"),
      v.literal("embalagem_g")
    ),
    currentQuantity: v.number(),
    unit: v.string(), // kg, litros, unidades, etc (unidade base)
    
    // NOVO v2.6: Unidades personalizadas
    useCustomUnit: v.optional(v.boolean()), // Se usa unidade personalizada (garrafa, saco, etc.)
    customUnitName: v.optional(v.string()), // Nome da unidade (ex: "Garrafa", "Saco")
    quantityPerUnit: v.optional(v.number()), // Quanto cada unidade representa (ex: 960ml por garrafa)
    
    minAlert: v.number(), // Quantidade mínima para alerta
    costPerUnit: v.optional(v.number()), // Custo por unidade
    lastPurchaseDate: v.optional(v.number()), // Data da última compra
    lastPurchaseQuantity: v.optional(v.number()), // Quantidade da última compra
  }).index("by_user", ["userId"]),

  // Consumo diário de insumos
  dailyConsumption: defineTable({
    userId: v.id("users"),
    sellerId: v.id("users"), // Quem registrou o consumo
    date: v.string(),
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
    timestamp: v.number(), // Data e hora AUTOMÁTICA do registro
    
    // NOVO v2.7: Sistema de aprovação
    approvalStatus: v.optional(v.union(
      v.literal("pending"),    // Aguardando aprovação
      v.literal("approved"),   // Aprovado pelo mestre
      v.literal("rejected")    // Rejeitado pelo mestre
    )),
    approvedBy: v.optional(v.id("users")), // Quem aprovou/rejeitou
    approvedAt: v.optional(v.number()), // Quando foi aprovado/rejeitado
    requestGroupId: v.optional(v.string()), // Agrupa múltiplos itens da mesma solicitação
  }).index("by_user_date", ["userId", "date"])
    .index("by_seller", ["sellerId"])
    .index("by_item", ["item"])
    .index("by_status", ["approvalStatus"])
    .index("by_group", ["requestGroupId"]),

  // Histórico de compras de estoque
  purchaseHistory: defineTable({
    userId: v.id("users"),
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
    totalCost: v.number(),
    supplier: v.optional(v.string()), // Fornecedor
    purchaseDate: v.number(), // Timestamp da compra
    notes: v.optional(v.string()), // Observações
  }).index("by_user", ["userId"])
    .index("by_user_item", ["userId", "item"])
    .index("by_date", ["purchaseDate"]),

  // Resumo financeiro diário
  financialSummaries: defineTable({
    userId: v.id("users"),
    date: v.string(), // YYYY-MM-DD
    totalSold: v.number(), // Total vendido calculado das vendas
    cashInHand: v.number(), // Dinheiro em mãos
    previousCashInBox: v.number(), // Dinheiro anterior no caixa
    cashToLeave: v.number(), // Dinheiro a deixar para o próximo dia
    totalCash: v.number(), // Total no caixa
    netProfit: v.number(), // Lucro líquido
  }).index("by_user_date", ["userId", "date"]),
  carts: defineTable({
    ownerId: v.id("users"),
    name: v.string(),
    vendorName: v.string(),
    isActive: v.boolean(),
  }).index("by_owner", ["ownerId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
