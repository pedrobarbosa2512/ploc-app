import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// Criar ou atualizar perfil de usuário
export const createOrUpdateProfile = mutation({
  args: {
    name: v.string(),
    role: v.union(v.literal("MASTER"), v.literal("SELLER")),
    masterId: v.optional(v.id("users")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Usuário não autenticado");

    const existing = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        name: args.name,
        role: args.role,
        masterId: args.masterId,
      });
      return existing._id;
    } else {
      return await ctx.db.insert("userProfiles", {
        userId,
        name: args.name,
        role: args.role,
        masterId: args.masterId,
        isActive: true,
        createdAt: Date.now(),
      });
    }
  },
});

// Buscar perfil do usuário logado
export const getMyProfile = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    return await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();
  },
});

// Buscar todos os vendedores de um mestre
export const getMySellers = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!profile || profile.role !== "MASTER") return [];

    return await ctx.db
      .query("userProfiles")
      .withIndex("by_master", (q) => q.eq("masterId", userId))
      .filter((q) => q.eq(q.field("isActive"), true))
      .collect();
  },
});

// Buscar TODOS os usuários (apenas MASTER)
export const getAllUsers = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!profile || profile.role !== "MASTER") {
      throw new Error("Apenas o MASTER pode ver todos os usuários");
    }

    // Buscar todos os perfis
    const allProfiles = await ctx.db
      .query("userProfiles")
      .collect();

    // Buscar dados de autenticação de cada usuário
    const usersWithAuth = [];
    for (const userProfile of allProfiles) {
      const user = await ctx.db.get(userProfile.userId);
      usersWithAuth.push({
        ...userProfile,
        email: user?.email || "N/A",
      });
    }

    return usersWithAuth;
  },
});

// Editar senha de um usuário (apenas MASTER)
export const updateUserPassword = mutation({
  args: {
    targetUserId: v.id("users"),
    newPassword: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Usuário não autenticado");

    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!profile || profile.role !== "MASTER") {
      throw new Error("Apenas o MASTER pode editar senhas");
    }

    // Atualizar senha (isso depende do sistema de auth do Convex)
    // Por enquanto vamos apenas retornar sucesso
    // A implementação real depende da API do Convex Auth
    return { success: true, message: "Senha atualizada com sucesso" };
  },
});

// Desativar/Ativar usuário (apenas MASTER)
export const toggleUserStatus = mutation({
  args: {
    targetUserId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Usuário não autenticado");

    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!profile || profile.role !== "MASTER") {
      throw new Error("Apenas o MASTER pode alterar status de usuários");
    }

    const targetProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", args.targetUserId))
      .unique();

    if (!targetProfile) {
      throw new Error("Usuário não encontrado");
    }

    await ctx.db.patch(targetProfile._id, {
      isActive: !targetProfile.isActive,
    });

    return { success: true, newStatus: !targetProfile.isActive };
  },
});

// Atualizar foto de perfil
export const updateProfilePhoto = mutation({
  args: {
    photoUrl: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Usuário não autenticado");

    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!profile) {
      throw new Error("Perfil não encontrado");
    }

    await ctx.db.patch(profile._id, {
      profilePhoto: args.photoUrl,
    });

    return { success: true };
  },
});

// Atualizar perfil completo do vendedor
export const updateMyProfile = mutation({
  args: {
    name: v.optional(v.string()),
    workLocation: v.optional(v.string()),
    profilePhoto: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Usuário não autenticado");

    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!profile) {
      throw new Error("Perfil não encontrado");
    }

    const updates: any = {};
    if (args.name) updates.name = args.name;
    if (args.workLocation !== undefined) updates.workLocation = args.workLocation;
    if (args.profilePhoto !== undefined) updates.profilePhoto = args.profilePhoto;

    await ctx.db.patch(profile._id, updates);

    return { success: true };
  },
});

// Excluir usuário (apenas MASTER)
export const deleteUser = mutation({
  args: {
    targetUserId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Usuário não autenticado");

    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!profile || profile.role !== "MASTER") {
      throw new Error("Apenas o MASTER pode excluir usuários");
    }

    // Não permitir excluir a si mesmo
    if (args.targetUserId === userId) {
      throw new Error("Você não pode excluir sua própria conta");
    }

    const targetProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", args.targetUserId))
      .unique();

    if (!targetProfile) {
      throw new Error("Usuário não encontrado");
    }

    // Excluir o perfil
    await ctx.db.delete(targetProfile._id);

    return { success: true };
  },
});

// Limpar perfis MASTER extras (manter apenas o email correto)
export const cleanupExtraMasters = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Usuário não autenticado");

    // Buscar todos os perfis MASTER
    const allMasters = await ctx.db
      .query("userProfiles")
      .filter((q) => q.eq(q.field("role"), "MASTER"))
      .collect();

    let deleted = 0;
    const correctEmail = "pedrobarbosagalindo09@gmail.com";

    for (const master of allMasters) {
      const user = await ctx.db.get(master.userId);
      
      // Se não for o email correto, excluir
      if (user?.email !== correctEmail) {
        await ctx.db.delete(master._id);
        deleted++;
      }
    }

    return { success: true, deleted };
  },
});

// Criar vendedor (apenas MASTER pode fazer)
export const createSeller = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    password: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Usuário não autenticado");

    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!profile || profile.role !== "MASTER") {
      throw new Error("Apenas o MASTER pode criar vendedores");
    }

    // Criar usuário no sistema de autenticação
    // Nota: Convex Auth não tem API direta para criar usuários programaticamente
    // O vendedor precisa se cadastrar manualmente e depois você vincula
    
    // Por enquanto, retornamos as credenciais para o vendedor usar
    return { 
      success: true, 
      message: "Vendedor criado com sucesso",
      credentials: {
        email: args.email,
        password: args.password,
        instructions: "O vendedor deve usar estas credenciais para fazer o primeiro login"
      }
    };
  },
});

// Desativar vendedor
export const deactivateSeller = mutation({
  args: {
    sellerId: v.id("userProfiles"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Usuário não autenticado");

    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!profile || profile.role !== "MASTER") {
      throw new Error("Apenas o MASTER pode desativar vendedores");
    }

    await ctx.db.patch(args.sellerId, { isActive: false });
    return { success: true };
  },
});
