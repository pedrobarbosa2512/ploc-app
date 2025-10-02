import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";

export function DailyReportsNew() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedSellerId, setSelectedSellerId] = useState<Id<"users"> | null>(null);

  const dailyReport = useQuery(api.masterViews.getDailySalesReport, {
    date: selectedDate,
  });

  if (!dailyReport) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  const selectedSeller = dailyReport.sellers.find(s => s.userId === selectedSellerId);

  const getItemName = (item: string) => {
    const names: Record<string, string> = {
      milho: "Milho", acucar: "Açúcar", oleo: "Óleo",
      leite_condensado: "Leite Condensado", corante: "Corante",
      essencia_coco: "Essência de Coco", caixinha_p: "Caixinha P",
      caixinha_m: "Caixinha M", caixinha_g: "Caixinha G",
      pegadores: "Pegadores", batata: "Batata", sal: "Sal", gas: "Gás",
    };
    return names[item] || item;
  };

  const getProductName = (product: string) => {
    return product === "pipoca" ? "Pipoca" : "Batata";
  };

  // Calcular total de vendas (quantidade de produtos vendidos)
  const getTotalSales = (products: any[]) => {
    return products.reduce((sum, p) => sum + p.quantity, 0);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#E31E24] via-[#FF6B35] to-[#FFC107] rounded-3xl p-6 text-white shadow-2xl">
        <h2 className="text-3xl font-bold mb-2 flex items-center gap-3" style={{ textShadow: '3px 3px 0px rgba(0,0,0,0.3)' }}>
          <span>📊</span> Relatórios de Vendas
        </h2>
        <p className="text-yellow-100 font-semibold">Faturamento diário por vendedor</p>
      </div>

      {/* Seletor de Data */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl p-6">
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="flex-1 w-full">
            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
              📅 Selecionar Data:
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => {
                setSelectedDate(e.target.value);
                setSelectedSellerId(null);
              }}
              className="w-full px-4 py-3 border-2 border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-[#E31E24] focus:border-transparent text-lg font-medium"
            />
          </div>
          <div className="text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Data selecionada:</p>
            <p className="text-xl font-bold text-gray-900 dark:text-white">
              {new Date(selectedDate + 'T00:00:00').toLocaleDateString('pt-BR', { 
                day: '2-digit', 
                month: 'long', 
                year: 'numeric' 
              })}
            </p>
          </div>
        </div>
      </div>

      {/* Faturamento Total */}
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-6 border-4 border-green-200 dark:border-green-800 shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-lg font-bold text-gray-700 dark:text-gray-300 mb-1">
              💰 FATURAMENTO TOTAL DO DIA
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {dailyReport.sellers.length} vendedor(es) trabalhando
            </p>
          </div>
          <div className="text-right">
            <p className="text-5xl font-black text-green-600 dark:text-green-400">
              R$ {dailyReport.totalRevenue.toFixed(2)}
            </p>
          </div>
        </div>
      </div>

      {/* Lista de Vendedores */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl p-6">
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <span>👥</span> Vendedores do Dia
        </h3>

        {dailyReport.sellers.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📭</div>
            <p className="text-xl font-bold text-gray-600 dark:text-gray-400">
              Nenhuma venda registrada neste dia
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {dailyReport.sellers.map((seller, index) => (
              <div
                key={seller.userId}
                className={`p-4 rounded-xl transition-all ${
                  selectedSellerId === seller.userId
                    ? "bg-gradient-to-r from-[#E31E24] to-[#FFC107] shadow-2xl"
                    : "bg-gray-50 dark:bg-gray-700"
                }`}
              >
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <div className="flex items-center gap-4 flex-1">
                    {/* Posição */}
                    <div className={`text-3xl font-black ${selectedSellerId === seller.userId ? "text-white" : "text-gray-400"}`}>
                      #{index + 1}
                    </div>

                    {/* Foto */}
                    {seller.profilePhoto ? (
                      <img
                        src={seller.profilePhoto}
                        alt={seller.name}
                        className="w-16 h-16 rounded-full object-cover border-4 border-white shadow-lg"
                      />
                    ) : (
                      <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-2xl font-bold border-4 border-white shadow-lg">
                        {seller.name.charAt(0).toUpperCase()}
                      </div>
                    )}

                    {/* Info */}
                    <div className="text-left">
                      <p className={`text-xl font-bold ${selectedSellerId === seller.userId ? "text-white" : "text-gray-900 dark:text-white"}`}>
                        {seller.name}
                      </p>
                      <p className={`text-sm ${selectedSellerId === seller.userId ? "text-yellow-100" : "text-gray-600 dark:text-gray-400"}`}>
                        📍 {seller.workLocation || "Local não informado"}
                      </p>
                      <p className={`text-sm font-medium ${selectedSellerId === seller.userId ? "text-yellow-100" : "text-gray-600 dark:text-gray-400"}`}>
                        📊 {getTotalSales(seller.products)} vendas
                      </p>
                    </div>
                  </div>

                  {/* Faturamento e Botão */}
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className={`text-3xl font-black ${selectedSellerId === seller.userId ? "text-white" : "text-green-600 dark:text-green-400"}`}>
                        R$ {seller.revenue.toFixed(2)}
                      </p>
                    </div>
                    <button
                      onClick={() => setSelectedSellerId(selectedSellerId === seller.userId ? null : seller.userId)}
                      className={`px-4 py-2 rounded-lg font-bold transition-all ${
                        selectedSellerId === seller.userId
                          ? "bg-white text-[#E31E24] hover:bg-yellow-100"
                          : "bg-[#E31E24] text-white hover:bg-[#FF6B35]"
                      }`}
                    >
                      {selectedSellerId === seller.userId ? "✕ Fechar" : "📋 Ver Detalhes"}
                    </button>
                  </div>
                </div>

                {/* Detalhes Expandidos */}
                {selectedSellerId === seller.userId && (
                  <div className="mt-6 pt-6 border-t-2 border-white/30 animate-slide-up">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Resumo Financeiro */}
                      <div className="bg-white/90 dark:bg-gray-900/90 p-6 rounded-lg">
                        <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2 text-lg">
                          <span className="text-2xl">💰</span> Financeiro
                        </h4>
                        <div className="space-y-3">
                          <div className="flex justify-between">
                            <span className="text-gray-700 dark:text-gray-300">Dinheiro Inicial:</span>
                            <span className="font-bold text-gray-900 dark:text-white">
                              R$ {seller.sales?.initialCash?.toFixed(2) || "0.00"}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-700 dark:text-gray-300">Dinheiro Final:</span>
                            <span className="font-bold text-gray-900 dark:text-white">
                              R$ {seller.sales?.finalCash?.toFixed(2) || "0.00"}
                            </span>
                          </div>
                          <div className="flex justify-between pt-3 border-t-2 border-gray-300 dark:border-gray-700">
                            <span className="text-lg font-bold text-gray-900 dark:text-white">Faturamento:</span>
                            <span className="text-2xl font-bold text-green-600 dark:text-green-400">
                              R$ {seller.revenue.toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Produtos Vendidos */}
                      <div className="bg-white/90 dark:bg-gray-900/90 p-6 rounded-lg">
                        <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2 text-lg">
                          <span className="text-2xl">📦</span> Vendas por Produto
                        </h4>
                        {seller.products.length === 0 ? (
                          <p className="text-gray-500 dark:text-gray-400">Nenhum produto vendido</p>
                        ) : (
                          <div className="space-y-2">
                            {seller.products.map((p: any, i: number) => (
                              <div key={i} className="flex justify-between items-center bg-gray-100 dark:bg-gray-800 p-3 rounded-lg">
                                <span className="font-medium text-gray-900 dark:text-white">
                                  {getProductName(p.product)} {p.size}
                                </span>
                                <div className="text-right">
                                  <div className="font-bold text-blue-600 dark:text-blue-400">{p.quantity}x vendas</div>
                                  <div className="text-xs text-gray-600 dark:text-gray-400">R$ {p.totalValue.toFixed(2)}</div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Insumos Usados */}
                      <div className="bg-white/90 dark:bg-gray-900/90 p-6 rounded-lg md:col-span-2">
                        <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2 text-lg">
                          <span className="text-2xl">🧂</span> Insumos Utilizados
                        </h4>
                        {seller.consumption.length === 0 ? (
                          <p className="text-gray-500 dark:text-gray-400">Nenhum insumo registrado</p>
                        ) : (
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {seller.consumption.map((c: any, i: number) => (
                              <div key={i} className="bg-gray-100 dark:bg-gray-800 p-3 rounded-lg">
                                <div className="font-medium text-gray-900 dark:text-white">{getItemName(c.item)}</div>
                                <div className="text-lg font-bold text-orange-600 dark:text-orange-400">{c.quantityUsed}</div>
                                <div className="text-xs text-gray-600 dark:text-gray-400">
                                  {new Date(c.timestamp).toLocaleTimeString('pt-BR')}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

