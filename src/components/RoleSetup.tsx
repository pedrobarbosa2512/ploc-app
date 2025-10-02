import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

export function RoleSetup() {
  const [name, setName] = useState("");
  const [role] = useState<"MASTER" | "SELLER">("SELLER"); // Sempre SELLER
  
  const createProfile = useMutation(api.userProfiles.createOrUpdateProfile);
  const profile = useQuery(api.userProfiles.getMyProfile);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) {
      toast.error("Por favor, digite seu nome");
      return;
    }

    try {
      await createProfile({ name, role });
      toast.success("Perfil criado com sucesso!");
    } catch (error) {
      toast.error("Erro ao criar perfil");
      console.error(error);
    }
  };

  if (profile) {
    return null; // Perfil já existe
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-yellow-50 to-orange-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full">
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">🍿</div>
          <h1 className="text-3xl font-bold text-orange-600 mb-2">
            Bem-vindo ao Rei da Pipoca!
          </h1>
          <p className="text-gray-600">
            Configure seu perfil para começar
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Seu Nome
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              placeholder="Digite seu nome"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tipo de Perfil
            </label>
            <div className="p-4 border-2 border-orange-200 bg-orange-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="text-3xl">👤</div>
                <div>
                  <div className="font-semibold text-gray-900">Vendedor</div>
                  <div className="text-sm text-gray-600">
                    Registrar vendas e consultar estoque básico
                  </div>
                </div>
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-orange-500 text-white py-3 px-4 rounded-lg hover:bg-orange-600 transition-colors font-semibold text-lg shadow-lg"
          >
            Começar
          </button>
        </form>
      </div>
    </div>
  );
}
