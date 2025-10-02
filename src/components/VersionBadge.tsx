import { APP_VERSION, LAST_UPDATE } from '../version';
import { useState } from 'react';

export function VersionBadge() {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <div className="fixed bottom-4 right-4 z-40">
      {/* Badge Principal */}
      <div 
        className="bg-gradient-to-r from-[#E31E24] to-[#FFC107] text-white px-4 py-2 rounded-full shadow-lg cursor-pointer hover:scale-110 transition-transform"
        onClick={() => setShowDetails(!showDetails)}
      >
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold">🍿 PLOC</span>
          <span className="text-sm font-bold">v{APP_VERSION}</span>
        </div>
      </div>

      {/* Detalhes Expandidos */}
      {showDetails && (
        <div className="absolute bottom-full right-0 mb-2 bg-white dark:bg-gray-800 rounded-lg shadow-2xl p-4 min-w-[250px] border-2 border-[#E31E24] animate-slide-up">
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2 pb-2 border-b border-gray-200 dark:border-gray-700">
              <span className="text-2xl">🍿</span>
              <div>
                <div className="font-bold text-gray-900 dark:text-white">PLOC App</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">Rei da Pipoca</div>
              </div>
            </div>
            
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">Versão:</span>
                <span className="font-bold text-[#E31E24]">v{APP_VERSION}</span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">Atualização:</span>
                <span className="font-semibold text-gray-900 dark:text-white text-xs">{LAST_UPDATE}</span>
              </div>
              
              <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
                <div className="text-xs text-gray-500 dark:text-gray-400 space-y-1">
                  <div>✅ Unidades Personalizadas</div>
                  <div>✅ Desconto Automático</div>
                  <div>✅ Sistema de Aprovação</div>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowDetails(false)}
              className="w-full mt-2 px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded text-xs hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            >
              Fechar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
