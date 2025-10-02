import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";

export function SellerCalendarViewSimple() {
  const [selectedSellerId, setSelectedSellerId] = useState<Id<"users"> | null>(null);
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth() + 1);
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

  const allUsers = useQuery(api.userProfiles.getAllUsers);

  // Loading
  if (!allUsers) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400 text-lg">Carregando...</p>
        </div>
      </div>
    );
  }

  const sellers = allUsers.filter((u: any) => u.role === "SELLER");

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl p-6 text-white shadow-xl">
        <h2 className="text-3xl font-bold mb-2">📅 Calendário de Vendas</h2>
        <p className="text-purple-100">Selecione um colaborador para ver o calendário</p>
      </div>

      {sellers.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-12 text-center">
          <div className="text-6xl mb-4">👥</div>
          <h3 className="text-2xl font-bold text-gray-700 dark:text-gray-300 mb-2">
            Nenhum Vendedor Cadastrado
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Cadastre vendedores para ver o calendário de vendas
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {sellers.map((seller: any) => (
            <button
              key={seller.userId}
              onClick={() => setSelectedSellerId(seller.userId)}
              className={`p-4 sm:p-6 rounded-lg shadow-lg transition-all ${
                selectedSellerId === seller.userId
                  ? "bg-blue-500 text-white scale-105"
                  : "bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700"
              }`}
            >
              <div className="flex items-center gap-3 sm:gap-4">
                {seller.profilePhoto ? (
                  <img
                    src={seller.profilePhoto}
                    alt={seller.name}
                    className="w-12 h-12 sm:w-16 sm:h-16 rounded-full object-cover flex-shrink-0"
                  />
                ) : (
                  <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-xl sm:text-2xl font-bold flex-shrink-0">
                    {seller.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="text-left flex-1 min-w-0">
                  <p className={`font-bold text-base sm:text-lg truncate ${selectedSellerId === seller.userId ? "text-white" : "text-gray-900 dark:text-white"}`}>
                    {seller.name}
                  </p>
                  <p className={`text-xs sm:text-sm truncate ${selectedSellerId === seller.userId ? "text-blue-100" : "text-gray-600 dark:text-gray-400"}`}>
                    {seller.email}
                  </p>
                  {seller.workLocation && (
                    <p className={`text-xs mt-1 truncate ${selectedSellerId === seller.userId ? "text-blue-100" : "text-gray-500 dark:text-gray-500"}`}>
                      📍 {seller.workLocation}
                    </p>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {selectedSellerId && (
        <CalendarDisplay
          sellerId={selectedSellerId}
          month={currentMonth}
          year={currentYear}
          onMonthChange={(newMonth, newYear) => {
            setCurrentMonth(newMonth);
            setCurrentYear(newYear);
          }}
        />
      )}
    </div>
  );
}

function CalendarDisplay({
  sellerId,
  month,
  year,
  onMonthChange,
}: {
  sellerId: Id<"users">;
  month: number;
  year: number;
  onMonthChange: (month: number, year: number) => void;
}) {
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const monthData = useQuery(api.masterViews.getSellerMonthData, {
    sellerId,
    year,
    month,
  });

  if (!monthData) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-12 text-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-500 mx-auto mb-4"></div>
        <p className="text-gray-600 dark:text-gray-400 text-lg">Carregando calendário...</p>
      </div>
    );
  }

  const salesByDay: Record<string, number> = {};
  monthData.days.forEach((day: any) => {
    salesByDay[day.date] = day.cashSales || 0;
  });

  const daysInMonth = new Date(year, month, 0).getDate();
  const firstDay = new Date(year, month - 1, 1).getDay();

  const monthNames = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
  ];

  const getDayColor = (value: number) => {
    if (value === 0) return "bg-gray-100 dark:bg-gray-700 text-gray-400";
    if (value >= 500) return "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-2 border-green-300";
    if (value >= 300) return "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 border-2 border-yellow-300";
    return "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border-2 border-red-300";
  };

  const selectedDayData = monthData.days.find((d: any) => d.date === selectedDate);

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6">
        {/* Navegação - Responsiva */}
        <div className="flex justify-between items-center mb-4 sm:mb-6 gap-2">
          <button
            onClick={() => {
              if (month === 1) {
                onMonthChange(12, year - 1);
              } else {
                onMonthChange(month - 1, year);
              }
              setSelectedDate(null);
            }}
            className="px-3 sm:px-6 py-2 sm:py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-medium text-sm sm:text-base"
          >
            <span className="hidden sm:inline">← Anterior</span>
            <span className="sm:hidden">←</span>
          </button>
          <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 dark:text-white text-center">
            <span className="hidden sm:inline">📅 {monthNames[month - 1]} {year}</span>
            <span className="sm:hidden">📅 {monthNames[month - 1].substring(0, 3)} {year}</span>
          </h3>
          <button
            onClick={() => {
              if (month === 12) {
                onMonthChange(1, year + 1);
              } else {
                onMonthChange(month + 1, year);
              }
              setSelectedDate(null);
            }}
            className="px-3 sm:px-6 py-2 sm:py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-medium text-sm sm:text-base"
          >
            <span className="hidden sm:inline">Próximo →</span>
            <span className="sm:hidden">→</span>
          </button>
        </div>

        {/* Calendário */}
        <div className="grid grid-cols-7 gap-1 sm:gap-2 md:gap-3">
          {/* Cabeçalho dos dias - Responsivo */}
          {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((day, index) => (
            <div key={day} className="text-center font-bold text-gray-700 dark:text-gray-300 py-2 text-xs sm:text-sm md:text-base">
              <span className="hidden sm:inline">{day}</span>
              <span className="sm:hidden">{["D", "S", "T", "Q", "Q", "S", "S"][index]}</span>
            </div>
          ))}

          {/* Espaços vazios antes do primeiro dia */}
          {Array.from({ length: firstDay }).map((_, i) => (
            <div key={`empty-${i}`} className="aspect-square"></div>
          ))}

          {/* Dias do mês - Quadrados perfeitos */}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const value = salesByDay[dateStr] || 0;
            const isSelected = selectedDate === dateStr;

            return (
              <button
                key={day}
                onClick={() => setSelectedDate(dateStr)}
                className={`aspect-square p-1 sm:p-2 md:p-3 rounded-lg transition-all flex flex-col items-center justify-center ${
                  isSelected ? "ring-2 sm:ring-4 ring-blue-500 scale-105 shadow-xl" : "hover:scale-105 hover:shadow-lg"
                } ${getDayColor(value)}`}
              >
                <div className="text-base sm:text-lg md:text-2xl font-bold mb-0.5 sm:mb-1">
                  {day}
                </div>
                <div className="text-[10px] sm:text-xs md:text-sm font-semibold">
                  {value > 0 ? (
                    <>
                      <span className="hidden md:inline">R$ </span>
                      {value.toFixed(0)}
                    </>
                  ) : (
                    "-"
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Total - Responsivo */}
        <div className="mt-4 sm:mt-6 p-3 sm:p-4 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-lg border-2 border-green-200">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-2">
            <span className="text-base sm:text-lg font-bold text-gray-800 dark:text-white">💰 Total do Mês:</span>
            <span className="text-2xl sm:text-3xl font-bold text-green-600 dark:text-green-400">
              R$ {Object.values(salesByDay).reduce((sum, val) => sum + val, 0).toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* Detalhes do Dia */}
      {selectedDate && selectedDayData && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6">
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
            📊 Detalhes de {new Date(selectedDate + 'T00:00:00').toLocaleDateString('pt-BR')}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Financeiro */}
            <div className="bg-green-50 dark:bg-green-900/20 p-6 rounded-lg border-2 border-green-200">
              <h4 className="font-bold text-lg mb-4">💰 Financeiro</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Inicial:</span>
                  <span className="font-bold">R$ {selectedDayData.initialCash?.toFixed(2) || "0.00"}</span>
                </div>
                <div className="flex justify-between">
                  <span>Final:</span>
                  <span className="font-bold">R$ {selectedDayData.finalCash?.toFixed(2) || "0.00"}</span>
                </div>
                <div className="flex justify-between pt-2 border-t-2 border-green-300">
                  <span className="font-bold">Lucro:</span>
                  <span className="text-xl font-bold text-green-600">
                    R$ {selectedDayData.cashSales?.toFixed(2) || "0.00"}
                  </span>
                </div>
              </div>
            </div>

            {/* Produtos */}
            <div className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-lg border-2 border-blue-200">
              <h4 className="font-bold text-lg mb-4">📦 Produtos</h4>
              {selectedDayData.products?.length > 0 ? (
                <div className="space-y-2">
                  {selectedDayData.products.map((p: any, i: number) => (
                    <div key={i} className="flex justify-between bg-white dark:bg-gray-700 p-2 rounded">
                      <span>{p.product === "pipoca" ? "Pipoca" : "Batata"} {p.size}</span>
                      <span className="font-bold">{p.quantity}x</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">Nenhum produto vendido</p>
              )}
            </div>

            {/* Insumos */}
            <div className="bg-orange-50 dark:bg-orange-900/20 p-6 rounded-lg border-2 border-orange-200 md:col-span-2">
              <h4 className="font-bold text-lg mb-4">🧂 Insumos</h4>
              {selectedDayData.consumption?.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {selectedDayData.consumption.map((c: any, i: number) => (
                    <div key={i} className="bg-white dark:bg-gray-700 p-3 rounded">
                      <div className="font-medium">{c.item}</div>
                      <div className="text-lg font-bold text-orange-600">{c.quantityUsed}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">Nenhum insumo registrado</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
