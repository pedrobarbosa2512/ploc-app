import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { SimplifiedSalesForm } from "./SimplifiedSalesForm";
import { SellerHistory } from "./SellerHistory";
import { SellerInventory } from "./SellerInventory";
import { SellerProfile } from "./SellerProfile";
import { QuickSales } from "./QuickSales";
import { CountingPad } from "./CountingPad";
import { PlocLogo } from "./PlocLogo";
import { toast } from "sonner";

export function SellerDashboard() {
  const [activeTab, setActiveTab] = useState<'sales' | 'quicksales' | 'counting' | 'inventory' | 'history' | 'profile'>('sales');
  const [countingData, setCountingData] = useState<any>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const userProfile = useQuery(api.userProfiles.getMyProfile);
  const updatePhoto = useMutation(api.userProfiles.updateProfilePhoto);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validar tipo de arquivo
    if (!file.type.startsWith('image/')) {
      toast.error("Por favor, selecione uma imagem");
      return;
    }

    // Validar tamanho (máx 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Imagem muito grande. Máximo 2MB");
      return;
    }

    setUploadingPhoto(true);

    try {
      // Converter para base64
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        await updatePhoto({ photoUrl: base64String });
        toast.success("Foto atualizada com sucesso!");
        setUploadingPhoto(false);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      toast.error("Erro ao fazer upload da foto");
      console.error(error);
      setUploadingPhoto(false);
    }
  };

  const handleUseCounting = (data: any) => {
    setCountingData(data);
    setActiveTab('quicksales');
  };

  const tabs = [
    { id: 'sales', label: 'Vendas Manual', icon: '💰' },
    { id: 'quicksales', label: 'Vendas Rápidas', icon: '⚡' },
    { id: 'counting', label: 'Contagem', icon: '📝' },
    { id: 'inventory', label: 'Estoque', icon: '📦' },
    { id: 'history', label: 'Histórico', icon: '📋' },
    { id: 'profile', label: 'Perfil', icon: '👤' },
  ];

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header com LOGO PLOC - ANIMADO */}
      <div className="bg-gradient-to-r from-[#E31E24] via-[#FF6B35] to-[#FFC107] gradient-animate rounded-3xl p-6 text-white shadow-2xl card-hover border-4 border-white">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4 animate-bounce-in">
            <PlocLogo size="medium" />
            {/* Foto de Perfil */}
            <div className="relative group">
              {userProfile?.profilePhoto ? (
                <img 
                  src={userProfile.profilePhoto} 
                  alt={userProfile.name}
                  className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-lg"
                />
              ) : (
                <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center text-white text-3xl font-bold border-4 border-white shadow-lg">
                  {userProfile?.name.charAt(0).toUpperCase()}
                </div>
              )}
              {/* Botão de Upload */}
              <label className="absolute bottom-0 right-0 bg-white text-blue-600 rounded-full p-2 cursor-pointer hover:bg-blue-50 transition-colors shadow-lg group-hover:scale-110 transform">
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handlePhotoUpload}
                  disabled={uploadingPhoto}
                  className="hidden"
                />
                {uploadingPhoto ? (
                  <div className="animate-spin">⏳</div>
                ) : (
                  <span>📷</span>
                )}
              </label>
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold mb-1 drop-shadow-lg" style={{ textShadow: '3px 3px 0px rgba(0,0,0,0.3)' }}>
                Olá, {userProfile?.name || "Vendedor"}! 👋
              </h1>
              <p className="text-yellow-100 font-semibold drop-shadow">
                Pronto para vender hoje?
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

      {/* Conteúdo das abas - ANIMADO */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 card-hover animate-slide-up">
        {activeTab === 'sales' && <SimplifiedSalesForm />}
        {activeTab === 'quicksales' && <QuickSales countingData={countingData} />}
        {activeTab === 'counting' && <CountingPad onUseCounting={handleUseCounting} />}
        {activeTab === 'inventory' && <SellerInventory />}
        {activeTab === 'history' && <SellerHistory />}
        {activeTab === 'profile' && <SellerProfile />}
      </div>
    </div>
  );
}
