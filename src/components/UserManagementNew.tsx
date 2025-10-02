import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { Id } from "../../convex/_generated/dataModel";

export function UserManagementNew() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUserId, setSelectedUserId] = useState<Id<"users"> | null>(null);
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
      toast.success("Status atualizado!");
    } catch (error) {
      toast.error("Erro ao atualizar status");
    }
  };

  const handleUpdatePassword = async (userId: Id<"users">) => {
    if (!newPassword || newPassword.length < 6) {
      toast.error("Senha deve ter no mínimo 6 caracteres");
      return;
    }

    try {
      await updatePassword({ targetUserId: userId, newPassword });
      toast.success("Senha atualizada!");
      setEditingUserId(null);
      setNewPassword("");
    } catch (error) {
      toast.error("Erro ao atualizar senha");
    }
  };

  const handleDeleteUser = async (userId: Id<"users">, userName: string) => {
    const confirmed = window.confirm(
      `⚠️ Tem certeza que deseja EXCLUIR "${userName}"?\n\nEsta ação NÃO pode ser desfeita!`
    );

    if (!confirmed) return;

    try {
      await deleteUser({ targetUserId: userId });
      toast.success(`"${userName}" excluído!`);
      setSelectedUserId(null);
    } catch (error: any) {
      toast.error(error.message || "Erro ao excluir");
    }
  };

  // Filtrar usuários pela busca
  const filteredUsers = usersPerformance?.filter((user: any) =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const selectedUser = filteredUsers.find((u: any) => u.userId === selectedUserId);

  const getRankingEmoji = (ranking: number) => {
    if (ranking === 1) return "🥇";
    if (ranking === 2) return "🥈";
    if (ranking === 3) return "🥉";
    return `#${ranking}`;
  };

  const getPerformanceColor = (score: number) => {
    if (score >= 75) return "text-green-600 dark:text-green-400";
    if (score >= 50) return "text-yellow-600 dark:text-yellow-400";
    return "text-red-600 dark:text-red-400";
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl p-6 text-white shadow-xl">
        <h2 className="text-3xl font-bold mb-2 flex items-center gap-3">
          <span>👥</span> Gerenciar Usuários
        </h2>
        <p className="text-purple-100">
          Pesquise e gerencie vendedores individualmente
        </p>
      </div>

      {/* Barra de Busca */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
        <div className="flex gap-4 items-center">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              🔍 Buscar Vendedor
            </label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Digite o nome ou email..."
              className="w-full px-4 py-3 border-2 border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-lg"
            />
          </div>
        </div>

        {/* Lista de Resultados */}
        {searchTerm && (
          <div className="mt-4 space-y-2 max-h-96 overflow-y-auto">
            {filteredUsers.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400 text-center py-4">
                Nenhum usuário encontrado
              </p>
            ) : (
              filteredUsers.map((user: any) => (
                <button
                  key={user.userId}
                  onClick={() => setSelectedUserId(user.userId)}
                  className={`w-full flex items-center gap-4 p-4 rounded-lg transition-all ${
                    selectedUserId === user.userId
                      ? "bg-purple-100 dark:bg-purple-900/30 border-2 border-purple-500"
                      : "bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 border-2 border-transparent"
                  }`}
                >
                  {user.profilePhoto ? (
                    <img
                      src={user.profilePhoto}
                      alt={user.name}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center text-white text-xl font-bold">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="flex-1 text-left">
                    <p className="font-bold text-gray-900 dark:text-white">{user.name}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{user.email}</p>
                  </div>
                  <div className="text-2xl">{getRankingEmoji(user.metrics.ranking)}</div>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      {/* Detalhes do Usuário Selecionado */}
      {selectedUser && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 space-y-6">
          {/* Header do Usuário */}
          <div className="flex items-center justify-between pb-6 border-b-2 border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-4">
              {selectedUser.profilePhoto ? (
                <img
                  src={selectedUser.profilePhoto}
                  alt={selectedUser.name}
                  className="w-20 h-20 rounded-full object-cover border-4 border-purple-200 dark:border-purple-700"
                />
              ) : (
                <div className="w-20 h-20 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center text-white text-3xl font-bold">
                  {selectedUser.name.charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <h3 className="text-3xl font-bold text-gray-900 dark:text-white">
                  {selectedUser.name}
                </h3>
                <p className="text-gray-600 dark:text-gray-400">{selectedUser.email}</p>
                <div className="flex gap-2 mt-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    selectedUser.role === "MASTER"
                      ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
                      : "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                  }`}>
                    {selectedUser.role === "MASTER" ? "👑 Mestre" : "👤 Vendedor"}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    selectedUser.isActive
                      ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                      : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                  }`}>
                    {selectedUser.isActive ? "✅ Ativo" : "❌ Inativo"}
                  </span>
                </div>
              </div>
            </div>
            <div className="text-6xl">{getRankingEmoji(selectedUser.metrics.ranking)}</div>
          </div>

          {/* Métricas de Performance */}
          <div>
            <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              📊 Desempenho no Período
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 p-4 rounded-lg border-2 border-green-200 dark:border-green-800">
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">💰 Total Vendido</p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                  R$ {selectedUser.metrics.totalCashSales.toFixed(2)}
                </p>
              </div>
              <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 p-4 rounded-lg border-2 border-blue-200 dark:border-blue-800">
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">📦 Itens Vendidos</p>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                  {selectedUser.metrics.totalItems}
                </p>
              </div>
              <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 p-4 rounded-lg border-2 border-purple-200 dark:border-purple-800">
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">📅 Dias Trabalhados</p>
                <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                  {selectedUser.metrics.daysWorked}
                </p>
              </div>
              <div className="bg-gradient-to-br from-orange-50 to-yellow-50 dark:from-orange-900/20 dark:to-yellow-900/20 p-4 rounded-lg border-2 border-orange-200 dark:border-orange-800">
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">📈 Média/Dia</p>
                <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                  R$ {selectedUser.metrics.avgPerDay.toFixed(2)}
                </p>
              </div>
            </div>
          </div>

          {/* Score de Performance */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-lg font-bold text-gray-900 dark:text-white">
                🎯 Performance Geral
              </span>
              <span className={`text-2xl font-bold ${getPerformanceColor(selectedUser.metrics.performanceScore)}`}>
                {selectedUser.metrics.performanceScore}%
              </span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-6">
              <div
                className={`h-6 rounded-full transition-all ${
                  selectedUser.metrics.performanceScore >= 75
                    ? "bg-green-500"
                    : selectedUser.metrics.performanceScore >= 50
                    ? "bg-yellow-500"
                    : "bg-red-500"
                }`}
                style={{ width: `${selectedUser.metrics.performanceScore}%` }}
              ></div>
            </div>
          </div>

          {/* Ações */}
          <div className="pt-6 border-t-2 border-gray-200 dark:border-gray-700">
            <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              ⚙️ Ações
            </h4>
            {editingUserId === selectedUser.userId ? (
              <div className="flex gap-2">
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Nova senha (mín. 6 caracteres)"
                  className="flex-1 px-4 py-2 border-2 border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg"
                />
                <button
                  onClick={() => handleUpdatePassword(selectedUser.userId)}
                  className="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 font-medium"
                >
                  ✅ Salvar
                </button>
                <button
                  onClick={() => {
                    setEditingUserId(null);
                    setNewPassword("");
                  }}
                  className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 font-medium"
                >
                  ❌ Cancelar
                </button>
              </div>
            ) : (
              <div className="flex gap-3 flex-wrap">
                <button
                  onClick={() => setEditingUserId(selectedUser.userId)}
                  className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-medium"
                >
                  🔑 Editar Senha
                </button>
                <button
                  onClick={() => handleToggleStatus(selectedUser.userId)}
                  className={`px-6 py-3 ${
                    selectedUser.isActive
                      ? "bg-yellow-500 hover:bg-yellow-600"
                      : "bg-green-500 hover:bg-green-600"
                  } text-white rounded-lg font-medium`}
                >
                  {selectedUser.isActive ? "⏸️ Desativar" : "✅ Ativar"}
                </button>
                {selectedUser.role !== "MASTER" && (
                  <button
                    onClick={() => handleDeleteUser(selectedUser.userId, selectedUser.name)}
                    className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium"
                  >
                    🗑️ Excluir
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
