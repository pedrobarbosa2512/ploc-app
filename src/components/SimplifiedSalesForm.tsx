import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { celebrateSale } from "../utils/confetti";

export function SimplifiedSalesForm() {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [initialCash, setInitialCash] = useState('');
  const [finalCash, setFinalCash] = useState('');
  
  const [productSales, setProductSales] = useState([
    { product: 'pipoca', size: 'P', quantity: 0, totalValue: 0 },
    { product: 'pipoca', size: 'M', quantity: 0, totalValue: 0 },
    { product: 'pipoca', size: 'G', quantity: 0, totalValue: 0 },
    { product: 'batata', size: 'P', quantity: 0, totalValue: 0 },
    { product: 'batata', size: 'M', quantity: 0, totalValue: 0 },
    { product: 'batata', size: 'G', quantity: 0, totalValue: 0 },
  ]);

  const registerSales = useMutation(api.sales.registerDailySales);
  const productPrices = useQuery(api.products.getProductPrices);

  const getProductName = (product: string) => {
    const names: Record<string, string> = {
      pipoca: "Pipoca",
      batata: "Batata"
    };
    return names[product] || product;
  };

  const getPrice = (product: string, size: string) => {
    if (!productPrices) return 0;
    const price = productPrices.find(p => p.product === product && p.size === size);
    return price?.price || 0;
  };

  const updateProductSale = (index: number, value: number) => {
    const newSales = [...productSales];
    newSales[index] = { ...newSales[index], quantity: value };
    
    // Auto-calcular valor total baseado na quantidade e preço
    const price = getPrice(newSales[index].product, newSales[index].size);
    newSales[index].totalValue = value * price;
    
    setProductSales(newSales);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!initialCash || !finalCash) {
      toast.error("Preencha o caixa inicial e final");
      return;
    }

    const salesWithQuantity = productSales.filter(sale => sale.quantity > 0);
    
    if (salesWithQuantity.length === 0) {
      toast.error("Registre pelo menos uma venda");
      return;
    }

    try {
      const result = await registerSales({
        date,
        initialCash: parseFloat(initialCash),
        finalCash: parseFloat(finalCash),
        productSales: salesWithQuantity as any,
      });
      
      // 🎉 CONFETTI!
      celebrateSale();
      
      const cashSales = parseFloat(finalCash) - parseFloat(initialCash);
      toast.success(`🎉 Vendas registradas! Vendeu R$ ${cashSales.toFixed(2)} em dinheiro`);
      
      // Limpar formulário
      setInitialCash('');
      setFinalCash('');
      setProductSales(productSales.map(sale => ({ ...sale, quantity: 0, totalValue: 0 })));
      
    } catch (error) {
      toast.error("Erro ao registrar vendas");
      console.error(error);
    }
  };

  const totalItems = productSales.reduce((sum, sale) => sum + sale.quantity, 0);

  return (
    <form onSubmit={handleSubmit} className="space-y-6 animate-slide-up">
      {/* Data */}
      <div className="card-hover bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border-2 border-blue-200 dark:border-blue-800 rounded-lg p-2 sm:p-4">
        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
          📅 Data
        </label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-full border-2 border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg font-medium focus:ring-2 focus:ring-blue-500 transition-all"
          style={{ 
            fontSize: '12px', 
            padding: '4px 6px',
            height: '32px',
            maxWidth: '100%'
          }}
        />
      </div>

      {/* Caixa Simplificado */}
      <div className="card-hover bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-2 border-green-200 dark:border-green-800 rounded-lg p-6">
        <h3 className="font-bold text-green-800 dark:text-green-300 mb-4 text-xl flex items-center gap-2">
          <span className="text-2xl">💵</span> Controle de Caixa (Dinheiro)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="animate-bounce-in">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              💰 Caixa Inicial (Abertura)
            </label>
            <input
              type="number"
              step="0.01"
              value={initialCash}
              onChange={(e) => setInitialCash(e.target.value)}
              className="w-full border-2 border-green-300 dark:border-green-600 dark:bg-gray-700 dark:text-white rounded-lg px-4 py-3 text-lg font-semibold focus:ring-2 focus:ring-green-500 transition-all"
              placeholder="R$ 0,00"
              required
            />
          </div>
          <div className="animate-bounce-in" style={{ animationDelay: '0.1s' }}>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              💵 Caixa Final (Fechamento)
            </label>
            <input
              type="number"
              step="0.01"
              value={finalCash}
              onChange={(e) => setFinalCash(e.target.value)}
              className="w-full border-2 border-green-300 dark:border-green-600 dark:bg-gray-700 dark:text-white rounded-lg px-4 py-3 text-lg font-semibold focus:ring-2 focus:ring-green-500 transition-all"
              placeholder="R$ 0,00"
              required
            />
          </div>
        </div>
        {initialCash && finalCash && (
          <div className="mt-4 p-4 bg-green-100 dark:bg-green-900/30 rounded-lg animate-bounce-in">
            <p className="text-center text-lg font-bold text-green-700 dark:text-green-300">
              💰 Vendeu em dinheiro: R$ {(parseFloat(finalCash) - parseFloat(initialCash)).toFixed(2)}
            </p>
          </div>
        )}
      </div>

      {/* Vendas por Produto - SEM PREÇOS */}
      <div className="card-hover bg-gradient-to-r from-orange-50 to-yellow-50 dark:from-orange-900/20 dark:to-yellow-900/20 border-2 border-orange-200 dark:border-orange-800 rounded-lg p-6">
        <h3 className="font-bold text-orange-800 dark:text-orange-300 mb-4 text-xl flex items-center gap-2">
          <span className="text-2xl">🍿</span> Quantidades Vendidas
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {productSales.map((sale, index) => (
            <div 
              key={index} 
              className="bg-white dark:bg-gray-700 p-4 rounded-lg shadow-md hover:shadow-xl transition-all duration-300 card-hover animate-bounce-in"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <span className="text-2xl">{sale.product === 'pipoca' ? '🍿' : '🥔'}</span>
                  <span className="ml-2 font-bold text-lg text-gray-800 dark:text-white">
                    {getProductName(sale.product)} {sale.size}
                  </span>
                </div>
              </div>
              <input
                type="number"
                min="0"
                value={sale.quantity || ''}
                onChange={(e) => updateProductSale(index, parseInt(e.target.value) || 0)}
                className="w-full border-2 border-orange-300 dark:border-orange-600 dark:bg-gray-600 dark:text-white rounded-lg px-4 py-3 text-center text-2xl font-bold focus:ring-2 focus:ring-orange-500 transition-all"
                placeholder="0"
              />
              <p className="text-center text-sm text-gray-600 dark:text-gray-400 mt-2">unidades</p>
            </div>
          ))}
        </div>
        {totalItems > 0 && (
          <div className="mt-4 p-4 bg-orange-100 dark:bg-orange-900/30 rounded-lg animate-bounce-in">
            <p className="text-center text-lg font-bold text-orange-700 dark:text-orange-300">
              📦 Total de itens: {totalItems}
            </p>
          </div>
        )}
      </div>

      <button
        type="submit"
        className="w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white py-4 px-6 rounded-xl hover:from-blue-600 hover:to-purple-600 transition-all duration-300 font-bold text-xl shadow-2xl button-pop shine flex items-center justify-center gap-2"
      >
        <span className="text-2xl">🎉</span>
        Registrar Vendas do Dia
        <span className="text-2xl">🎉</span>
      </button>
    </form>
  );
}
