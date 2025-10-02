import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';

export function MasterReports() {
  const [reportType, setReportType] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [cashInHand, setCashInHand] = useState('');
  const [previousCashInBox, setPreviousCashInBox] = useState('');
  const [cashToLeave, setCashToLeave] = useState('');

  const saveFinancialSummary = useMutation(api.sales.saveFinancialSummary);
  const financialSummary = useQuery(api.sales.getFinancialSummary, { date: selectedDate });
  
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
    
    weeklyReport.productSales.forEach((sale: any) => {
      const key = `${sale.product}_${sale.size}`;
      if (!stats[key]) {
        stats[key] = { quantity: 0, value: 0 };
      }
      stats[key].quantity += sale.quantity;
      stats[key].value += sale.totalValue;
    });
    
    return Object.entries(stats).map(([key, data]) => {
      const parts = key.split('_');
      const size = parts[parts.length - 1];
      const product = parts.slice(0, -1).join('_');
      return {
        name: `${getProductName(product)} ${size}`,
        quantidade: data.quantity,
        valor: data.value
      };
    }).sort((a, b) => b.quantidade - a.quantidade);
  };

  const COLORS = ['#f97316', '#fb923c', '#fdba74', '#fed7aa', '#ffedd5'];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h2 className="text-2xl font-bold text-gray-800">📊 Relatórios Completos</h2>
        <div className="flex items-center gap-4 flex-wrap">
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
        <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-lg p-6 shadow-sm">
          <h3 className="font-semibold text-green-800 mb-2 flex items-center gap-2">
            <span className="text-2xl">💰</span> Faturamento Total
          </h3>
          <p className="text-3xl font-bold text-green-600">
            R$ {(weeklyReport?.totalRevenue || 0).toFixed(2)}
          </p>
        </div>
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-lg p-6 shadow-sm">
          <h3 className="font-semibold text-blue-800 mb-2 flex items-center gap-2">
            <span className="text-2xl">📈</span> Lucro Líquido
          </h3>
          <p className="text-3xl font-bold text-blue-600">
            R$ {(weeklyReport?.totalProfit || 0).toFixed(2)}
          </p>
        </div>
        <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-lg p-6 shadow-sm">
          <h3 className="font-semibold text-purple-800 mb-2 flex items-center gap-2">
            <span className="text-2xl">📊</span> Dias com Vendas
          </h3>
          <p className="text-3xl font-bold text-purple-600">
            {weeklyReport?.sales?.length || 0}
          </p>
        </div>
      </div>

      {/* Gráfico de Produtos Mais Vendidos */}
      {getProductStats().length > 0 && (
        <div className="bg-white border rounded-lg p-6 shadow-sm">
          <h3 className="font-semibold text-gray-800 mb-4 text-xl">🏆 Produtos Mais Vendidos</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={getProductStats()}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="quantidade" fill="#f97316" name="Quantidade" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Gráfico de Pizza - Distribuição de Vendas */}
      {getProductStats().length > 0 && (
        <div className="bg-white border rounded-lg p-6 shadow-sm">
          <h3 className="font-semibold text-gray-800 mb-4 text-xl">🥧 Distribuição de Vendas</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={getProductStats()}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={(entry) => `${entry.name}: ${entry.quantidade}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="quantidade"
              >
                {getProductStats().map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Resumo Financeiro Diário */}
      <div className="bg-white border rounded-lg p-6 shadow-sm">
        <h3 className="font-semibold text-gray-800 mb-4 text-xl">💰 Resumo Financeiro Diário</h3>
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
          className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors"
        >
          Salvar Resumo
        </button>
        {financialSummary && (
          <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 p-3 rounded-lg">
              <span className="text-sm text-gray-600">Total Vendido:</span>
              <p className="font-semibold text-lg">R$ {financialSummary.totalSold.toFixed(2)}</p>
            </div>
            <div className="bg-green-50 p-3 rounded-lg">
              <span className="text-sm text-gray-600">Total no Caixa:</span>
              <p className="font-semibold text-lg">R$ {financialSummary.totalCash.toFixed(2)}</p>
            </div>
            <div className="bg-purple-50 p-3 rounded-lg">
              <span className="text-sm text-gray-600">Lucro Líquido:</span>
              <p className="font-semibold text-lg text-green-600">R$ {financialSummary.netProfit.toFixed(2)}</p>
            </div>
          </div>
        )}
      </div>

      {/* Vendas por Dia */}
      {reportType !== 'daily' && weeklyReport?.sales && weeklyReport.sales.length > 0 && (
        <div className="bg-white border rounded-lg p-6 shadow-sm">
          <h3 className="font-semibold text-gray-800 mb-4 text-xl">📅 Vendas por Dia</h3>
          <div className="space-y-2">
            {weeklyReport.sales.map((sale: any) => (
              <div key={sale._id} className="flex justify-between items-center bg-gray-50 p-4 rounded-lg hover:bg-gray-100 transition-colors">
                <span className="font-medium">
                  {new Date(sale.date).toLocaleDateString('pt-BR')}
                </span>
                <div className="text-right">
                  <p className="font-semibold text-lg">R$ {sale.totalCash.toFixed(2)}</p>
                  <p className="text-sm text-green-600">Lucro: R$ {sale.netProfit.toFixed(2)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
