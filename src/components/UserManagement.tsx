import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { Id } from "../../convex/_generated/dataModel";

export function UserManagement() {
  const [startDate, setStartDate] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() - 30);
    return date.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [editingUserId, setEditingUserId] = useState<Id<"users"> | null>(null);
  const [newPassword, setNewPassword] = useState("");

  const usersPerformance = useQuery(api.masterViews.getUsersPerformance, {
    startDate,
    endDate,
  });

  const toggleUserStatus = useMutation(api.userProfiles.toggleUserStatus);
  const updatePassword = useMutation(api.userProfiles.updateUserPassword);
  const deleteUser = useMutation(api.userProfiles.deleteUser);

  const handleToggleStatus = async (userId: Id<"users">) => {
    try {
      await toggleUserStatus({ targetUserId: userId });
      toast.success("Status do usuário atualizado!");
    } catch (error) {
      toast.error("Erro ao atualizar status");
      console.error(error);
    }
  };

  const handleUpdatePassword = async (userId: Id<"users">) => {
    if (!newPassword || newPassword.length < 6) {
      toast.error("Senha deve ter no mínimo 6 caracteres");
      return;
    }

    try {
      await updatePassword({ targetUserId: userId, newPassword });
      toast.success("Senha atualizada com sucesso!");
      setEditingUserId(null);
      setNewPassword("");
    } catch (error) {
      toast.error("Erro ao atualizar senha");
      console.error(error);
    }
  };

  const handleDeleteUser = async (userId: Id<"users">, userName: string) => {
    const confirmed = window.confirm(
      `⚠️ ATENÇÃO!\n\nTem certeza que deseja EXCLUIR o usuário "${userName}"?\n\nEsta ação NÃO pode ser desfeita!\n\n✅ Clique em OK para EXCLUIR\n❌ Clique em Cancelar para manter o usuário`
    );

    if (!confirmed) return;

    try {
      await deleteUser({ targetUserId: userId });
      toast.success(`Usuário "${userName}" excluído com sucesso!`);
    } catch (error: any) {
      toast.error(error.message || "Erro ao excluir usuário");
      console.error(error);
    }
  };

  const getRankingEmoji = (ranking: number) => {
    if (ranking === 1) return "🥇";
    if (ranking === 2) return "🥈";
    if (ranking === 3) return "🥉";
    return `#${ranking}`;
  };

  const getPerformanceColor = (score: number) => {
    if (score >= 75) return "bg-green-500";
    if (score >= 50) return "bg-yellow-500";
    return "bg-red-500";
  };

  const getPerformanceLabel = (score: number) => {
    if (score >= 75) return "Excelente 🟢";
    if (score >= 50) return "Bom 🟡";
    return "Precisa Melhorar 🔴";
  };

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 border-2 border-purple-200 dark:border-purple-800 rounded-lg p-6 card-hover">
        <h2 className="text-3xl font-bold text-purple-800 dark:text-purple-300 mb-4 flex items-center gap-3">
          <span className="text-4xl">👥</span> Gerenciar Usuários
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mb-4">
          Visualize e gerencie todos os usuários cadastrados com métricas de desempenho
        </p>

        {/* Filtros de Data */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              📅 Data Inicial
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full border-2 border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-4 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              📅 Data Final
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full border-2 border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-4 py-2"
            />
          </div>
        </div>
      </div>

      {/* Lista de Usuários */}
      {!usersPerformance ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
        </div>
      ) : usersPerformance.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-lg p-12 text-center">
          <div className="text-6xl mb-4">👥</div>
          <h3 className="text-xl font-bold text-gray-700 dark:text-gray-300 mb-2">
            Nenhum usuário encontrado
          </h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {usersPerformance.map((user: any, index: number) => (
            <div
              key={user.userId}
              className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 card-hover animate-slide-up border-2 border-gray-200 dark:border-gray-700"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Header do Usuário */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                  {user.profilePhoto ? (
                    <img 
                      src={user.profilePhoto} 
                      alt={user.name}
                      className="w-16 h-16 rounded-full object-cover shadow-lg border-4 border-purple-200 dark:border-purple-700"
                    />
                  ) : (
                    <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <h3 className="text-2xl font-bold text-gray-800 dark:text-white">
                      {user.name}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      📧 {user.email}
                    </p>
                    <div className="flex gap-2 mt-2">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                        user.role === "MASTER" 
                          ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400" 
                          : "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                      }`}>
                        {user.role === "MASTER" ? "👑 Mestre" : "👤 Vendedor"}
                      </span>
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                        user.isActive 
                          ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" 
                          : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                      }`}>
                        {user.isActive ? "✅ Ativo" : "❌ Inativo"}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-4xl mb-2">
                    {getRankingEmoji(user.metrics.ranking)}
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Ranking
                  </p>
                </div>
              </div>

              {/* Barra de Desempenho */}
              <div className="mb-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    📊 Desempenho Geral
                  </span>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">
                    {getPerformanceLabel(user.metrics.performanceScore)}
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4 overflow-hidden">
                  <div
                    className={`h-full ${getPerformanceColor(user.metrics.performanceScore)} transition-all duration-1000 ease-out rounded-full`}
                    style={{ 
                      width: `${user.metrics.performanceScore}%`,
                      animationDelay: `${index * 0.1}s`
                    }}
                  ></div>
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 text-right">
                  {user.metrics.performanceScore}% de performance
                </p>
              </div>

              {/* Métricas */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 p-3 rounded-lg border border-green-200 dark:border-green-800">
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">💰 Total</p>
                  <p className="text-lg font-bold text-green-600 dark:text-green-400">
                    R$ {user.metrics.totalCashSales.toFixed(2)}
                  </p>
                </div>
                <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 p-3 rounded-lg border border-blue-200 dark:border-blue-800">
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">📦 Itens</p>
                  <p className="text-lg font-bold text-blue-600 dark:text-blue-400">
                    {user.metrics.totalItems}
                  </p>
                </div>
                <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 p-3 rounded-lg border border-purple-200 dark:border-purple-800">
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">📅 Dias</p>
                  <p className="text-lg font-bold text-purple-600 dark:text-purple-400">
                    {user.metrics.daysWorked}
                  </p>
                </div>
                <div className="bg-gradient-to-br from-orange-50 to-yellow-50 dark:from-orange-900/20 dark:to-yellow-900/20 p-3 rounded-lg border border-orange-200 dark:border-orange-800">
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">📈 Média/Dia</p>
                  <p className="text-lg font-bold text-orange-600 dark:text-orange-400">
                    R$ {user.metrics.avgPerDay.toFixed(2)}
                  </p>
                </div>
                <div className="bg-gradient-to-br from-pink-50 to-rose-50 dark:from-pink-900/20 dark:to-rose-900/20 p-3 rounded-lg border border-pink-200 dark:border-pink-800">
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">🎯 Vendas</p>
                  <p className="text-lg font-bold text-pink-600 dark:text-pink-400">
                    {user.metrics.salesCount}
                  </p>
                </div>
              </div>

              {/* Ações */}
              <div className="flex gap-3 flex-wrap">
                {editingUserId === user.userId ? (
                  <div className="flex gap-2 w-full">
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Nova senha (mín. 6 caracteres)"
                      className="flex-1 px-4 py-2 border-2 border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg"
                    />
                    <button
                      onClick={() => handleUpdatePassword(user.userId)}
                      className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-medium"
                    >
                      ✅ Salvar
                    </button>
                    <button
                      onClick={() => {
                        setEditingUserId(null);
                        setNewPassword("");
                      }}
                      className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors font-medium"
                    >
                      ❌ Cancelar
                    </button>
                  </div>
                ) : (
                  <>
                    <button
                      onClick={() => setEditingUserId(user.userId)}
                      className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium flex items-center gap-2"
                    >
                      🔑 Editar Senha
                    </button>
                    <button
                      onClick={() => handleToggleStatus(user.userId)}
                      className={`px-4 py-2 ${
                        user.isActive 
                          ? "bg-yellow-500 hover:bg-yellow-600" 
                          : "bg-green-500 hover:bg-green-600"
                      } text-white rounded-lg transition-colors font-medium flex items-center gap-2`}
                    >
                      {user.isActive ? "⏸️ Desativar" : "✅ Ativar"}
                    </button>
                    {user.role !== "MASTER" && (
                      <button
                        onClick={() => handleDeleteUser(user.userId, user.name)}
                        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors font-medium flex items-center gap-2 border-2 border-red-800"
                      >
                        🗑️ Excluir
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
