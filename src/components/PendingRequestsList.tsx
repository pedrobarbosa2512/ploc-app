import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";

interface PendingRequestsListProps {
  onSelectSeller: (sellerId: Id<"users">, sellerName: string) => void;
}

export function PendingRequestsList({ onSelectSeller }: PendingRequestsListProps) {
  const sellers = useQuery(api.inventory.getSellersWithPendingRequests);

  if (sellers === undefined) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin h-12 w-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Carregando solicitações...</p>
        </div>
      </div>
    );
  }

  if (sellers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <div className="text-6xl mb-4">✅</div>
        <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">
          Tudo Certo!
        </h3>
        <p className="text-gray-600 dark:text-gray-400 text-center max-w-md">
          Não há solicitações pendentes no momento.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-4 rounded-lg border-2 border-blue-200 dark:border-blue-800">
        <h2 className="text-xl font-bold text-blue-900 dark:text-blue-300 flex items-center gap-2">
          <span className="text-2xl">📦</span>
          Solicitações de Baixa no Estoque
        </h2>
        <p className="text-sm text-blue-700 dark:text-blue-400 mt-1">
          {sellers.length} vendedor{sellers.length !== 1 ? 'es' : ''} com solicitações pendentes
        </p>
      </div>

      <div className="grid gap-4">
        {sellers.map((seller) => (
          <div
            key={seller.sellerId}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border-2 border-gray-200 dark:border-gray-700 hover:border-blue-400 dark:hover:border-blue-600 transition-all duration-200 hover:shadow-xl cursor-pointer"
            onClick={() => onSelectSeller(seller.sellerId, seller.sellerName)}
          >
            <div className="p-6">
              <div className="flex items-center justify-between">
                {/* Informações do Vendedor */}
                <div className="flex items-center gap-4">
                  {/* Foto do Vendedor */}
                  <div className="relative">
                    {seller.sellerPhoto ? (
                      <img
                        src={seller.sellerPhoto}
                        alt={seller.sellerName}
                        className="w-16 h-16 rounded-full object-cover border-4 border-blue-200 dark:border-blue-800"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center border-4 border-blue-200 dark:border-blue-800">
                        <span className="text-2xl text-white font-bold">
                          {seller.sellerName.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    )}
                    {/* Badge de contador */}
                    <div className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold text-sm shadow-lg animate-pulse">
                      {seller.pendingCount}
                    </div>
                  </div>

                  {/* Nome e Info */}
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                      {seller.sellerName}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="inline-flex items-center gap-1 px-3 py-1 bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-300 rounded-full text-sm font-semibold">
                        🔔 {seller.pendingCount} solicitaç{seller.pendingCount !== 1 ? 'ões' : 'ão'} pendente{seller.pendingCount !== 1 ? 's' : ''}
                      </span>
                    </div>
                    {seller.lastRequestDate && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        📅 Última: {new Date(seller.lastRequestDate).toLocaleString('pt-BR')}
                      </p>
                    )}
                  </div>
                </div>

                {/* Botão Ver */}
                <div>
                  <button
                    className="px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-lg font-bold hover:scale-105 transition-transform shadow-lg flex items-center gap-2"
                  >
                    📋 Ver Solicitações
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
