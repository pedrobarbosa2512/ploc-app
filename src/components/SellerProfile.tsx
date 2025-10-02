import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

export function SellerProfile() {
  const userProfile = useQuery(api.userProfiles.getMyProfile);
  const updateProfile = useMutation(api.userProfiles.updateMyProfile);

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState("");
  const [workLocation, setWorkLocation] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const handleEdit = () => {
    setName(userProfile?.name || "");
    setWorkLocation(userProfile?.workLocation || "");
    setIsEditing(true);
  };

  const handleSave = async () => {
    try {
      await updateProfile({
        name: name || undefined,
        workLocation: workLocation || undefined,
      });
      toast.success("Perfil atualizado!");
      setIsEditing(false);
    } catch (error) {
      toast.error("Erro ao atualizar perfil");
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error("Por favor, selecione uma imagem");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error("Imagem muito grande. Máximo 2MB");
      return;
    }

    setUploadingPhoto(true);

    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        await updateProfile({ profilePhoto: base64String });
        toast.success("Foto atualizada!");
        setUploadingPhoto(false);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      toast.error("Erro ao fazer upload");
      setUploadingPhoto(false);
    }
  };

  if (!userProfile) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-6 text-white shadow-xl">
        <h2 className="text-3xl font-bold mb-2 flex items-center gap-3">
          <span>👤</span> Meu Perfil
        </h2>
        <p className="text-blue-100">
          Personalize suas informações
        </p>
      </div>

      {/* Card do Perfil */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-8">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Foto de Perfil */}
          <div className="flex flex-col items-center gap-4">
            <div className="relative group">
              {userProfile.profilePhoto ? (
                <img
                  src={userProfile.profilePhoto}
                  alt={userProfile.name}
                  className="w-32 h-32 rounded-full object-cover border-4 border-blue-200 dark:border-blue-700 shadow-lg"
                />
              ) : (
                <div className="w-32 h-32 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-5xl font-bold border-4 border-blue-200 dark:border-blue-700 shadow-lg">
                  {userProfile.name.charAt(0).toUpperCase()}
                </div>
              )}
              {/* Botão de Upload - Sempre visível */}
              <label className="absolute bottom-0 right-0 bg-blue-600 text-white rounded-full p-3 cursor-pointer hover:bg-blue-700 transition-colors shadow-lg">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  disabled={uploadingPhoto}
                  className="hidden"
                />
                {uploadingPhoto ? (
                  <div className="animate-spin text-xl">⏳</div>
                ) : (
                  <span className="text-xl">📷</span>
                )}
              </label>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
              Clique na câmera para trocar a foto
            </p>
          </div>

          {/* Informações */}
          <div className="flex-1 space-y-6">
            {isEditing ? (
              <>
                {/* Modo Edição */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    👤 Nome
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    📍 Local de Trabalho
                  </label>
                  <input
                    type="text"
                    value={workLocation}
                    onChange={(e) => setWorkLocation(e.target.value)}
                    placeholder="Ex: Shopping Center, Praça Central..."
                    className="w-full px-4 py-3 border-2 border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={handleSave}
                    className="px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 font-medium"
                  >
                    ✅ Salvar
                  </button>
                  <button
                    onClick={() => setIsEditing(false)}
                    className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 font-medium"
                  >
                    ❌ Cancelar
                  </button>
                </div>
              </>
            ) : (
              <>
                {/* Modo Visualização */}
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">👤 Nome</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {userProfile.name}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">📧 Email</p>
                    <p className="text-lg text-gray-700 dark:text-gray-300">
                      {userProfile.userId}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">📍 Local de Trabalho</p>
                    <p className="text-lg text-gray-700 dark:text-gray-300">
                      {userProfile.workLocation || "Não informado"}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">🏷️ Função</p>
                    <span className="inline-block px-4 py-2 rounded-full text-sm font-medium bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                      {userProfile.role === "MASTER" ? "👑 Mestre" : "👤 Vendedor"}
                    </span>
                  </div>

                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">📅 Membro desde</p>
                    <p className="text-lg text-gray-700 dark:text-gray-300">
                      {new Date(userProfile.createdAt).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleEdit}
                  className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-medium"
                >
                  ✏️ Editar Perfil
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
