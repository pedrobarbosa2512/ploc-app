import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export function SellerReports() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  
  const dailySales = useQuery(api.sales.getDailySales, { date: selectedDate });

  const getProductName = (product: string) => {
    const names: Record<string, string> = {
      pipoca_doce: "Pipoca Doce",
      pipoca_salgada: "Pipoca Salgada",
      batata: "Batata"
    };
    return names[product] || product;
  };

  const getChartData = () => {
    if (!dailySales?.productSales) return [];
    
    return dailySales.productSales.map((sale: any) => ({
      name: `${getProductName(sale.product)} ${sale.size}`,
      quantidade: sale.quantity,
      valor: sale.totalValue
    }));
  };

  const totalSold = dailySales?.productSales?.reduce((sum: number, sale: any) => sum + sale.totalValue, 0) || 0;
  const totalItems = dailySales?.productSales?.reduce((sum: number, sale: any) => sum + sale.quantity, 0) || 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h2 className="text-2xl font-bold text-gray-800">📊 Minhas Vendas</h2>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2"
        />
      </div>

      {/* Resumo do Vendedor */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-lg p-6 shadow-sm">
          <h3 className="font-semibold text-blue-800 mb-2 flex items-center gap-2">
            <span className="text-2xl">💰</span> Total Vendido
          </h3>
          <p className="text-3xl font-bold text-blue-600">
            R$ {totalSold.toFixed(2)}
          </p>
        </div>
        <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-lg p-6 shadow-sm">
          <h3 className="font-semibold text-purple-800 mb-2 flex items-center gap-2">
            <span className="text-2xl">📦</span> Itens Vendidos
          </h3>
          <p className="text-3xl font-bold text-purple-600">
            {totalItems}
          </p>
        </div>
      </div>

      {/* Gráfico de Vendas */}
      {getChartData().length > 0 && (
        <div className="bg-white border rounded-lg p-6 shadow-sm">
          <h3 className="font-semibold text-gray-800 mb-4 text-xl">📊 Vendas por Produto</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={getChartData()}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="quantidade" fill="#3b82f6" name="Quantidade" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Lista de Vendas */}
      {dailySales?.productSales && dailySales.productSales.length > 0 && (
        <div className="bg-white border rounded-lg p-6 shadow-sm">
          <h3 className="font-semibold text-gray-800 mb-4 text-xl">📋 Detalhes das Vendas</h3>
          <div className="space-y-2">
            {dailySales.productSales.map((sale: any, index: number) => (
              <div key={index} className="flex justify-between items-center bg-gray-50 p-4 rounded-lg hover:bg-gray-100 transition-colors">
                <div>
                  <span className="font-medium">{getProductName(sale.product)} {sale.size}</span>
                  <p className="text-sm text-gray-600">{sale.quantity} unidades</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-lg">R$ {sale.totalValue.toFixed(2)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {(!dailySales?.productSales || dailySales.productSales.length === 0) && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
          <div className="text-6xl mb-4">📭</div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">Nenhuma venda registrada</h3>
          <p className="text-gray-600">Registre suas vendas para visualizar os relatórios</p>
        </div>
      )}
    </div>
  );
}
