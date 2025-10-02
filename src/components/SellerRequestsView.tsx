import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import { toast } from "sonner";

interface SellerRequestsViewProps {
  sellerId: Id<"users">;
  sellerName: string;
  onBack: () => void;
}

export function SellerRequestsView({ sellerId, sellerName, onBack }: SellerRequestsViewProps) {
  const requests = useQuery(api.inventory.getPendingRequestsBySeller, { sellerId });
  const approveRequest = useMutation(api.inventory.approveRequest);
  const rejectRequest = useMutation(api.inventory.rejectRequest);
  const deleteRequest = useMutation(api.inventory.deleteRequest);
  
  const [deletingGroupId, setDeletingGroupId] = useState<string | null>(null);

  const getItemName = (item: string) => {
    const names: Record<string, string> = {
      milho: "Milho",
      acucar: "Açúcar",
      oleo: "Óleo",
      leite_condensado: "Leite Condensado",
      corante: "Corante",
      essencia_coco: "Essência de Coco",
      caixinha_p: "Caixinha P",
      caixinha_m: "Caixinha M",
      caixinha_g: "Caixinha G",
      embalagem_p: "Embalagem P",
      embalagem_m: "Embalagem M",
      embalagem_g: "Embalagem G",
      pegadores: "Pegadores",
      batata: "Batata",
      sal: "Sal",
      gas: "Gás",
    };
    return names[item] || item;
  };

  const getItemIcon = (item: string) => {
    const icons: Record<string, string> = {
      milho: "🌽",
      acucar: "🍯",
      oleo: "🫒",
      leite_condensado: "🥛",
      corante: "🎨",
      essencia_coco: "🥥",
      caixinha_p: "📦",
      caixinha_m: "📦",
      caixinha_g: "📦",
      embalagem_p: "📦",
      embalagem_m: "📦",
      embalagem_g: "📦",
      pegadores: "🥢",
      batata: "🥔",
      sal: "🧂",
      gas: "🔥",
    };
    return icons[item] || "📦";
  };

  const handleApprove = async (groupId: string) => {
    try {
      await approveRequest({ requestGroupId: groupId });
      toast.success("Solicitação aprovada! Estoque atualizado.");
    } catch (error: any) {
      toast.error(error?.message || "Erro ao aprovar solicitação");
    }
  };

  const handleReject = async (groupId: string) => {
    try {
      await rejectRequest({ requestGroupId: groupId });
      toast.success("Solicitação rejeitada.");
    } catch (error: any) {
      toast.error(error?.message || "Erro ao rejeitar solicitação");
    }
  };

  const handleDelete = async (groupId: string) => {
    setDeletingGroupId(groupId);
  };

  const confirmDelete = async () => {
    if (!deletingGroupId) return;
    
    try {
      await deleteRequest({ requestGroupId: deletingGroupId });
      toast.success("Solicitação excluída permanentemente.");
      setDeletingGroupId(null);
    } catch (error: any) {
      toast.error(error?.message || "Erro ao excluir solicitação");
      setDeletingGroupId(null);
    }
  };

  if (requests === undefined) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin h-12 w-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Carregando solicitações...</p>
        </div>
      </div>
    );
  }

  if (requests.length === 0) {
    return (
      <div>
        <button
          onClick={onBack}
          className="mb-4 flex items-center gap-2 text-blue-600 dark:text-blue-400 hover:underline font-semibold"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Voltar para Lista
        </button>
        
        <div className="flex flex-col items-center justify-center py-12">
          <div className="text-6xl mb-4">✅</div>
          <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">
            Sem Solicitações
          </h3>
          <p className="text-gray-600 dark:text-gray-400 text-center max-w-md">
            {sellerName} não possui solicitações pendentes.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header com botão voltar */}
      <div className="mb-6">
        <button
          onClick={onBack}
          className="mb-4 flex items-center gap-2 text-blue-600 dark:text-blue-400 hover:underline font-semibold text-lg"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Voltar para Lista
        </button>

        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-4 rounded-lg border-2 border-blue-200 dark:border-blue-800">
          <h2 className="text-2xl font-bold text-blue-900 dark:text-blue-300 flex items-center gap-2">
            <span className="text-3xl">👤</span>
            {sellerName}
          </h2>
          <p className="text-sm text-blue-700 dark:text-blue-400 mt-1">
            {requests.length} solicitaç{requests.length !== 1 ? 'ões' : 'ão'} pendente{requests.length !== 1 ? 's' : ''}
          </p>
        </div>
      </div>

      {/* Lista de Solicitações */}
      <div className="space-y-6">
        {requests.map((request, index) => (
          <div
            key={request.groupId}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border-2 border-gray-200 dark:border-gray-700 overflow-hidden"
          >
            {/* Header da Solicitação */}
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 p-4 border-b-2 border-purple-200 dark:border-purple-800">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-purple-900 dark:text-purple-300">
                    ━━━ Solicitação #{index + 1} ━━━
                  </h3>
                  <p className="text-sm text-purple-700 dark:text-purple-400 mt-1">
                    📅 {new Date(request.timestamp).toLocaleString('pt-BR')}
                  </p>
                </div>
                <span className="px-4 py-2 bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-300 rounded-full text-sm font-bold">
                  ⏸️ PENDENTE
                </span>
              </div>
            </div>

            {/* Lista de Itens */}
            <div className="p-6">
              <h4 className="font-bold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
                <span className="text-xl">📦</span>
                Itens solicitados:
              </h4>
              
              <div className="space-y-2 mb-6">
                {request.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between bg-gray-50 dark:bg-gray-700 p-3 rounded-lg"
                  >
                    <span className="flex items-center gap-2 font-medium text-gray-800 dark:text-white">
                      <span className="text-2xl">{getItemIcon(item.item)}</span>
                      {getItemName(item.item)}
                    </span>
                    <span className="font-bold text-blue-600 dark:text-blue-400 text-lg">
                      {item.quantityUsed}
                    </span>
                  </div>
                ))}
              </div>

              {/* Botões de Ação */}
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => handleApprove(request.groupId)}
                  className="flex-1 min-w-[200px] px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg font-bold hover:scale-105 transition-transform shadow-lg flex items-center justify-center gap-2"
                >
                  ✅ Aprovar
                  <span className="text-xs">(Desconta estoque)</span>
                </button>

                <button
                  onClick={() => handleReject(request.groupId)}
                  className="flex-1 min-w-[200px] px-6 py-3 bg-gradient-to-r from-yellow-500 to-orange-600 text-white rounded-lg font-bold hover:scale-105 transition-transform shadow-lg flex items-center justify-center gap-2"
                >
                  ❌ Rejeitar
                  <span className="text-xs">(Nega com registro)</span>
                </button>

                <button
                  onClick={() => handleDelete(request.groupId)}
                  className="flex-1 min-w-[200px] px-6 py-3 bg-gradient-to-r from-red-500 to-rose-600 text-white rounded-lg font-bold hover:scale-105 transition-transform shadow-lg flex items-center justify-center gap-2"
                >
                  🗑️ Excluir
                  <span className="text-xs">(Remove tudo)</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal de Confirmação de Exclusão */}
      {deletingGroupId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-md w-full p-6">
            <div className="text-center mb-6">
              <div className="text-6xl mb-4">⚠️</div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                ATENÇÃO
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Tem certeza que deseja <strong>EXCLUIR</strong> esta solicitação?
              </p>
              <p className="text-red-600 dark:text-red-400 font-bold mt-3">
                ⚠️ Esta ação NÃO pode ser desfeita!
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                A solicitação será removida permanentemente do sistema.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setDeletingGroupId(null)}
                className="flex-1 px-6 py-3 bg-gray-300 dark:bg-gray-600 text-gray-800 dark:text-white rounded-lg font-bold hover:bg-gray-400 dark:hover:bg-gray-500 transition-all"
              >
                ❌ Cancelar
              </button>
              <button
                onClick={confirmDelete}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-red-500 to-rose-600 text-white rounded-lg font-bold hover:scale-105 transition-all shadow-lg"
              >
                🗑️ Sim, Excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
