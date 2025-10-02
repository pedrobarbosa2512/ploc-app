import { useState, useEffect } from "react";
import { toast } from "sonner";

interface CountingData {
  period: "morning" | "afternoon" | "fullday";
  pipocaP: number;
  pipocaM: number;
  pipocaG: number;
  batataP: number;
  batataM: number;
  batataG: number;
  savedAt: string;
}

export function CountingPad({ onUseCounting }: { onUseCounting?: (data: CountingData) => void }) {
  const [period, setPeriod] = useState<"morning" | "afternoon" | "fullday">("fullday");
  const [pipocaP, setPipocaP] = useState(0);
  const [pipocaM, setPipocaM] = useState(0);
  const [pipocaG, setPipocaG] = useState(0);
  const [batataP, setBatataP] = useState(0);
  const [batataM, setBatataM] = useState(0);
  const [batataG, setBatataG] = useState(0);
  const [savedCounting, setSavedCounting] = useState<CountingData | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('counting-pad');
    if (saved) {
      try {
        const data = JSON.parse(saved);
        setSavedCounting(data);
      } catch (e) {
        console.error("Erro ao carregar contagem", e);
      }
    }
  }, []);

  const handleSave = () => {
    const data: CountingData = {
      period,
      pipocaP,
      pipocaM,
      pipocaG,
      batataP,
      batataM,
      batataG,
      savedAt: new Date().toLocaleString('pt-BR'),
    };
    
    localStorage.setItem('counting-pad', JSON.stringify(data));
    setSavedCounting(data);
    toast.success("✅ Contagem salva!");
  };

  const handleClear = () => {
    setPeriod("fullday");
    setPipocaP(0);
    setPipocaM(0);
    setPipocaG(0);
    setBatataP(0);
    setBatataM(0);
    setBatataG(0);
    toast.success("🗑️ Limpo!");
  };

  const handleDelete = () => {
    localStorage.removeItem('counting-pad');
    setSavedCounting(null);
    toast.success("🗑️ Contagem apagada!");
  };

  const handleUse = () => {
    if (savedCounting && onUseCounting) {
      onUseCounting(savedCounting);
      toast.success("✅ Dados copiados para Vendas Rápidas!");
    }
  };

  const getPeriodIcon = (p: string) => {
    if (p === "morning") return "☀️";
    if (p === "afternoon") return "🌅";
    return "🌞";
  };

  const getPeriodText = (p: string) => {
    if (p === "morning") return "Manhã";
    if (p === "afternoon") return "Tarde";
    return "Dia Todo";
  };

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 rounded-3xl p-6 text-white shadow-2xl">
        <h2 className="text-3xl font-bold mb-2 flex items-center gap-3" style={{ textShadow: '3px 3px 0px rgba(0,0,0,0.3)' }}>
          <span>📝</span> Contagem Rápida
        </h2>
        <p className="text-yellow-100 font-semibold">Anote quantidades sem salvar venda</p>
      </div>

      {/* Formulário de Contagem */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl p-6">
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
          <span>🔢</span> Nova Contagem
        </h3>

        {/* Seletor de Período */}
        <div className="mb-6">
          <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-3">
            📅 Período de Trabalho:
          </label>
          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={() => setPeriod("morning")}
              className={`p-4 rounded-lg border-2 transition-all ${
                period === "morning"
                  ? "bg-yellow-500 text-white border-yellow-600 shadow-lg scale-105"
                  : "bg-gray-50 dark:bg-gray-700 border-gray-300 dark:border-gray-600 hover:border-yellow-500"
              }`}
            >
              <div className="text-3xl mb-1">☀️</div>
              <div className="font-bold">Manhã</div>
            </button>
            <button
              onClick={() => setPeriod("afternoon")}
              className={`p-4 rounded-lg border-2 transition-all ${
                period === "afternoon"
                  ? "bg-orange-500 text-white border-orange-600 shadow-lg scale-105"
                  : "bg-gray-50 dark:bg-gray-700 border-gray-300 dark:border-gray-600 hover:border-orange-500"
              }`}
            >
              <div className="text-3xl mb-1">🌅</div>
              <div className="font-bold">Tarde</div>
            </button>
            <button
              onClick={() => setPeriod("fullday")}
              className={`p-4 rounded-lg border-2 transition-all ${
                period === "fullday"
                  ? "bg-blue-500 text-white border-blue-600 shadow-lg scale-105"
                  : "bg-gray-50 dark:bg-gray-700 border-gray-300 dark:border-gray-600 hover:border-blue-500"
              }`}
            >
              <div className="text-3xl mb-1">🌞</div>
              <div className="font-bold">Dia Todo</div>
            </button>
          </div>
        </div>

        {/* Pipoca */}
        <div className="mb-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border-2 border-yellow-200 dark:border-yellow-800">
          <h4 className="font-bold text-lg mb-4 text-yellow-800 dark:text-yellow-300 flex items-center gap-2">
            <span className="text-2xl">🍿</span> PIPOCA
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Pipoca P
              </label>
              <input
                type="number"
                value={pipocaP || ""}
                onChange={(e) => setPipocaP(Number(e.target.value))}
                className="w-full border-2 border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-4 py-2 text-lg font-bold focus:ring-2 focus:ring-yellow-500"
                placeholder="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Pipoca M
              </label>
              <input
                type="number"
                value={pipocaM || ""}
                onChange={(e) => setPipocaM(Number(e.target.value))}
                className="w-full border-2 border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-4 py-2 text-lg font-bold focus:ring-2 focus:ring-yellow-500"
                placeholder="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Pipoca G
              </label>
              <input
                type="number"
                value={pipocaG || ""}
                onChange={(e) => setPipocaG(Number(e.target.value))}
                className="w-full border-2 border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-4 py-2 text-lg font-bold focus:ring-2 focus:ring-yellow-500"
                placeholder="0"
              />
            </div>
          </div>
        </div>

        {/* Batata */}
        <div className="mb-6 p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg border-2 border-orange-200 dark:border-orange-800">
          <h4 className="font-bold text-lg mb-4 text-orange-800 dark:text-orange-300 flex items-center gap-2">
            <span className="text-2xl">🥔</span> BATATA
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Batata P
              </label>
              <input
                type="number"
                value={batataP || ""}
                onChange={(e) => setBatataP(Number(e.target.value))}
                className="w-full border-2 border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-4 py-2 text-lg font-bold focus:ring-2 focus:ring-orange-500"
                placeholder="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Batata M
              </label>
              <input
                type="number"
                value={batataM || ""}
                onChange={(e) => setBatataM(Number(e.target.value))}
                className="w-full border-2 border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-4 py-2 text-lg font-bold focus:ring-2 focus:ring-orange-500"
                placeholder="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Batata G
              </label>
              <input
                type="number"
                value={batataG || ""}
                onChange={(e) => setBatataG(Number(e.target.value))}
                className="w-full border-2 border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-4 py-2 text-lg font-bold focus:ring-2 focus:ring-orange-500"
                placeholder="0"
              />
            </div>
          </div>
        </div>

        {/* Botões */}
        <div className="flex gap-3">
          <button
            onClick={handleSave}
            className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-4 rounded-lg font-bold text-lg hover:scale-105 transition-all shadow-lg"
          >
            💾 Salvar Contagem
          </button>
          <button
            onClick={handleClear}
            className="px-6 py-4 bg-gray-300 dark:bg-gray-600 text-gray-800 dark:text-white rounded-lg font-bold hover:bg-gray-400 dark:hover:bg-gray-500 transition-all"
          >
            🗑️ Limpar
          </button>
        </div>
      </div>

      {/* Contagem Salva */}
      {savedCounting && (
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl shadow-xl p-6 border-2 border-green-300 dark:border-green-800 animate-slide-up">
          <h3 className="text-2xl font-bold text-green-800 dark:text-green-300 mb-4 flex items-center gap-2">
            <span>📋</span> Última Contagem Salva
          </h3>
          
          <div className="mb-4 p-3 bg-white/50 dark:bg-gray-800/50 rounded-lg">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Salvo em:</p>
            <p className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
              {getPeriodIcon(savedCounting.period)} {getPeriodText(savedCounting.period)} - {savedCounting.savedAt}
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
            <div className="bg-yellow-100 dark:bg-yellow-900/30 p-3 rounded-lg">
              <p className="text-xs text-gray-600 dark:text-gray-400">🍿 Pipoca P</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{savedCounting.pipocaP}</p>
            </div>
            <div className="bg-yellow-100 dark:bg-yellow-900/30 p-3 rounded-lg">
              <p className="text-xs text-gray-600 dark:text-gray-400">🍿 Pipoca M</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{savedCounting.pipocaM}</p>
            </div>
            <div className="bg-yellow-100 dark:bg-yellow-900/30 p-3 rounded-lg">
              <p className="text-xs text-gray-600 dark:text-gray-400">🍿 Pipoca G</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{savedCounting.pipocaG}</p>
            </div>
            <div className="bg-orange-100 dark:bg-orange-900/30 p-3 rounded-lg">
              <p className="text-xs text-gray-600 dark:text-gray-400">🥔 Batata P</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{savedCounting.batataP}</p>
            </div>
            <div className="bg-orange-100 dark:bg-orange-900/30 p-3 rounded-lg">
              <p className="text-xs text-gray-600 dark:text-gray-400">🥔 Batata M</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{savedCounting.batataM}</p>
            </div>
            <div className="bg-orange-100 dark:bg-orange-900/30 p-3 rounded-lg">
              <p className="text-xs text-gray-600 dark:text-gray-400">🥔 Batata G</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{savedCounting.batataG}</p>
            </div>
          </div>

          <div className="flex gap-3">
            {onUseCounting && (
              <button
                onClick={handleUse}
                className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-6 py-4 rounded-lg font-bold text-lg hover:scale-105 transition-all shadow-lg flex items-center justify-center gap-2"
              >
                ✅ Usar na Venda Rápida
              </button>
            )}
            <button
              onClick={handleDelete}
              className="px-6 py-4 bg-red-500 text-white rounded-lg font-bold hover:bg-red-600 transition-all"
            >
              🗑️ Apagar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
