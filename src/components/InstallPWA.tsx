import { useState, useEffect } from 'react';

export function InstallPWA() {
  const [showBanner, setShowBanner] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const isInstalled = window.matchMedia('(display-mode: standalone)').matches;
    if (isInstalled) return;

    const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    setIsIOS(iOS);

    if (iOS) {
      const dismissed = localStorage.getItem('pwa-dismissed');
      if (!dismissed) {
        setShowBanner(true);
      }
    }
  }, []);

  if (!showBanner) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-red-500 via-orange-500 to-yellow-400 text-white shadow-2xl p-4">
      <div className="container mx-auto flex items-start justify-between gap-4">
        <div className="flex-1">
          <p className="font-bold text-lg mb-2">📱 Instale o App PLOC!</p>
          {isIOS ? (
            <div className="text-sm space-y-1">
              <p>1. Toque no botão <strong>Compartilhar</strong> (□↑)</p>
              <p>2. Role e selecione <strong>"Adicionar à Tela de Início"</strong></p>
              <p>3. Toque em <strong>"Adicionar"</strong></p>
            </div>
          ) : (
            <p className="text-sm">Clique em Instalar para adicionar à tela inicial</p>
          )}
        </div>
        <button
          onClick={() => {
            setShowBanner(false);
            localStorage.setItem('pwa-dismissed', 'true');
          }}
          className="px-3 py-1 bg-white/20 rounded hover:bg-white/30"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
