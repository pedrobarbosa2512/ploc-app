import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { InventoryManager } from "./InventoryManager";

export function MasterInventoryAnalytics() {
  const [activeView, setActiveView] = useState<'stock' | 'duration' | 'history' | 'shopping' | 'purchases'>('stock');
  const inventory = useQuery(api.inventory.getInventory);
  const shoppingList = useQuery(api.analytics.getShoppingList);
  const consumptionHistory = useQuery(api.analytics.getConsumptionHistory, {});
  const purchaseHistory = useQuery(api.inventory.getPurchaseHistory, {});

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
      pegadores: "Pegadores",
      batata: "Batata",
      sal: "Sal",
      gas: "Gás",
      embalagem_p: "Caixinha P",
      embalagem_m: "Caixinha M",
      embalagem_g: "Caixinha G",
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
      pegadores: "🥄",
      batata: "🥔",
      sal: "🧂",
      gas: "🔥",
      embalagem_p: "📦",
      embalagem_m: "📦",
      embalagem_g: "📦",
    };
    return icons[item] || "📦";
  };

  const views = [
    { id: 'stock', label: 'Estoque', icon: '📦' },
    { id: 'duration', label: 'Duração', icon: '⏱️' },
    { id: 'purchases', label: 'Histórico Compras', icon: '💰' },
    { id: 'history', label: 'Consumo', icon: '📋' },
    { id: 'shopping', label: 'Lista Compras', icon: '🛒' },
  ];

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Navegação */}
      <div className="flex flex-wrap gap-2 bg-white dark:bg-gray-800 p-2 rounded-lg shadow-sm">
        {views.map((view, index) => (
          <button
            key={view.id}
            onClick={() => setActiveView(view.id as any)}
            style={{ animationDelay: `${index * 0.1}s` }}
            className={`flex items-center gap-2 px-4 py-2 rounded-md font-medium transition-all duration-300 button-pop shine animate-bounce-in ${
              activeView === view.id
                ? 'bg-gradient-to-r from-orange-500 to-yellow-500 text-white shadow-lg scale-105'
                : 'text-gray-600 dark:text-gray-300 hover:bg-orange-50 dark:hover:bg-gray-700'
            }`}
          >
            <span className="text-lg">{view.icon}</span>
            <span className="hidden sm:inline">{view.label}</span>
          </button>
        ))}
      </div>

      {/* Estoque Normal */}
      {activeView === 'stock' && <InventoryManager />}

      {/* Análise de Duração */}
      {activeView === 'duration' && inventory && (
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
            <span className="text-3xl">⏱️</span> Duração dos Itens
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {inventory.map((item, index) => (
              <ItemDurationCard key={item._id} item={item.item} index={index} />
            ))}
          </div>
        </div>
      )}

      {/* Histórico de Compras */}
      {activeView === 'purchases' && purchaseHistory && (
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
            <span className="text-3xl">💰</span> Histórico de Compras de Estoque
          </h2>
          {purchaseHistory.length === 0 ? (
            <div className="bg-white dark:bg-gray-800 rounded-lg p-12 text-center">
              <div className="text-6xl mb-4">📦</div>
              <h3 className="text-xl font-bold text-gray-700 dark:text-gray-300 mb-2">
                Nenhuma compra registrada
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Registre compras de estoque para ver o histórico aqui
              </p>
            </div>
          ) : (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gradient-to-r from-green-500 to-emerald-500 text-white">
                    <tr>
                      <th className="px-4 py-3 text-left">Data</th>
                      <th className="px-4 py-3 text-left">Item</th>
                      <th className="px-4 py-3 text-left">Quantidade</th>
                      <th className="px-4 py-3 text-left">Custo/Un.</th>
                      <th className="px-4 py-3 text-left">Total</th>
                      <th className="px-4 py-3 text-left">Fornecedor</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {purchaseHistory.map((purchase: any, index: number) => (
                      <tr 
                        key={purchase._id} 
                        className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors animate-slide-up"
                        style={{ animationDelay: `${index * 0.02}s` }}
                      >
                        <td className="px-4 py-3 text-sm">
                          <div className="font-medium text-gray-900 dark:text-white">
                            {new Date(purchase.purchaseDate).toLocaleDateString('pt-BR')}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {new Date(purchase.purchaseDate).toLocaleTimeString('pt-BR')}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="flex items-center gap-2">
                            <span className="text-xl">{getItemIcon(purchase.item)}</span>
                            <span className="font-medium text-gray-900 dark:text-white">
                              {getItemName(purchase.item)}
                            </span>
                          </span>
                        </td>
                        <td className="px-4 py-3 font-semibold text-blue-600 dark:text-blue-400">
                          {purchase.quantity}
                        </td>
                        <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                          R$ {purchase.costPerUnit.toFixed(2)}
                        </td>
                        <td className="px-4 py-3 font-bold text-green-600 dark:text-green-400">
                          R$ {purchase.totalCost.toFixed(2)}
                        </td>
                        <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                          {purchase.supplier || "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {/* Total Gasto */}
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 p-4 border-t-2 border-green-200 dark:border-green-800">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold text-gray-800 dark:text-white">
                    💰 Total Investido:
                  </span>
                  <span className="text-2xl font-bold text-green-600 dark:text-green-400">
                    R$ {purchaseHistory.reduce((sum: number, p: any) => sum + p.totalCost, 0).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Histórico de Consumo */}
      {activeView === 'history' && consumptionHistory && (
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
            <span className="text-3xl">📋</span> Histórico de Consumo
          </h2>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-orange-500 to-yellow-500 text-white">
                  <tr>
                    <th className="px-4 py-3 text-left">Data/Hora</th>
                    <th className="px-4 py-3 text-left">Item</th>
                    <th className="px-4 py-3 text-left">Quantidade</th>
                    <th className="px-4 py-3 text-left">Vendedor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {consumptionHistory.map((consumption, index) => (
                    <tr 
                      key={consumption._id} 
                      className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors animate-slide-up"
                      style={{ animationDelay: `${index * 0.02}s` }}
                    >
                      <td className="px-4 py-3 text-sm">
                        <div className="font-medium text-gray-900 dark:text-white">
                          {new Date(consumption.date + 'T00:00:00').toLocaleDateString('pt-BR')}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          {new Date(consumption.timestamp).toLocaleTimeString('pt-BR')}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="flex items-center gap-2">
                          <span className="text-xl">{getItemIcon(consumption.item)}</span>
                          <span className="font-medium text-gray-900 dark:text-white">
                            {getItemName(consumption.item)}
                          </span>
                        </span>
                      </td>
                      <td className="px-4 py-3 font-semibold text-orange-600 dark:text-orange-400">
                        {consumption.quantityUsed}
                      </td>
                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                        {consumption.sellerName}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Lista de Compras */}
      {activeView === 'shopping' && shoppingList && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
              <span className="text-3xl">🛒</span> Lista de Compras Automática
            </h2>
            {shoppingList.length > 0 && (
              <div className="bg-orange-100 dark:bg-orange-900/30 px-4 py-2 rounded-lg">
                <span className="font-bold text-orange-700 dark:text-orange-300">
                  Total estimado: R$ {shoppingList.reduce((sum, item) => sum + item.estimatedCost, 0).toFixed(2)}
                </span>
              </div>
            )}
          </div>

          {shoppingList.length === 0 ? (
            <div className="bg-green-50 dark:bg-green-900/20 border-2 border-green-200 dark:border-green-800 rounded-lg p-8 text-center">
              <div className="text-6xl mb-4">✅</div>
              <h3 className="text-xl font-bold text-green-700 dark:text-green-300 mb-2">
                Estoque OK!
              </h3>
              <p className="text-green-600 dark:text-green-400">
                Nenhum item precisa ser comprado no momento
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {shoppingList.map((item, index) => (
                <div
                  key={item.item}
                  className={`card-hover rounded-lg p-6 shadow-lg animate-bounce-in ${
                    item.priority === 'high'
                      ? 'bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-900/20 dark:to-orange-900/20 border-2 border-red-300 dark:border-red-800'
                      : 'bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border-2 border-yellow-300 dark:border-yellow-800'
                  }`}
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <span className="text-4xl">{getItemIcon(item.item)}</span>
                      <div>
                        <h3 className="font-bold text-lg text-gray-800 dark:text-white">
                          {getItemName(item.item)}
                        </h3>
                        {item.priority === 'high' && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 dark:text-red-400">
                            <span className="animate-pulse">⚠️</span> URGENTE
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Estoque atual:</span>
                      <span className="font-semibold text-gray-800 dark:text-white">
                        {item.currentQuantity} {item.unit}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Comprar:</span>
                      <span className="font-bold text-orange-600 dark:text-orange-400">
                        {item.quantityNeeded} {item.unit}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Acaba em:</span>
                      <span className={`font-semibold ${
                        item.daysRemaining < 3 
                          ? 'text-red-600 dark:text-red-400' 
                          : 'text-yellow-600 dark:text-yellow-400'
                      }`}>
                        {item.daysRemaining} dias
                      </span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-gray-300 dark:border-gray-600">
                      <span className="text-gray-600 dark:text-gray-400">Custo estimado:</span>
                      <span className="font-bold text-green-600 dark:text-green-400">
                        R$ {item.estimatedCost.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Componente para mostrar duração de cada item
function ItemDurationCard({ item, index }: { item: string; index: number }) {
  const duration = useQuery(api.analytics.getItemDuration, { item });

  const getItemName = (item: string) => {
    const names: Record<string, string> = {
      milho: "Milho", acucar: "Açúcar", oleo: "Óleo", leite_condensado: "Leite Condensado",
      corante: "Corante", essencia_coco: "Essência de Coco", caixinha_p: "Caixinha P",
      caixinha_m: "Caixinha M", caixinha_g: "Caixinha G", pegadores: "Pegadores",
      batata: "Batata", sal: "Sal", gas: "Gás",
    };
    return names[item] || item;
  };

  const getItemIcon = (item: string) => {
    const icons: Record<string, string> = {
      milho: "🌽", acucar: "🍯", oleo: "🫒", leite_condensado: "🥛",
      corante: "🎨", essencia_coco: "🥥", caixinha_p: "📦", caixinha_m: "📦",
      caixinha_g: "📦", pegadores: "🥄", batata: "🥔", sal: "🧂", gas: "🔥",
    };
    return icons[item] || "📦";
  };

  if (!duration) {
    return (
      <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-6 animate-pulse">
        <div className="h-20"></div>
      </div>
    );
  }

  return (
    <div
      className="card-hover bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border-2 border-blue-200 dark:border-blue-800 rounded-lg p-6 shadow-lg animate-bounce-in"
      style={{ animationDelay: `${index * 0.05}s` }}
    >
      <div className="flex items-center gap-3 mb-4">
        <span className="text-4xl">{getItemIcon(item)}</span>
        <h3 className="font-bold text-lg text-gray-800 dark:text-white">
          {getItemName(item)}
        </h3>
      </div>

      <div className="space-y-3">
        <div className="bg-white dark:bg-gray-700 rounded-lg p-3">
          <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Estoque Atual</p>
          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {duration.currentQuantity} {duration.unit}
          </p>
        </div>

        <div className="bg-white dark:bg-gray-700 rounded-lg p-3">
          <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Consumo Médio/Dia</p>
          <p className="text-lg font-semibold text-orange-600 dark:text-orange-400">
            {duration.avgDailyConsumption.toFixed(2)} {duration.unit}
          </p>
        </div>

        <div className={`rounded-lg p-3 ${
          duration.daysRemaining < 5
            ? 'bg-red-100 dark:bg-red-900/30'
            : duration.daysRemaining < 10
            ? 'bg-yellow-100 dark:bg-yellow-900/30'
            : 'bg-green-100 dark:bg-green-900/30'
        }`}>
          <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Duração Estimada</p>
          <p className={`text-2xl font-bold ${
            duration.daysRemaining < 5
              ? 'text-red-600 dark:text-red-400'
              : duration.daysRemaining < 10
              ? 'text-yellow-600 dark:text-yellow-400'
              : 'text-green-600 dark:text-green-400'
          }`}>
            {duration.daysRemaining > 100 ? '100+' : duration.daysRemaining} dias
          </p>
        </div>

        {duration.daysSinceStart > 0 && (
          <div className="text-xs text-gray-600 dark:text-gray-400 text-center pt-2 border-t border-gray-300 dark:border-gray-600">
            Em uso há {duration.daysSinceStart} dias
          </div>
        )}
      </div>
    </div>
  );
}
