import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

export function Reports() {
  const [reportType, setReportType] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [cashInHand, setCashInHand] = useState('');
  const [previousCashInBox, setPreviousCashInBox] = useState('');
  const [cashToLeave, setCashToLeave] = useState('');

  const saveFinancialSummary = useMutation(api.sales.saveFinancialSummary);
  const financialSummary = useQuery(api.sales.getFinancialSummary, { date: selectedDate });
  
  // Calcular datas para relatórios
  const getDateRange = () => {
    const date = new Date(selectedDate);
    
    if (reportType === 'daily') {
      return { startDate: selectedDate, endDate: selectedDate };
    }
    
    if (reportType === 'weekly') {
      const startOfWeek = new Date(date);
      startOfWeek.setDate(date.getDate() - date.getDay());
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 6);
      
      return {
        startDate: startOfWeek.toISOString().split('T')[0],
        endDate: endOfWeek.toISOString().split('T')[0]
      };
    }
    
    // Monthly
    const startOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
    const endOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0);
    
    return {
      startDate: startOfMonth.toISOString().split('T')[0],
      endDate: endOfMonth.toISOString().split('T')[0]
    };
  };

  const { startDate, endDate } = getDateRange();
  const weeklyReport = useQuery(api.sales.getWeeklyReport, { startDate, endDate });
  const dailySales = useQuery(api.sales.getDailySales, { date: selectedDate });

  const getProductName = (product: string) => {
    const names: Record<string, string> = {
      pipoca_doce: "Pipoca Doce",
      pipoca_salgada: "Pipoca Salgada",
      batata: "Batata"
    };
    return names[product] || product;
  };

  const getProductStats = () => {
    if (!weeklyReport?.productSales) return [];
    
    const stats: Record<string, { quantity: number; value: number }> = {};
    
    weeklyReport.productSales.forEach(sale => {
      const key = `${sale.product}_${sale.size}`;
      if (!stats[key]) {
        stats[key] = { quantity: 0, value: 0 };
      }
      stats[key].quantity += sale.quantity;
      stats[key].value += sale.totalValue;
    });
    
    return Object.entries(stats).map(([key, data]) => {
      const [product, size] = key.split('_');
      return {
        product: getProductName(product === 'pipoca' ? `${product}_${size}` : product),
        size: size === 'doce' || size === 'salgada' ? '' : size,
        ...data
      };
    }).sort((a, b) => b.quantity - a.quantity);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Relatórios</h2>
        <div className="flex items-center gap-4">
          <select
            value={reportType}
            onChange={(e) => setReportType(e.target.value as any)}
            className="border border-gray-300 rounded-lg px-3 py-2"
          >
            <option value="daily">Diário</option>
            <option value="weekly">Semanal</option>
            <option value="monthly">Mensal</option>
          </select>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2"
          />
        </div>
      </div>

      {/* Resumo Financeiro */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <h3 className="font-semibold text-green-800 mb-2">💰 Faturamento Total</h3>
          <p className="text-2xl font-bold text-green-600">
            R$ {(weeklyReport?.totalRevenue || 0).toFixed(2)}
          </p>
        </div>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-semibold text-blue-800 mb-2">📈 Lucro Líquido</h3>
          <p className="text-2xl font-bold text-blue-600">
            R$ {(weeklyReport?.totalProfit || 0).toFixed(2)}
          </p>
        </div>
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <h3 className="font-semibold text-purple-800 mb-2">📊 Dias com Vendas</h3>
          <p className="text-2xl font-bold text-purple-600">
            {weeklyReport?.sales?.length || 0}
          </p>
        </div>
      </div>

      {/* Produtos Mais Vendidos */}
      <div className="bg-white border rounded-lg p-6">
        <h3 className="font-semibold text-gray-800 mb-4">🏆 Produtos Mais Vendidos</h3>
        <div className="space-y-3">
          {getProductStats().slice(0, 5).map((item, index) => (
            <div key={index} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
              <div className="flex items-center gap-3">
                <span className="text-2xl">
                  {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '🏅'}
                </span>
                <div>
                  <p className="font-medium">{item.product} {item.size}</p>
                  <p className="text-sm text-gray-600">{item.quantity} unidades vendidas</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-semibold">R$ {item.value.toFixed(2)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Vendas por Dia */}
      {reportType !== 'daily' && weeklyReport?.sales && (
        <div className="bg-white border rounded-lg p-6">
          <h3 className="font-semibold text-gray-800 mb-4">📅 Vendas por Dia</h3>
          <div className="space-y-2">
            {weeklyReport.sales.map((sale) => (
              <div key={sale._id} className="flex justify-between items-center bg-gray-50 p-3 rounded-lg">
                <span className="font-medium">
                  {new Date(sale.date).toLocaleDateString('pt-BR')}
                </span>
                <div className="text-right">
                  <p className="font-semibold">R$ {sale.totalCash.toFixed(2)}</p>
                  <p className="text-sm text-green-600">Lucro: R$ {sale.netProfit.toFixed(2)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Resumo Financeiro Diário */}
      <div className="bg-white border rounded-lg p-6">
        <h3 className="font-semibold text-gray-800 mb-4">💰 Resumo Financeiro Diário</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Dinheiro em Mãos</label>
            <input
              type="number"
              step="0.01"
              value={cashInHand}
              onChange={(e) => setCashInHand(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
              placeholder="R$ 0,00"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Dinheiro Anterior no Caixa</label>
            <input
              type="number"
              step="0.01"
              value={previousCashInBox}
              onChange={(e) => setPreviousCashInBox(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
              placeholder="R$ 0,00"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Dinheiro a Deixar</label>
            <input
              type="number"
              step="0.01"
              value={cashToLeave}
              onChange={(e) => setCashToLeave(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
              placeholder="R$ 0,00"
            />
          </div>
        </div>
        <button
          onClick={() => {
            if (!cashInHand || !previousCashInBox || !cashToLeave) {
              toast.error("Preencha todos os campos");
              return;
            }
            saveFinancialSummary({
              date: selectedDate,
              cashInHand: parseFloat(cashInHand),
              previousCashInBox: parseFloat(previousCashInBox),
              cashToLeave: parseFloat(cashToLeave),
            });
            toast.success("Resumo financeiro salvo!");
          }}
          className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600"
        >
          Salvar Resumo
        </button>
        {financialSummary && (
          <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 p-3 rounded-lg">
              <span className="text-sm text-gray-600">Total Vendido:</span>
              <p className="font-semibold">R$ {financialSummary.totalSold.toFixed(2)}</p>
            </div>
            <div className="bg-green-50 p-3 rounded-lg">
              <span className="text-sm text-gray-600">Total no Caixa:</span>
              <p className="font-semibold">R$ {financialSummary.totalCash.toFixed(2)}</p>
            </div>
            <div className="bg-purple-50 p-3 rounded-lg">
              <span className="text-sm text-gray-600">Lucro Líquido:</span>
              <p className="font-semibold text-green-600">R$ {financialSummary.netProfit.toFixed(2)}</p>
            </div>
          </div>
        )}
      </div>

      {/* Detalhes do Dia (apenas para relatório diário) */}
      {reportType === 'daily' && dailySales?.dailySale && (
        <div className="bg-white border rounded-lg p-6">
          <h3 className="font-semibold text-gray-800 mb-4">
            📋 Detalhes de {new Date(selectedDate).toLocaleDateString('pt-BR')}
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div>
              <span className="text-sm text-gray-600">Total Vendido:</span>
              <p className="font-semibold">R$ {dailySales.dailySale.totalCash.toFixed(2)}</p>
            </div>
            <div>
              <span className="text-sm text-gray-600">Caixa:</span>
              <p className="font-semibold">R$ {dailySales.dailySale.cashInBox.toFixed(2)}</p>
            </div>
            <div>
              <span className="text-sm text-gray-600">Troco Inicial:</span>
              <p className="font-semibold">R$ {dailySales.dailySale.initialChange.toFixed(2)}</p>
            </div>
            <div>
              <span className="text-sm text-gray-600">Lucro Líquido:</span>
              <p className="font-semibold text-green-600">R$ {dailySales.dailySale.netProfit.toFixed(2)}</p>
            </div>
          </div>
          
          {dailySales.productSales && dailySales.productSales.length > 0 && (
            <div>
              <h4 className="font-semibold mb-3">Vendas por Produto</h4>
              <div className="space-y-2">
                {dailySales.productSales.map((sale, index) => (
                  <div key={index} className="flex justify-between items-center bg-gray-50 p-3 rounded">
                    <span>{getProductName(sale.product)} {sale.size}</span>
                    <div className="text-right">
                      <span className="font-semibold">{sale.quantity} unidades</span>
                      <p className="text-sm text-gray-600">R$ {sale.totalValue.toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
