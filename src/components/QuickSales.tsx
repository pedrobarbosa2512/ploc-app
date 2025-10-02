import { useState, useEffect } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

interface CountingData {
  period: "morning" | "afternoon" | "fullday";
  pipocaP: number;
  pipocaM: number;
  pipocaG: number;
  batataP: number;
  batataM: number;
  batataG: number;
}

export function QuickSales({ countingData }: { countingData?: CountingData | null }) {
  const [date, setDate] = useState(() => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  });

  const [period, setPeriod] = useState<"morning" | "afternoon" | "fullday">("fullday");

  // Quantidades iniciais (tinha)
  const [hadPipocaP, setHadPipocaP] = useState(0);
  const [hadPipocaM, setHadPipocaM] = useState(0);
  const [hadPipocaG, setHadPipocaG] = useState(0);
  const [hadBatataP, setHadBatataP] = useState(0);
  const [hadBatataM, setHadBatataM] = useState(0);
  const [hadBatataG, setHadBatataG] = useState(0);

  // Quantidades que sobraram
  const [leftPipocaP, setLeftPipocaP] = useState(0);
  const [leftPipocaM, setLeftPipocaM] = useState(0);
  const [leftPipocaG, setLeftPipocaG] = useState(0);
  const [leftBatataP, setLeftBatataP] = useState(0);
  const [leftBatataM, setLeftBatataM] = useState(0);
  const [leftBatataG, setLeftBatataG] = useState(0);

  // Financeiro
  const [initialCash, setInitialCash] = useState(0);
  const [finalCash, setFinalCash] = useState(0);
  const [cardValue, setCardValue] = useState(0);

  const registerQuickSale = useMutation(api.sales.registerQuickSale);

  // Carregar dados da contagem se fornecido
  useEffect(() => {
    if (countingData) {
      setPeriod(countingData.period);
      setHadPipocaP(countingData.pipocaP);
      setHadPipocaM(countingData.pipocaM);
      setHadPipocaG(countingData.pipocaG);
      setHadBatataP(countingData.batataP);
      setHadBatataM(countingData.batataM);
      setHadBatataG(countingData.batataG);
    }
  }, [countingData]);

  // Cálculos automáticos
  const soldPipocaP = Math.max(0, hadPipocaP - leftPipocaP);
  const soldPipocaM = Math.max(0, hadPipocaM - leftPipocaM);
  const soldPipocaG = Math.max(0, hadPipocaG - leftPipocaG);
  const soldBatataP = Math.max(0, hadBatataP - leftBatataP);
  const soldBatataM = Math.max(0, hadBatataM - leftBatataM);
  const soldBatataG = Math.max(0, hadBatataG - leftBatataG);

  const cashSales = Math.max(0, finalCash - initialCash);
  const totalSales = cashSales + cardValue;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await registerQuickSale({
        date,
        period,
        sales: {
          pipocaP: { had: hadPipocaP, left: leftPipocaP, sold: soldPipocaP },
          pipocaM: { had: hadPipocaM, left: leftPipocaM, sold: soldPipocaM },
          pipocaG: { had: hadPipocaG, left: leftPipocaG, sold: soldPipocaG },
          batataP: { had: hadBatataP, left: leftBatataP, sold: soldBatataP },
          batataM: { had: hadBatataM, left: leftBatataM, sold: soldBatataM },
          batataG: { had: hadBatataG, left: leftBatataG, sold: soldBatataG },
        },
        financial: {
          initialCash,
          finalCash,
          cashSales,
          cardValue,
          totalSales,
        },
      });

      toast.success("✅ Venda registrada com sucesso!");
      
      // Limpar formulário
      setLeftPipocaP(0);
      setLeftPipocaM(0);
      setLeftPipocaG(0);
      setLeftBatataP(0);
      setLeftBatataM(0);
      setLeftBatataG(0);
      setInitialCash(0);
      setFinalCash(0);
      setCardValue(0);
    } catch (error) {
      toast.error("Erro ao registrar venda");
      console.error(error);
    }
  };

  const getPeriodIcon = (p: string) => {
    if (p === "morning") return "☀️";
    if (p === "afternoon") return "🌅";
    return "🌞";
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 animate-slide-up">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 rounded-3xl p-6 text-white shadow-2xl">
        <h2 className="text-3xl font-bold mb-2 flex items-center gap-3" style={{ textShadow: '3px 3px 0px rgba(0,0,0,0.3)' }}>
          <span>⚡</span> Vendas Rápidas
        </h2>
        <p className="text-yellow-100 font-semibold">Contagem automática: Tinha - Sobrou = Vendeu</p>
      </div>

      {/* Data */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl p-4">
        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
          📅 Data
        </label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-full border-2 border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-4 py-2 text-lg font-semibold focus:ring-2 focus:ring-blue-500"
          required
        />
      </div>

      {/* Período */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl p-6">
        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-3">
          📅 Período de Trabalho
        </label>
        <div className="grid grid-cols-3 gap-3">
          <button
            type="button"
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
            type="button"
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
            type="button"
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

      {/* PIPOCA */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl p-6">
        <h3 className="text-2xl font-bold text-yellow-600 dark:text-yellow-400 mb-6 flex items-center gap-2">
          <span>🍿</span> PIPOCA
        </h3>

        {/* Pipoca P */}
        <div className="mb-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border-2 border-yellow-200 dark:border-yellow-800">
          <h4 className="font-bold text-lg mb-3 text-gray-900 dark:text-white">Pipoca P</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Tinha</label>
              <input
                type="number"
                value={hadPipocaP || ""}
                onChange={(e) => setHadPipocaP(Number(e.target.value))}
                className="w-full border-2 border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2 font-bold"
                placeholder="0"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Sobraram</label>
              <input
                type="number"
                value={leftPipocaP || ""}
                onChange={(e) => setLeftPipocaP(Number(e.target.value))}
                className="w-full border-2 border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2 font-bold"
                placeholder="0"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">➡️ Vendeu</label>
              <div className="w-full bg-green-100 dark:bg-green-900/30 border-2 border-green-500 rounded-lg px-3 py-2 font-bold text-green-700 dark:text-green-400 text-lg">
                {soldPipocaP} ✅
              </div>
            </div>
          </div>
        </div>

        {/* Pipoca M */}
        <div className="mb-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border-2 border-yellow-200 dark:border-yellow-800">
          <h4 className="font-bold text-lg mb-3 text-gray-900 dark:text-white">Pipoca M</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Tinha</label>
              <input
                type="number"
                value={hadPipocaM || ""}
                onChange={(e) => setHadPipocaM(Number(e.target.value))}
                className="w-full border-2 border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2 font-bold"
                placeholder="0"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Sobraram</label>
              <input
                type="number"
                value={leftPipocaM || ""}
                onChange={(e) => setLeftPipocaM(Number(e.target.value))}
                className="w-full border-2 border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2 font-bold"
                placeholder="0"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">➡️ Vendeu</label>
              <div className="w-full bg-green-100 dark:bg-green-900/30 border-2 border-green-500 rounded-lg px-3 py-2 font-bold text-green-700 dark:text-green-400 text-lg">
                {soldPipocaM} ✅
              </div>
            </div>
          </div>
        </div>

        {/* Pipoca G */}
        <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border-2 border-yellow-200 dark:border-yellow-800">
          <h4 className="font-bold text-lg mb-3 text-gray-900 dark:text-white">Pipoca G</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Tinha</label>
              <input
                type="number"
                value={hadPipocaG || ""}
                onChange={(e) => setHadPipocaG(Number(e.target.value))}
                className="w-full border-2 border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2 font-bold"
                placeholder="0"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Sobraram</label>
              <input
                type="number"
                value={leftPipocaG || ""}
                onChange={(e) => setLeftPipocaG(Number(e.target.value))}
                className="w-full border-2 border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2 font-bold"
                placeholder="0"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">➡️ Vendeu</label>
              <div className="w-full bg-green-100 dark:bg-green-900/30 border-2 border-green-500 rounded-lg px-3 py-2 font-bold text-green-700 dark:text-green-400 text-lg">
                {soldPipocaG} ✅
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* BATATA */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl p-6">
        <h3 className="text-2xl font-bold text-orange-600 dark:text-orange-400 mb-6 flex items-center gap-2">
          <span>🥔</span> BATATA
        </h3>

        {/* Batata P */}
        <div className="mb-6 p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg border-2 border-orange-200 dark:border-orange-800">
          <h4 className="font-bold text-lg mb-3 text-gray-900 dark:text-white">Batata P</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Tinha</label>
              <input
                type="number"
                value={hadBatataP || ""}
                onChange={(e) => setHadBatataP(Number(e.target.value))}
                className="w-full border-2 border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2 font-bold"
                placeholder="0"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Sobraram</label>
              <input
                type="number"
                value={leftBatataP || ""}
                onChange={(e) => setLeftBatataP(Number(e.target.value))}
                className="w-full border-2 border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2 font-bold"
                placeholder="0"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">➡️ Vendeu</label>
              <div className="w-full bg-green-100 dark:bg-green-900/30 border-2 border-green-500 rounded-lg px-3 py-2 font-bold text-green-700 dark:text-green-400 text-lg">
                {soldBatataP} ✅
              </div>
            </div>
          </div>
        </div>

        {/* Batata M */}
        <div className="mb-6 p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg border-2 border-orange-200 dark:border-orange-800">
          <h4 className="font-bold text-lg mb-3 text-gray-900 dark:text-white">Batata M</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Tinha</label>
              <input
                type="number"
                value={hadBatataM || ""}
                onChange={(e) => setHadBatataM(Number(e.target.value))}
                className="w-full border-2 border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2 font-bold"
                placeholder="0"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Sobraram</label>
              <input
                type="number"
                value={leftBatataM || ""}
                onChange={(e) => setLeftBatataM(Number(e.target.value))}
                className="w-full border-2 border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2 font-bold"
                placeholder="0"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">➡️ Vendeu</label>
              <div className="w-full bg-green-100 dark:bg-green-900/30 border-2 border-green-500 rounded-lg px-3 py-2 font-bold text-green-700 dark:text-green-400 text-lg">
                {soldBatataM} ✅
              </div>
            </div>
          </div>
        </div>

        {/* Batata G */}
        <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg border-2 border-orange-200 dark:border-orange-800">
          <h4 className="font-bold text-lg mb-3 text-gray-900 dark:text-white">Batata G</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Tinha</label>
              <input
                type="number"
                value={hadBatataG || ""}
                onChange={(e) => setHadBatataG(Number(e.target.value))}
                className="w-full border-2 border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2 font-bold"
                placeholder="0"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Sobraram</label>
              <input
                type="number"
                value={leftBatataG || ""}
                onChange={(e) => setLeftBatataG(Number(e.target.value))}
                className="w-full border-2 border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2 font-bold"
                placeholder="0"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">➡️ Vendeu</label>
              <div className="w-full bg-green-100 dark:bg-green-900/30 border-2 border-green-500 rounded-lg px-3 py-2 font-bold text-green-700 dark:text-green-400 text-lg">
                {soldBatataG} ✅
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CONTROLE FINANCEIRO */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl p-6">
        <h3 className="text-2xl font-bold text-green-600 dark:text-green-400 mb-6 flex items-center gap-2">
          <span>💰</span> Controle Financeiro
        </h3>

        {/* Dinheiro */}
        <div className="mb-6 p-6 bg-green-50 dark:bg-green-900/20 rounded-lg border-2 border-green-200 dark:border-green-800">
          <h4 className="font-bold text-lg mb-4 text-green-800 dark:text-green-300 flex items-center gap-2">
            <span>💵</span> DINHEIRO
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Troco Inicial
              </label>
              <input
                type="number"
                step="0.01"
                value={initialCash || ""}
                onChange={(e) => setInitialCash(Number(e.target.value))}
                className="w-full border-2 border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-4 py-3 text-lg font-bold focus:ring-2 focus:ring-green-500"
                placeholder="R$ 0,00"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Dinheiro Final
              </label>
              <input
                type="number"
                step="0.01"
                value={finalCash || ""}
                onChange={(e) => setFinalCash(Number(e.target.value))}
                className="w-full border-2 border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-4 py-3 text-lg font-bold focus:ring-2 focus:ring-green-500"
                placeholder="R$ 0,00"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                ➡️ Vendido em Dinheiro
              </label>
              <div className="w-full bg-green-100 dark:bg-green-900/30 border-2 border-green-500 rounded-lg px-4 py-3 font-bold text-green-700 dark:text-green-400 text-xl">
                R$ {cashSales.toFixed(2)} ✅
              </div>
            </div>
          </div>
        </div>

        {/* Maquininha */}
        <div className="mb-6 p-6 bg-blue-50 dark:bg-blue-900/20 rounded-lg border-2 border-blue-200 dark:border-blue-800">
          <h4 className="font-bold text-lg mb-4 text-blue-800 dark:text-blue-300 flex items-center gap-2">
            <span>💳</span> MAQUININHA
          </h4>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Valor Total
            </label>
            <input
              type="number"
              step="0.01"
              value={cardValue || ""}
              onChange={(e) => setCardValue(Number(e.target.value))}
              className="w-full border-2 border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-4 py-3 text-lg font-bold focus:ring-2 focus:ring-blue-500"
              placeholder="R$ 0,00"
            />
          </div>
        </div>

        {/* Resumo */}
        <div className="p-6 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg border-2 border-purple-200 dark:border-purple-800">
          <h4 className="font-bold text-xl mb-4 text-purple-800 dark:text-purple-300 flex items-center gap-2">
            <span>📊</span> RESUMO DO DIA
          </h4>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-700 dark:text-gray-300">💵 Dinheiro:</span>
              <span className="text-xl font-bold text-green-600 dark:text-green-400">
                R$ {cashSales.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-700 dark:text-gray-300">💳 Maquininha:</span>
              <span className="text-xl font-bold text-blue-600 dark:text-blue-400">
                R$ {cardValue.toFixed(2)}
              </span>
            </div>
            <div className="pt-3 border-t-2 border-purple-300 dark:border-purple-700 flex justify-between items-center">
              <span className="text-lg font-bold text-gray-900 dark:text-white">🏆 TOTAL:</span>
              <span className="text-3xl font-black text-purple-600 dark:text-purple-400">
                R$ {totalSales.toFixed(2)} ✅
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Botão Salvar */}
      <button
        type="submit"
        className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white px-8 py-6 rounded-xl font-bold text-2xl hover:scale-105 transition-all shadow-2xl flex items-center justify-center gap-3"
      >
        💾 SALVAR VENDAS
      </button>
    </form>
  );
}
