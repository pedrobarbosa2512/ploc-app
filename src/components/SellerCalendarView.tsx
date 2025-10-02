import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";

export function SellerCalendarView() {
  const [selectedSellerId, setSelectedSellerId] = useState<Id<"users"> | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth() + 1);
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

  const allUsers = useQuery(api.userProfiles.getAllUsers);
  const monthData = selectedSellerId
    ? useQuery(api.masterViews.getSellerMonthData, {
        sellerId: selectedSellerId,
        year: currentYear,
        month: currentMonth,
      })
    : undefined;

  // Verificar se está carregando
  if (allUsers === undefined) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  const sellers = allUsers?.filter((u: any) => u.role === "SELLER") || [];
  const selectedSeller = sellers.find((s: any) => s.userId === selectedSellerId);

  // Criar mapa de vendas por dia
  const salesByDay: Record<string, number> = {};
  if (monthData && monthData.days) {
    monthData.days.forEach((day: any) => {
      salesByDay[day.date] = day.cashSales || 0;
    });
  }

  // Obter detalhes do dia selecionado
  const selectedDayData = monthData?.days.find((d: any) => d.date === selectedDate);

  // Gerar dias do calendário
  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month, 0).getDate();
  };

  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month - 1, 1).getDay();
  };

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDay = getFirstDayOfMonth(currentYear, currentMonth);

  const monthNames = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
  ];

  const getItemName = (item: string) => {
    const names: Record<string, string> = {
      milho: "Milho", acucar: "Açúcar", oleo: "Óleo",
      leite_condensado: "Leite Condensado", corante: "Corante",
      essencia_coco: "Essência de Coco", caixinha_p: "Caixinha P",
      caixinha_m: "Caixinha M", caixinha_g: "Caixinha G",
      pegadores: "Pegadores", batata: "Batata", sal: "Sal", gas: "Gás",
    };
    return names[item] || item;
  };

  const getProductName = (product: string) => {
    return product === "pipoca" ? "Pipoca" : "Batata";
  };

  const getDayColor = (value: number) => {
    if (value === 0) return "bg-gray-100 dark:bg-gray-700 text-gray-400";
    if (value >= 500) return "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400";
    if (value >= 300) return "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400";
    return "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400";
  };

  return (
    <div className="flex gap-6">
      {/* Lista de Vendedores - Lateral Esquerda */}
      <div className="w-80 bg-white dark:bg-gray-800 rounded-lg shadow-xl p-4">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <span>👥</span> Colaboradores
        </h3>
        <div className="space-y-2 max-h-[600px] overflow-y-auto">
          {sellers.length === 0 ? (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">
              Nenhum vendedor cadastrado
            </p>
          ) : (
            sellers.map((seller: any) => (
              <button
                key={seller.userId}
                onClick={() => {
                  setSelectedSellerId(seller.userId);
                  setSelectedDate(null);
                }}
                className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all ${
                  selectedSellerId === seller.userId
                    ? "bg-blue-500 text-white shadow-lg scale-105"
                    : "bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600"
                }`}
              >
                {seller.profilePhoto ? (
                  <img
                    src={seller.profilePhoto}
                    alt={seller.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                    {seller.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="flex-1 text-left">
                  <p className={`font-bold ${selectedSellerId === seller.userId ? "text-white" : "text-gray-900 dark:text-white"}`}>
                    {seller.name}
                  </p>
                  <p className={`text-xs ${selectedSellerId === seller.userId ? "text-blue-100" : "text-gray-500 dark:text-gray-400"}`}>
                    {seller.workLocation || "Local não informado"}
                  </p>
                </div>
                {seller.isActive ? (
                  <span className="text-green-500">✅</span>
                ) : (
                  <span className="text-red-500">❌</span>
                )}
              </button>
            ))
          )}
        </div>
      </div>

      {/* Calendário e Detalhes - Direita */}
      <div className="flex-1">
        {!selectedSeller ? (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-12 text-center">
            <div className="text-6xl mb-4">👈</div>
            <h3 className="text-2xl font-bold text-gray-700 dark:text-gray-300 mb-2">
              Selecione um Colaborador
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Clique em um vendedor na lista ao lado para ver o calendário
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Header do Vendedor */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-6 text-white shadow-xl">
              <div className="flex items-center gap-4">
                {selectedSeller.profilePhoto ? (
                  <img
                    src={selectedSeller.profilePhoto}
                    alt={selectedSeller.name}
                    className="w-16 h-16 rounded-full object-cover border-4 border-white"
                  />
                ) : (
                  <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center text-2xl font-bold">
                    {selectedSeller.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <h2 className="text-3xl font-bold">{selectedSeller.name}</h2>
                  <p className="text-blue-100">{selectedSeller.email}</p>
                </div>
              </div>
            </div>

            {/* Controles do Calendário */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-4">
              {monthData === undefined ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
                  <p className="text-gray-600 dark:text-gray-400">Carregando dados do mês...</p>
                </div>
              ) : !monthData ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">📅</div>
                  <h3 className="text-xl font-bold text-gray-700 dark:text-gray-300 mb-2">
                    Erro ao carregar dados
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Tente selecionar outro vendedor
                  </p>
                </div>
              ) : (
                <>
              <div className="flex justify-between items-center mb-4">
                <button
                  onClick={() => {
                    if (currentMonth === 1) {
                      setCurrentMonth(12);
                      setCurrentYear(currentYear - 1);
                    } else {
                      setCurrentMonth(currentMonth - 1);
                    }
                    setSelectedDate(null);
                  }}
                  className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                >
                  ← Mês Anterior
                </button>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                  📅 {monthNames[currentMonth - 1]} {currentYear}
                </h3>
                <button
                  onClick={() => {
                    if (currentMonth === 12) {
                      setCurrentMonth(1);
                      setCurrentYear(currentYear + 1);
                    } else {
                      setCurrentMonth(currentMonth + 1);
                    }
                    setSelectedDate(null);
                  }}
                  className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                >
                  Próximo Mês →
                </button>
              </div>

              {/* Calendário */}
              <div className="grid grid-cols-7 gap-2">
                {/* Cabeçalho dos dias */}
                {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((day) => (
                  <div key={day} className="text-center font-bold text-gray-700 dark:text-gray-300 py-2">
                    {day}
                  </div>
                ))}

                {/* Espaços vazios antes do primeiro dia */}
                {Array.from({ length: firstDay }).map((_, i) => (
                  <div key={`empty-${i}`} className="aspect-square"></div>
                ))}

                {/* Dias do mês */}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const day = i + 1;
                  const dateStr = `${currentYear}-${String(currentMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                  const value = salesByDay[dateStr] || 0;
                  const isSelected = selectedDate === dateStr;

                  return (
                    <button
                      key={day}
                      onClick={() => setSelectedDate(dateStr)}
                      className={`aspect-square p-2 rounded-lg transition-all ${
                        isSelected
                          ? "ring-4 ring-blue-500 scale-110"
                          : "hover:scale-105"
                      } ${getDayColor(value)}`}
                    >
                      <div className="text-lg font-bold">{day}</div>
                      <div className="text-xs font-semibold mt-1">
                        {value > 0 ? `R$ ${value.toFixed(0)}` : "-"}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Total do Mês */}
              <div className="mt-6 p-4 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-lg border-2 border-green-200 dark:border-green-800">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold text-gray-800 dark:text-white">
                    💰 Total do Mês:
                  </span>
                  <span className="text-3xl font-bold text-green-600 dark:text-green-400">
                    R$ {Object.values(salesByDay).reduce((sum, val) => sum + val, 0).toFixed(2)}
                  </span>
                </div>
              </div>
              </>
              )}
            </div>

            {/* Detalhes do Dia Selecionado */}
            {selectedDate && selectedDayData && (
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                  <span>📊</span> Detalhes de {new Date(selectedDate).toLocaleDateString('pt-BR')}
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Resumo Financeiro */}
                  <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 p-6 rounded-lg border-2 border-green-200 dark:border-green-800">
                    <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                      <span className="text-2xl">💰</span> Financeiro
                    </h4>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-700 dark:text-gray-300">Dinheiro Inicial:</span>
                        <span className="font-bold text-gray-900 dark:text-white">R$ {selectedDayData.initialCash.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-700 dark:text-gray-300">Dinheiro Final:</span>
                        <span className="font-bold text-gray-900 dark:text-white">R$ {selectedDayData.finalCash.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between pt-3 border-t-2 border-green-300 dark:border-green-700">
                        <span className="text-lg font-bold text-gray-900 dark:text-white">Lucro:</span>
                        <span className="text-2xl font-bold text-green-600 dark:text-green-400">
                          R$ {selectedDayData.cashSales.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Produtos Vendidos */}
                  <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 p-6 rounded-lg border-2 border-blue-200 dark:border-blue-800">
                    <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                      <span className="text-2xl">📦</span> Produtos Vendidos
                    </h4>
                    {selectedDayData.products.length === 0 ? (
                      <p className="text-gray-500 dark:text-gray-400">Nenhum produto vendido</p>
                    ) : (
                      <div className="space-y-2">
                        {selectedDayData.products.map((p: any, i: number) => (
                          <div key={i} className="flex justify-between items-center bg-white dark:bg-gray-700 p-3 rounded-lg">
                            <span className="font-medium text-gray-900 dark:text-white">
                              {getProductName(p.product)} {p.size}
                            </span>
                            <div className="text-right">
                              <div className="font-bold text-blue-600 dark:text-blue-400">{p.quantity}x</div>
                              <div className="text-xs text-gray-600 dark:text-gray-400">R$ {p.totalValue.toFixed(2)}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Insumos Usados */}
                  <div className="bg-gradient-to-br from-orange-50 to-yellow-50 dark:from-orange-900/20 dark:to-yellow-900/20 p-6 rounded-lg border-2 border-orange-200 dark:border-orange-800 md:col-span-2">
                    <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                      <span className="text-2xl">🧂</span> Insumos Utilizados
                    </h4>
                    {selectedDayData.consumption.length === 0 ? (
                      <p className="text-gray-500 dark:text-gray-400">Nenhum insumo registrado</p>
                    ) : (
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {selectedDayData.consumption.map((c: any, i: number) => (
                          <div key={i} className="bg-white dark:bg-gray-700 p-3 rounded-lg">
                            <div className="font-medium text-gray-900 dark:text-white">{getItemName(c.item)}</div>
                            <div className="text-lg font-bold text-orange-600 dark:text-orange-400">{c.quantityUsed}</div>
                            <div className="text-xs text-gray-600 dark:text-gray-400">
                              {new Date(c.timestamp).toLocaleTimeString('pt-BR')}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
