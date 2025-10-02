import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { celebrateSale } from "../utils/confetti";

export function SalesForm() {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [totalCash, setTotalCash] = useState('');
  const [cashInBox, setCashInBox] = useState('');
  const [initialChange, setInitialChange] = useState('');
  const [finalChange, setFinalChange] = useState('');
  
  const [productSales, setProductSales] = useState([
    { product: 'pipoca_doce', size: 'P', quantity: 0, totalValue: 0 },
    { product: 'pipoca_doce', size: 'M', quantity: 0, totalValue: 0 },
    { product: 'pipoca_doce', size: 'G', quantity: 0, totalValue: 0 },
    { product: 'pipoca_salgada', size: 'P', quantity: 0, totalValue: 0 },
    { product: 'pipoca_salgada', size: 'M', quantity: 0, totalValue: 0 },
    { product: 'pipoca_salgada', size: 'G', quantity: 0, totalValue: 0 },
    { product: 'batata', size: 'P', quantity: 0, totalValue: 0 },
    { product: 'batata', size: 'M', quantity: 0, totalValue: 0 },
    { product: 'batata', size: 'G', quantity: 0, totalValue: 0 },
  ]);

  const registerSales = useMutation(api.sales.registerDailySales);
  const productPrices = useQuery(api.products.getProductPrices);
  const dailySales = useQuery(api.sales.getDailySales, { date });

  const getProductName = (product: string) => {
    const names: Record<string, string> = {
      pipoca_doce: "Pipoca Doce",
      pipoca_salgada: "Pipoca Salgada",
      batata: "Batata"
    };
    return names[product] || product;
  };

  const getPrice = (product: string, size: string) => {
    if (!productPrices) return 0;
    const price = productPrices.find(p => p.product === product && p.size === size);
    return price?.price || 0;
  };

  const updateProductSale = (index: number, field: 'quantity' | 'totalValue', value: number) => {
    const newSales = [...productSales];
    newSales[index] = { ...newSales[index], [field]: value };
    
    // Auto-calcular valor total baseado na quantidade e preço
    if (field === 'quantity') {
      const price = getPrice(newSales[index].product, newSales[index].size);
      newSales[index].totalValue = value * price;
    }
    
    setProductSales(newSales);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const result = await registerSales({
        date,
        totalCash: parseFloat(totalCash) || 0,
        cashInBox: parseFloat(cashInBox) || 0,
        initialChange: parseFloat(initialChange) || 0,
        finalChange: parseFloat(finalChange) || 0,
        productSales: productSales.filter(sale => sale.quantity > 0) as any,
      });
      
      // 🎉 CONFETTI!
      celebrateSale();
      
      toast.success(`🎉 Vendas registradas! Lucro líquido: R$ ${result.netProfit.toFixed(2)}`);
      
      // Limpar formulário
      setTotalCash('');
      setCashInBox('');
      setInitialChange('');
      setFinalChange('');
      setProductSales(productSales.map(sale => ({ ...sale, quantity: 0, totalValue: 0 })));
      
    } catch (error) {
      toast.error("Erro ao registrar vendas");
      console.error(error);
    }
  };

  // Se já existe venda para o dia, mostrar resumo
  if (dailySales?.dailySale) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-800">Vendas do Dia</h2>
          <div className="text-sm text-gray-500">
            {new Date(date).toLocaleDateString('pt-BR')}
          </div>
        </div>
        
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <h3 className="font-semibold text-green-800 mb-2">✅ Vendas já registradas para este dia</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="text-gray-600">Total Vendido:</span>
              <p className="font-semibold">R$ {dailySales.dailySale.totalCash.toFixed(2)}</p>
            </div>
            <div>
              <span className="text-gray-600">Caixa:</span>
              <p className="font-semibold">R$ {dailySales.dailySale.cashInBox.toFixed(2)}</p>
            </div>
            <div>
              <span className="text-gray-600">Troco Inicial:</span>
              <p className="font-semibold">R$ {dailySales.dailySale.initialChange.toFixed(2)}</p>
            </div>
            <div>
              <span className="text-gray-600">Lucro Líquido:</span>
              <p className="font-semibold text-green-600">R$ {dailySales.dailySale.netProfit.toFixed(2)}</p>
            </div>
          </div>
        </div>

        <div>
          <h4 className="font-semibold mb-3">Vendas por Produto</h4>
          <div className="grid gap-2">
            {dailySales.productSales?.map((sale, index) => (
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

        <button
          onClick={() => setDate(new Date().toISOString().split('T')[0])}
          className="w-full bg-orange-500 text-white py-2 px-4 rounded-lg hover:bg-orange-600 transition-colors"
        >
          Registrar Vendas de Hoje
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Registrar Vendas</h2>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2"
        />
      </div>

      {/* Resumo Financeiro */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h3 className="font-semibold text-yellow-800 mb-4">💰 Resumo Financeiro</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Total Vendido (R$)
            </label>
            <input
              type="number"
              step="0.01"
              value={totalCash}
              onChange={(e) => setTotalCash(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
              placeholder="0.00"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Valor no Caixa (R$)
            </label>
            <input
              type="number"
              step="0.01"
              value={cashInBox}
              onChange={(e) => setCashInBox(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
              placeholder="0.00"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Troco Inicial (R$)
            </label>
            <input
              type="number"
              step="0.01"
              value={initialChange}
              onChange={(e) => setInitialChange(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
              placeholder="0.00"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Troco Final (R$)
            </label>
            <input
              type="number"
              step="0.01"
              value={finalChange}
              onChange={(e) => setFinalChange(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
              placeholder="0.00"
              required
            />
          </div>
        </div>
      </div>

      {/* Vendas por Produto */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-800 mb-4">🍿 Vendas por Produto</h3>
        <div className="space-y-3">
          {productSales.map((sale, index) => (
            <div key={index} className="flex items-center gap-4 bg-white p-3 rounded-lg">
              <div className="flex-1">
                <span className="font-medium">{getProductName(sale.product)} {sale.size}</span>
                <p className="text-sm text-gray-600">
                  Preço: R$ {getPrice(sale.product, sale.size).toFixed(2)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="0"
                  value={sale.quantity}
                  onChange={(e) => updateProductSale(index, 'quantity', parseInt(e.target.value) || 0)}
                  className="w-20 border border-gray-300 rounded px-2 py-1 text-center"
                  placeholder="Qtd"
                />
                <span className="text-sm text-gray-500">unid.</span>
              </div>
              <div className="text-right min-w-[80px]">
                <span className="font-semibold">R$ {sale.totalValue.toFixed(2)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <button
        type="submit"
        className="w-full bg-orange-500 text-white py-3 px-4 rounded-lg hover:bg-orange-600 transition-colors font-semibold"
      >
        Registrar Vendas do Dia
      </button>
    </form>
  );
}
