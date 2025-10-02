import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import type { Id } from "../../convex/_generated/dataModel";

interface EditInventoryItemModalProps {
  item: any;
  onClose: () => void;
}

export function EditInventoryItemModal({ item, onClose }: EditInventoryItemModalProps) {
  const [useCustomUnit, setUseCustomUnit] = useState(item.useCustomUnit || false);
  const [customUnitName, setCustomUnitName] = useState(item.customUnitName || "");
  const [quantityPerUnit, setQuantityPerUnit] = useState(item.quantityPerUnit || 1);
  const [currentQuantity, setCurrentQuantity] = useState(item.currentQuantity);
  const [minAlert, setMinAlert] = useState(item.minAlert);
  const [costPerUnit, setCostPerUnit] = useState(item.costPerUnit || 0);

  const updateItem = useMutation(api.inventory.updateInventoryItem);

  const handleSave = async () => {
    // Validações
    if (useCustomUnit && !customUnitName) {
      toast.error("Digite o nome da unidade personalizada");
      return;
    }
    if (useCustomUnit && quantityPerUnit <= 0) {
      toast.error("Quantidade por unidade deve ser maior que zero");
      return;
    }
    if (currentQuantity < 0) {
      toast.error("Quantidade não pode ser negativa");
      return;
    }
    if (minAlert < 0) {
      toast.error("Alerta mínimo não pode ser negativo");
      return;
    }

    try {
      await updateItem({
        itemId: item._id as Id<"inventory">,
        useCustomUnit,
        customUnitName: useCustomUnit ? customUnitName : undefined,
        quantityPerUnit: useCustomUnit ? quantityPerUnit : undefined,
        currentQuantity,
        minAlert,
        costPerUnit,
      });
      toast.success("Item atualizado com sucesso!");
      onClose();
    } catch (error: any) {
      const errorMessage = error?.message || "Erro ao atualizar item";
      toast.error(errorMessage);
      console.error("Erro completo:", error);
    }
  };

  const getItemName = (itemKey: string) => {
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
      gas: "Gás"
    };
    return names[itemKey] || itemKey;
  };

  // Calcular quantidades para exibição
  const totalInBaseUnit = useCustomUnit 
    ? currentQuantity * quantityPerUnit 
    : currentQuantity;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              ✏️ Editar {getItemName(item.item)}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 text-2xl"
            >
              ×
            </button>
          </div>

          <div className="space-y-6">
            {/* Tipo de Unidade */}
            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border-2 border-blue-200 dark:border-blue-800">
              <h3 className="font-bold text-lg mb-4 text-blue-800 dark:text-blue-300">
                📊 Tipo de Unidade
              </h3>
              
              <div className="space-y-3">
                <label className="flex items-center gap-3 p-3 border-2 border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                  <input
                    type="radio"
                    checked={!useCustomUnit}
                    onChange={() => setUseCustomUnit(false)}
                    className="w-4 h-4"
                  />
                  <div>
                    <div className="font-semibold text-gray-900 dark:text-white">
                      Unidade Simples
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Trabalhar direto com {item.unit} (ex: 5 kg, 3 L)
                    </div>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-3 border-2 border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                  <input
                    type="radio"
                    checked={useCustomUnit}
                    onChange={() => setUseCustomUnit(true)}
                    className="w-4 h-4"
                  />
                  <div>
                    <div className="font-semibold text-gray-900 dark:text-white">
                      Unidade Personalizada
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Trabalhar com embalagens (ex: Garrafas, Sacos, Pacotes)
                    </div>
                  </div>
                </label>
              </div>
            </div>

            {/* Configuração de Unidade Personalizada */}
            {useCustomUnit && (
              <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border-2 border-green-200 dark:border-green-800 animate-slide-up">
                <h3 className="font-bold text-lg mb-4 text-green-800 dark:text-green-300">
                  🎯 Configurar Unidade Personalizada
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Nome da Unidade (ex: Garrafa, Saco, Pacote)
                    </label>
                    <input
                      type="text"
                      value={customUnitName}
                      onChange={(e) => setCustomUnitName(e.target.value)}
                      placeholder="Digite o nome..."
                      className="w-full border-2 border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-4 py-2 font-semibold focus:ring-2 focus:ring-green-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Cada {customUnitName || "unidade"} tem quantos {item.unit}?
                    </label>
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={quantityPerUnit}
                      onChange={(e) => setQuantityPerUnit(Number(e.target.value))}
                      className="w-full border-2 border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-4 py-2 font-semibold focus:ring-2 focus:ring-green-500"
                    />
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      Ex: 1 Garrafa = 960 ml
                    </p>
                  </div>

                  <div className="p-3 bg-white dark:bg-gray-700 rounded-lg">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      💡 <strong>Exemplo:</strong>
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      Se você tem 5 {customUnitName || "unidades"}, isso representa <strong>{(currentQuantity * quantityPerUnit).toFixed(2)} {item.unit}</strong> no total.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Quantidade Atual */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Quantidade Atual em Estoque
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  value={currentQuantity}
                  onChange={(e) => setCurrentQuantity(Number(e.target.value))}
                  className="flex-1 border-2 border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-4 py-2 text-lg font-bold focus:ring-2 focus:ring-blue-500"
                />
                <span className="font-bold text-gray-700 dark:text-gray-300">
                  {useCustomUnit ? customUnitName || "unidades" : item.unit}
                </span>
              </div>
              {useCustomUnit && (
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  = {totalInBaseUnit.toFixed(2)} {item.unit} no total
                </p>
              )}
            </div>

            {/* Alerta Mínimo */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                ⚠️ Alerta de Estoque Baixo
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  value={minAlert}
                  onChange={(e) => setMinAlert(Number(e.target.value))}
                  className="flex-1 border-2 border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-4 py-2 font-semibold focus:ring-2 focus:ring-orange-500"
                />
                <span className="font-bold text-gray-700 dark:text-gray-300">
                  {useCustomUnit ? customUnitName || "unidades" : item.unit}
                </span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Você receberá um alerta quando o estoque chegar neste valor
              </p>
            </div>

            {/* Custo por Unidade */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                💰 Custo por {useCustomUnit ? customUnitName || "unidade" : item.unit}
              </label>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold text-gray-700 dark:text-gray-300">R$</span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={costPerUnit}
                  onChange={(e) => setCostPerUnit(Number(e.target.value))}
                  className="flex-1 border-2 border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-4 py-2 font-semibold focus:ring-2 focus:ring-green-500"
                  placeholder="0.00"
                />
              </div>
              {useCustomUnit && costPerUnit > 0 && (
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  = R$ {(costPerUnit / quantityPerUnit).toFixed(4)} por {item.unit}
                </p>
              )}
            </div>

            {/* Resumo */}
            <div className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg border-2 border-purple-200 dark:border-purple-800">
              <h4 className="font-bold text-purple-800 dark:text-purple-300 mb-3">📋 Resumo</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Modo:</span>
                  <span className="font-bold text-gray-900 dark:text-white">
                    {useCustomUnit ? "Unidade Personalizada" : "Unidade Simples"}
                  </span>
                </div>
                {useCustomUnit && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Unidade:</span>
                      <span className="font-bold text-gray-900 dark:text-white">
                        {customUnitName || "Não definida"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Conversão:</span>
                      <span className="font-bold text-gray-900 dark:text-white">
                        1 {customUnitName} = {quantityPerUnit} {item.unit}
                      </span>
                    </div>
                  </>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Estoque:</span>
                  <span className="font-bold text-gray-900 dark:text-white">
                    {currentQuantity} {useCustomUnit ? customUnitName : item.unit}
                    {useCustomUnit && ` (${totalInBaseUnit.toFixed(2)} ${item.unit})`}
                  </span>
                </div>
              </div>
            </div>

            {/* Botões */}
            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 px-6 py-3 bg-gray-300 dark:bg-gray-600 text-gray-800 dark:text-white rounded-lg font-bold hover:bg-gray-400 dark:hover:bg-gray-500 transition-all"
              >
                Cancelar
              </button>
              <button
                onClick={handleSave}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg font-bold hover:scale-105 transition-all shadow-lg"
              >
                💾 Salvar Alterações
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
