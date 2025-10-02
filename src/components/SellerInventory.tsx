import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

export function SellerInventory() {
  const [date] = useState(() => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  });
  const inventory = useQuery(api.inventory.getInventory);
  const registerConsumption = useMutation(api.inventory.registerDailyConsumption);
  const initializeInventory = useMutation(api.inventory.initializeInventory);

  const [consumption, setConsumption] = useState<Record<string, number>>({});

  const handleInitialize = async () => {
    try {
      await initializeInventory();
      toast.success("✅ Estoque inicializado!");
    } catch (error) {
      toast.error("Erro ao inicializar estoque");
    }
  };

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
      // Compatibilidade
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const consumptionArray = Object.entries(consumption)
      .filter(([_, quantity]) => quantity > 0)
      .map(([item, quantity]) => ({
        item: item as any,
        quantityUsed: quantity,
      }));

    if (consumptionArray.length === 0) {
      toast.error("Registre pelo menos um item consumido");
      return;
    }

    try {
      await registerConsumption({
        date,
        consumption: consumptionArray,
      });
      
      toast.success("✅ Consumo registrado com sucesso!");
      setConsumption({});
    } catch (error) {
      toast.error("Erro ao registrar consumo");
      console.error(error);
    }
  };

  if (!inventory) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (inventory.length === 0) {
    return (
      <div className="text-center py-12 space-y-4">
        <div className="text-6xl mb-4">📦</div>
        <h3 className="text-2xl font-bold text-gray-800 dark:text-white">
          Estoque não inicializado
        </h3>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Clique no botão abaixo para inicializar o estoque com os itens padrão
        </p>
        <button
          onClick={handleInitialize}
          className="bg-gradient-to-r from-blue-500 to-purple-500 text-white py-3 px-8 rounded-xl hover:from-blue-600 hover:to-purple-600 transition-all duration-300 font-bold text-lg shadow-2xl button-pop shine"
        >
          🚀 Inicializar Estoque
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 animate-slide-up">
      <div className="card-hover bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border-2 border-blue-200 dark:border-blue-800 rounded-lg p-6">
        <h2 className="text-2xl font-bold text-blue-800 dark:text-blue-300 mb-2 flex items-center gap-2">
          <span className="text-3xl">📦</span> Registrar Consumo de Estoque
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mb-4">
          Registre o que você usou hoje. Data e hora serão salvos automaticamente.
        </p>
        <div className="bg-blue-100 dark:bg-blue-900/30 p-3 rounded-lg">
          <p className="text-sm text-blue-800 dark:text-blue-300 font-bold">
            📅 Data: {new Date(date + 'T00:00:00').toLocaleDateString('pt-BR')} | 
            🕐 Hora: {new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>
      </div>

      {/* Lista de Itens */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {inventory.map((item, index) => {
          const displayUnit = item.useCustomUnit && item.customUnitName 
            ? item.customUnitName 
            : item.unit;
          const totalInBaseUnit = item.useCustomUnit && item.quantityPerUnit
            ? item.currentQuantity * item.quantityPerUnit
            : item.currentQuantity;
          
          return (
            <div
              key={item._id}
              className={`card-hover bg-white dark:bg-gray-700 rounded-lg p-4 shadow-md animate-bounce-in ${
                item.currentQuantity <= item.minAlert
                  ? 'border-2 border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-900/20'
                  : 'border border-gray-200 dark:border-gray-600'
              }`}
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-3xl">{getItemIcon(item.item)}</span>
                  <div>
                    <h3 className="font-bold text-gray-800 dark:text-white">
                      {getItemName(item.item)}
                    </h3>
                    <p className={`text-sm ${
                      item.currentQuantity <= item.minAlert 
                        ? 'text-red-600 dark:text-red-400 font-semibold' 
                        : 'text-gray-600 dark:text-gray-400'
                    }`}>
                      Disponível: {item.currentQuantity} {displayUnit}
                    </p>
                    {item.useCustomUnit && item.customUnitName && (
                      <p className="text-xs text-blue-600 dark:text-blue-400">
                        ({item.quantityPerUnit} {item.unit} cada)
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {item.currentQuantity <= item.minAlert && (
                <div className="mb-2 p-2 bg-red-100 dark:bg-red-900/30 rounded text-xs text-red-700 dark:text-red-300 flex items-center gap-1">
                  <span>⚠️</span> Estoque baixo!
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                  Quanto usou hoje?
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="0"
                    max={item.currentQuantity}
                    step="0.1"
                    value={consumption[item.item] || ''}
                    onChange={(e) => setConsumption({
                      ...consumption,
                      [item.item]: parseFloat(e.target.value) || 0
                    })}
                    className="flex-1 border-2 border-gray-300 dark:border-gray-600 dark:bg-gray-600 dark:text-white rounded-lg px-3 py-2 text-center font-bold focus:ring-2 focus:ring-blue-500 transition-all"
                  placeholder="0"
                />
                  <span className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                    {displayUnit}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Resumo */}
      {Object.values(consumption).some(v => v > 0) && (
        <div className="card-hover bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-2 border-green-200 dark:border-green-800 rounded-lg p-6 animate-bounce-in">
          <h3 className="font-bold text-green-800 dark:text-green-300 mb-3 flex items-center gap-2">
            <span className="text-2xl">📋</span> Resumo do Consumo
          </h3>
          <div className="space-y-2">
            {Object.entries(consumption)
              .filter(([_, quantity]) => quantity > 0)
              .map(([item, quantity]) => {
                const inventoryItem = inventory.find(i => i.item === item);
                const displayUnit = inventoryItem?.useCustomUnit && inventoryItem?.customUnitName 
                  ? inventoryItem.customUnitName 
                  : inventoryItem?.unit;
                return (
                  <div key={item} className="flex justify-between items-center bg-white dark:bg-gray-700 p-3 rounded-lg">
                    <span className="flex items-center gap-2">
                      <span className="text-xl">{getItemIcon(item)}</span>
                      <span className="font-medium text-gray-800 dark:text-white">
                        {getItemName(item)}
                      </span>
                    </span>
                    <span className="font-bold text-green-600 dark:text-green-400">
                      {quantity} {displayUnit}
                    </span>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      <button
        type="submit"
        className="w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white py-4 px-6 rounded-xl hover:from-blue-600 hover:to-purple-600 transition-all duration-300 font-bold text-xl shadow-2xl button-pop shine flex items-center justify-center gap-2"
      >
        <span className="text-2xl">✅</span>
        Registrar Consumo
        <span className="text-2xl">📦</span>
      </button>
    </form>
  );
}
