import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

export function SellerHistory() {
  const dailySales = useQuery(api.sales.getMySales, {});
  const consumptions = useQuery(api.analytics.getConsumptionHistory, {});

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
    };
    return icons[item] || "📦";
  };

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Histórico de Vendas */}
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-2 border-green-200 dark:border-green-800 rounded-lg p-6 card-hover">
        <h2 className="text-2xl font-bold text-green-800 dark:text-green-300 mb-4 flex items-center gap-2">
          <span className="text-3xl">💰</span> Minhas Vendas Registradas
        </h2>
        
        {!dailySales || dailySales.length === 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <p className="text-4xl mb-2">📭</p>
            <p>Nenhuma venda registrada ainda</p>
          </div>
        ) : (
          <div className="space-y-3">
            {dailySales.map((sale, index) => (
              <div
                key={sale._id}
                className="bg-white dark:bg-gray-700 rounded-lg p-4 shadow-md hover:shadow-xl transition-all animate-slide-up"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">📅</span>
                    <span className="font-bold text-gray-800 dark:text-white">
                      {new Date(sale.date).toLocaleDateString('pt-BR')}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {sale.timestamp && new Date(sale.timestamp).toLocaleTimeString('pt-BR')}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="bg-blue-50 dark:bg-blue-900/30 p-3 rounded-lg">
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Caixa Inicial</p>
                    <p className="font-bold text-blue-600 dark:text-blue-400">
                      R$ {(sale.initialCash || 0).toFixed(2)}
                    </p>
                  </div>
                  <div className="bg-green-50 dark:bg-green-900/30 p-3 rounded-lg">
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Caixa Final</p>
                    <p className="font-bold text-green-600 dark:text-green-400">
                      R$ {(sale.finalCash || 0).toFixed(2)}
                    </p>
                  </div>
                </div>
                <div className="mt-3 p-3 bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/20 dark:to-emerald-900/20 rounded-lg">
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Vendeu em Dinheiro</p>
                  <p className="text-xl font-bold text-green-700 dark:text-green-300">
                    R$ {((sale.finalCash || 0) - (sale.initialCash || 0)).toFixed(2)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Histórico de Consumo */}
      <div className="bg-gradient-to-r from-orange-50 to-yellow-50 dark:from-orange-900/20 dark:to-yellow-900/20 border-2 border-orange-200 dark:border-orange-800 rounded-lg p-6 card-hover">
        <h2 className="text-2xl font-bold text-orange-800 dark:text-orange-300 mb-4 flex items-center gap-2">
          <span className="text-3xl">📦</span> Meu Consumo de Estoque
        </h2>
        
        {!consumptions || consumptions.length === 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <p className="text-4xl mb-2">📭</p>
            <p>Nenhum consumo registrado ainda</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-orange-500 to-yellow-500 text-white">
                <tr>
                  <th className="px-4 py-3 text-left rounded-tl-lg">Data/Hora</th>
                  <th className="px-4 py-3 text-left">Item</th>
                  <th className="px-4 py-3 text-left rounded-tr-lg">Quantidade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {consumptions.slice(0, 20).map((consumption, index) => (
                  <tr 
                    key={consumption._id}
                    className="bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors animate-slide-up"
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-200 dark:border-blue-800 rounded-lg p-4 text-center">
        <p className="text-sm text-blue-700 dark:text-blue-300">
          ℹ️ Este é seu histórico pessoal. O mestre pode ver todos os registros.
        </p>
      </div>
    </div>
  );
}
