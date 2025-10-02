import { useState, useEffect } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { MasterInventoryAnalytics } from "./MasterInventoryAnalytics";
import { DailyReportsNew } from "./DailyReportsNew";
import { SellerManagement } from "./SellerManagement";
import { SellerPerformanceReport } from "./SellerPerformanceReport";
import { UserManagementNew } from "./UserManagementNew";
import { SellerCalendarViewSimple } from "./SellerCalendarViewSimple";
import { PendingRequestsManager } from "./PendingRequestsManager";
import { PlocLogo } from "./PlocLogo";
import { toast } from "sonner";

export function MasterDashboard() {
  const [activeTab, setActiveTab] = useState<'inventory' | 'reports' | 'sellers' | 'performance' | 'users' | 'calendar' | 'requests'>('calendar');
  
  const initializeProducts = useMutation(api.products.initializeProductPrices);
  const initializeInventory = useMutation(api.inventory.initializeInventory);
  const lowStockAlerts = useQuery(api.inventory.getLowStockAlerts);
  const userProfile = useQuery(api.userProfiles.getMyProfile);

  useEffect(() => {
    // Inicializar dados padrão
    initializeProducts();
    initializeInventory();
  }, []);

  useEffect(() => {
    // Mostrar alertas de estoque baixo
    if (lowStockAlerts && lowStockAlerts.length > 0) {
      lowStockAlerts.forEach(item => {
        toast.warning(`Estoque baixo: ${getItemName(item.item)} (${item.currentQuantity} ${item.unit})`);
      });
    }
  }, [lowStockAlerts]);

  const getItemName = (item: string) => {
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
      pegadores: "Pegadores",
      batata: "Batata",
      sal: "Sal",
      gas: "Gás",
      embalagem_p: "Caixinha P",
      embalagem_m: "Caixinha M",
      embalagem_g: "Caixinha G",
    };
    return names[item] || item;
  };

  const tabs = [
    { id: 'calendar', label: 'Calendário', icon: '📅' },
    { id: 'requests', label: 'Pedidos', icon: '📦', badge: true },
    { id: 'users', label: 'Usuários', icon: '👥' },
    { id: 'performance', label: 'Desempenho', icon: '📊' },
    { id: 'reports', label: 'Relatórios', icon: '📈' },
    { id: 'inventory', label: 'Estoque', icon: '🏭' },
  ];

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header com LOGO PLOC - ANIMADO */}
      <div className="bg-gradient-to-r from-[#E31E24] via-[#FF6B35] to-[#FFC107] gradient-animate rounded-3xl p-6 text-white shadow-2xl card-hover border-4 border-white">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4 animate-bounce-in">
            <PlocLogo size="medium" />
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold mb-2 drop-shadow-lg" style={{ textShadow: '3px 3px 0px rgba(0,0,0,0.3)' }}>
                Olá, {userProfile?.name || "Mestre"}!
              </h1>
              <p className="text-yellow-100 text-base sm:text-lg font-semibold drop-shadow">
                👑 Painel de Controle Master
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs de navegação - ANIMADAS */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {tabs.map((tab, index) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            style={{ animationDelay: `${index * 0.1}s` }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all duration-300 button-pop shine animate-bounce-in ${
              activeTab === tab.id
                ? 'bg-gradient-to-r from-[#E31E24] to-[#FFC107] text-white shadow-lg scale-105 border-2 border-white'
                : 'text-gray-600 dark:text-gray-300 hover:bg-orange-50 dark:hover:bg-gray-700'
            }`}
          >
            <span className="text-lg">{tab.icon}</span>
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Alertas de estoque - ANIMADOS */}
      {lowStockAlerts && lowStockAlerts.length > 0 && (
        <div className="bg-red-50 dark:bg-red-900/20 border-2 border-red-200 dark:border-red-800 rounded-lg p-4 animate-shake card-hover">
          <h3 className="font-semibold text-red-800 dark:text-red-300 mb-2 flex items-center gap-2">
            <span className="animate-pulse-slow text-2xl">⚠️</span> Alertas de Estoque
          </h3>
          <div className="space-y-1">
            {lowStockAlerts.map((item, index) => (
              <p 
                key={item._id} 
                className="text-red-700 dark:text-red-400 text-sm animate-slide-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                {getItemName(item.item)}: {item.currentQuantity} {item.unit} (mínimo: {item.minAlert})
              </p>
            ))}
          </div>
        </div>
      )}

      {/* Conteúdo das abas - ANIMADO */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 card-hover animate-slide-up">
        {activeTab === 'calendar' && <SellerCalendarViewSimple />}
        {activeTab === 'requests' && <PendingRequestsManager />}
        {activeTab === 'users' && <UserManagementNew />}
        {activeTab === 'performance' && <SellerPerformanceReport />}
        {activeTab === 'inventory' && <MasterInventoryAnalytics />}
        {activeTab === 'reports' && <DailyReportsNew />}
        {activeTab === 'sellers' && <SellerManagement />}
      </div>
    </div>
  );
}
