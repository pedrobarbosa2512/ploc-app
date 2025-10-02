import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { EditInventoryItemModal } from "./EditInventoryItemModal";

export function InventoryManager() {
  const [activeTab, setActiveTab] = useState<'current' | 'consumption'>('current');
  const [consumptionDate, setConsumptionDate] = useState(new Date().toISOString().split('T')[0]);
  const [editingItem, setEditingItem] = useState<any>(null);
  
  const inventory = useQuery(api.inventory.getInventory);
  const updateQuantity = useMutation(api.inventory.updateInventoryQuantity);
  const registerConsumption = useMutation(api.inventory.registerDailyConsumption);

  const getItemName = (item: string) => {
    const names: Record<string, string> = {
      milho: "Milho",
      acucar: "Açúcar",
      oleo: "Óleo",
      leite_condensado: "Leite Condensado",
      corante: "Corante",
      essencia_coco: "Essência de Coco",
      embalagem_p: "Embalagem P",
      embalagem_m: "Embalagem M",
      embalagem_g: "Embalagem G",
      batata: "Batata",
      gas: "Gás"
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
      embalagem_p: "📦",
      embalagem_m: "📦",
      embalagem_g: "📦",
      batata: "🥔",
      gas: "🔥"
    };
    return icons[item] || "📦";
  };

  const handleUpdateQuantity = async (item: any, newQuantity: number) => {
    try {
      await updateQuantity({ item: item.item, newQuantity });
      toast.success(`${getItemName(item.item)} atualizado!`);
    } catch (error) {
      toast.error("Erro ao atualizar estoque");
    }
  };

  const handleRegisterConsumption = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const formData = new FormData(e.target as HTMLFormElement);
    const consumption = [];
    
    if (!inventory) return;
    
    for (const item of inventory) {
      const quantityUsed = parseFloat(formData.get(`consumption_${item.item}`) as string) || 0;
      if (quantityUsed > 0) {
        consumption.push({
          item: item.item,
          quantityUsed
        });
      }
    }
    
    if (consumption.length === 0) {
      toast.error("Registre pelo menos um consumo");
      return;
    }
    
    try {
      await registerConsumption({
        date: consumptionDate,
        consumption: consumption as any
      });
      toast.success("Consumo registrado com sucesso!");
      (e.target as HTMLFormElement).reset();
    } catch (error) {
      toast.error("Erro ao registrar consumo");
    }
  };

  if (!inventory) {
    return <div className="text-center py-8">Carregando estoque...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Controle de Estoque</h2>
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('current')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'current'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Estoque Atual
          </button>
          <button
            onClick={() => setActiveTab('consumption')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'consumption'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Registrar Consumo
          </button>
        </div>
      </div>

      {activeTab === 'current' && (
        <div className="grid gap-4">
          {inventory.map((item) => {
            const displayUnit = item.useCustomUnit && item.customUnitName 
              ? item.customUnitName 
              : item.unit;
            const totalInBaseUnit = item.useCustomUnit && item.quantityPerUnit
              ? item.currentQuantity * item.quantityPerUnit
              : item.currentQuantity;
            
            return (
              <div
                key={item._id}
                className={`bg-white dark:bg-gray-800 border-2 rounded-lg p-4 ${
                  item.currentQuantity <= item.minAlert
                    ? 'border-red-300 bg-red-50 dark:border-red-800 dark:bg-red-900/20'
                    : 'border-gray-200 dark:border-gray-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{getItemIcon(item.item)}</span>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">
                        {getItemName(item.item)}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Mínimo: {item.minAlert} {displayUnit}
                      </p>
                      {item.useCustomUnit && item.customUnitName && (
                        <p className="text-xs text-blue-600 dark:text-blue-400">
                          📦 {item.customUnitName} ({item.quantityPerUnit} {item.unit} cada)
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className={`text-lg font-bold ${
                        item.currentQuantity <= item.minAlert 
                          ? 'text-red-600 dark:text-red-400' 
                          : 'text-green-600 dark:text-green-400'
                      }`}>
                        {item.currentQuantity} {displayUnit}
                      </p>
                      {item.useCustomUnit && item.quantityPerUnit && (
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          = {totalInBaseUnit.toFixed(2)} {item.unit}
                        </p>
                      )}
                      {item.currentQuantity <= item.minAlert && (
                        <p className="text-xs text-red-600 dark:text-red-400">⚠️ Estoque baixo</p>
                      )}
                    </div>
                    <button
                      onClick={() => setEditingItem(item)}
                      className="px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-semibold text-sm"
                    >
                      ✏️ Editar
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
      
      {/* Modal de Edição */}
      {editingItem && (
        <EditInventoryItemModal
          item={editingItem}
          onClose={() => setEditingItem(null)}
        />
      )}

      {activeTab === 'consumption' && (
        <form onSubmit={handleRegisterConsumption} className="space-y-6">
          <div className="flex items-center gap-4">
            <label className="font-medium">Data do consumo:</label>
            <input
              type="date"
              value={consumptionDate}
              onChange={(e) => setConsumptionDate(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2"
            />
          </div>

          <div className="grid gap-4">
            {inventory.map((item) => (
              <div key={item._id} className="bg-gray-50 border rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{getItemIcon(item.item)}</span>
                    <div>
                      <h3 className="font-semibold">{getItemName(item.item)}</h3>
                      <p className="text-sm text-gray-600">
                        Disponível: {item.currentQuantity} {item.unit}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      max={item.currentQuantity}
                      step="0.1"
                      name={`consumption_${item.item}`}
                      className="w-24 border border-gray-300 rounded px-2 py-1 text-center"
                      placeholder="0"
                    />
                    <span className="text-sm text-gray-500">{item.unit}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button
            type="submit"
            className="w-full bg-blue-500 text-white py-3 px-4 rounded-lg hover:bg-blue-600 transition-colors font-semibold"
          >
            Registrar Consumo do Dia
          </button>
        </form>
      )}
    </div>
  );
}
