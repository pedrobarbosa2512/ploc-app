import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

export function SellerPerformanceReport() {
  const [startDate, setStartDate] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() - 30);
    return date.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);

  const allSales = useQuery(api.masterViews.getAllSales, {
    startDate,
    endDate,
  });

  const allInventories = useQuery(api.masterViews.getAllInventories);

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Filtros de Data */}
      <div className="bg-gradient-to-r from-orange-50 to-yellow-50 dark:from-orange-900/20 dark:to-yellow-900/20 border-2 border-orange-200 dark:border-orange-800 rounded-lg p-6 card-hover">
        <h2 className="text-2xl font-bold text-orange-800 dark:text-orange-300 mb-4 flex items-center gap-2">
          <span className="text-3xl">📊</span> Desempenho de Todos os Usuários
        </h2>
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
      {!allSales ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
        </div>
      ) : allSales.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-lg p-12 text-center">
          <div className="text-6xl mb-4">👥</div>
          <h3 className="text-xl font-bold text-gray-700 dark:text-gray-300 mb-2">
            Nenhuma venda encontrada
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Aguardando vendas dos usuários
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {allSales.map((seller: any, index: number) => {
            const sellerInventory = allInventories?.find((inv: any) => inv.userId === seller.userId);
            
            return (
              <div
                key={seller.userId}
                className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 card-hover animate-slide-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                {/* Header do Usuário */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                      {seller.userName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-gray-800 dark:text-white">
                        {seller.userName}
                      </h3>
                      <span className="inline-block px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                        {seller.userRole === "MASTER" ? "👑 Mestre" : "👤 Vendedor"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Estatísticas Principais */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 p-4 rounded-lg border-2 border-green-200 dark:border-green-800">
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">💰 Total Vendido</p>
                    <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                      R$ {seller.totalCashSales.toFixed(2)}
                    </p>
                  </div>
                  <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 p-4 rounded-lg border-2 border-blue-200 dark:border-blue-800">
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">📦 Itens Vendidos</p>
                    <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                      {seller.totalItems}
                    </p>
                  </div>
                  <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 p-4 rounded-lg border-2 border-purple-200 dark:border-purple-800">
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">📅 Vendas</p>
                    <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                      {seller.sales.length}
                    </p>
                  </div>
                  <div className="bg-gradient-to-br from-orange-50 to-yellow-50 dark:from-orange-900/20 dark:to-yellow-900/20 p-4 rounded-lg border-2 border-orange-200 dark:border-orange-800">
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">📦 Estoque</p>
                    <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                      {sellerInventory?.inventory.length || 0} itens
                    </p>
                  </div>
                </div>

                {/* Estoque do Usuário */}
                {sellerInventory && sellerInventory.inventory.length > 0 && (
                  <div className="bg-orange-50 dark:bg-orange-900/20 rounded-lg p-4 mb-4">
                    <h4 className="font-bold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
                      <span className="text-xl">📦</span> Estoque Atual
                    </h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      {sellerInventory.inventory.slice(0, 8).map((item: any, i: number) => (
                        <div key={i} className="bg-white dark:bg-gray-700 p-2 rounded text-sm">
                          <p className="font-medium text-gray-900 dark:text-white truncate">
                            {item.item}
                          </p>
                          <p className="text-xs text-gray-600 dark:text-gray-400">
                            {item.currentQuantity} {item.unit}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Últimas Vendas */}
                {seller.sales.length > 0 && (
                  <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                    <h4 className="font-bold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
                      <span className="text-xl">📋</span> Últimas Vendas
                    </h4>
                    <div className="space-y-2">
                      {seller.sales.slice(0, 3).map((sale: any, i: number) => (
                        <div
                          key={i}
                          className="flex justify-between items-center bg-white dark:bg-gray-700 p-3 rounded-lg"
                        >
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">
                              {new Date(sale.date).toLocaleDateString('pt-BR')}
                            </p>
                            <p className="text-xs text-gray-600 dark:text-gray-400">
                              {sale.timestamp && new Date(sale.timestamp).toLocaleTimeString('pt-BR')}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-green-600 dark:text-green-400">
                              R$ {(sale.cashSales || 0).toFixed(2)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
