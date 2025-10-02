import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

export function SellerManagement() {
  const [showAddForm, setShowAddForm] = useState(false);
  const [sellerName, setSellerName] = useState("");
  const [sellerEmail, setSellerEmail] = useState("");
  const [sellerPassword, setSellerPassword] = useState("");
  const [showCredentials, setShowCredentials] = useState(false);
  const [credentials, setCredentials] = useState<any>(null);

  const sellers = useQuery(api.userProfiles.getMySellers);
  const createSeller = useMutation(api.userProfiles.createSeller);
  const deactivateSeller = useMutation(api.userProfiles.deactivateSeller);

  const handleAddSeller = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!sellerName.trim() || !sellerEmail.trim() || !sellerPassword.trim()) {
      toast.error("Preencha todos os campos");
      return;
    }

    if (sellerPassword.length < 6) {
      toast.error("A senha deve ter pelo menos 6 caracteres");
      return;
    }

    try {
      const result = await createSeller({ 
        name: sellerName, 
        email: sellerEmail,
        password: sellerPassword 
      });
      
      setCredentials(result.credentials);
      setShowCredentials(true);
      toast.success("Vendedor criado! Anote as credenciais.");
      
      setSellerName("");
      setSellerEmail("");
      setSellerPassword("");
    } catch (error) {
      toast.error("Erro ao criar vendedor");
      console.error(error);
    }
  };

  const handleDeactivate = async (sellerId: any) => {
    if (!confirm("Tem certeza que deseja desativar este vendedor?")) return;
    
    try {
      await deactivateSeller({ sellerId });
      toast.success("Vendedor desativado");
    } catch (error) {
      toast.error("Erro ao desativar vendedor");
      console.error(error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">👥 Gerenciar Vendedores</h2>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors flex items-center gap-2"
        >
          <span className="text-xl">+</span>
          Adicionar Vendedor
        </button>
      </div>

      {/* Formulário de Adicionar Vendedor */}
      {showAddForm && (
        <div className="bg-white dark:bg-gray-800 border-2 border-orange-200 dark:border-orange-800 rounded-lg p-6 shadow-lg animate-slide-up">
          <h3 className="font-bold text-xl text-gray-800 dark:text-white mb-4 flex items-center gap-2">
            <span className="text-2xl">➕</span> Novo Vendedor
          </h3>
          
          {showCredentials && credentials ? (
            <div className="bg-green-50 dark:bg-green-900/20 border-2 border-green-300 dark:border-green-800 rounded-lg p-6 mb-4 animate-bounce-in">
              <h4 className="font-bold text-green-800 dark:text-green-300 mb-3 flex items-center gap-2">
                <span className="text-2xl">✅</span> Vendedor Criado!
              </h4>
              <p className="text-sm text-green-700 dark:text-green-400 mb-4">
                ⚠️ <strong>IMPORTANTE:</strong> Anote estas credenciais! O vendedor deve usar para fazer o primeiro login.
              </p>
              <div className="bg-white dark:bg-gray-700 p-4 rounded-lg space-y-2">
                <div>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Email:</p>
                  <p className="font-mono font-bold text-gray-900 dark:text-white">{credentials.email}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Senha:</p>
                  <p className="font-mono font-bold text-gray-900 dark:text-white">{credentials.password}</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowCredentials(false);
                  setShowAddForm(false);
                }}
                className="mt-4 w-full bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors font-semibold"
              >
                Entendi, fechar
              </button>
            </div>
          ) : (
            <form onSubmit={handleAddSeller} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  👤 Nome do Vendedor
                </label>
                <input
                  type="text"
                  value={sellerName}
                  onChange={(e) => setSellerName(e.target.value)}
                  className="w-full border-2 border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-orange-500"
                  placeholder="Digite o nome completo"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  📧 Email
                </label>
                <input
                  type="email"
                  value={sellerEmail}
                  onChange={(e) => setSellerEmail(e.target.value)}
                  className="w-full border-2 border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-orange-500"
                  placeholder="email@exemplo.com"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  🔒 Senha
                </label>
                <input
                  type="text"
                  value={sellerPassword}
                  onChange={(e) => setSellerPassword(e.target.value)}
                  className="w-full border-2 border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-orange-500"
                  placeholder="Mínimo 6 caracteres"
                  required
                  minLength={6}
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  💡 Esta senha será usada pelo vendedor para fazer login
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white px-4 py-3 rounded-lg hover:from-green-600 hover:to-emerald-600 transition-all font-semibold shadow-lg button-pop"
                >
                  ✅ Criar Vendedor
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 px-4 py-3 rounded-lg hover:bg-gray-400 dark:hover:bg-gray-500 transition-colors font-semibold"
                >
                  ❌ Cancelar
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Lista de Vendedores */}
      <div className="bg-white border rounded-lg p-6 shadow-sm">
        <h3 className="font-semibold text-gray-800 mb-4">Vendedores Ativos</h3>
        
        {sellers && sellers.length > 0 ? (
          <div className="space-y-3">
            {sellers.map((seller) => (
              <div
                key={seller._id}
                className="flex items-center justify-between bg-gray-50 p-4 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white text-xl font-bold">
                    {seller.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800">{seller.name}</h4>
                    <p className="text-sm text-gray-600">
                      Cadastrado em {new Date(seller.createdAt).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    seller.isActive 
                      ? 'bg-green-100 text-green-700' 
                      : 'bg-red-100 text-red-700'
                  }`}>
                    {seller.isActive ? 'Ativo' : 'Inativo'}
                  </span>
                  {seller.isActive && (
                    <button
                      onClick={() => handleDeactivate(seller._id)}
                      className="text-red-600 hover:text-red-800 px-3 py-1 rounded hover:bg-red-50 transition-colors"
                    >
                      Desativar
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="text-6xl mb-4">👥</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">Nenhum vendedor cadastrado</h3>
            <p className="text-gray-600">Adicione vendedores para começar</p>
          </div>
        )}
      </div>

      {/* Estatísticas dos Vendedores */}
      {sellers && sellers.length > 0 && (
        <div className="bg-white border rounded-lg p-6 shadow-sm">
          <h3 className="font-semibold text-gray-800 mb-4">📊 Estatísticas</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Total de Vendedores</p>
              <p className="text-2xl font-bold text-blue-600">{sellers.length}</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Vendedores Ativos</p>
              <p className="text-2xl font-bold text-green-600">
                {sellers.filter(s => s.isActive).length}
              </p>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Vendedores Inativos</p>
              <p className="text-2xl font-bold text-orange-600">
                {sellers.filter(s => !s.isActive).length}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
