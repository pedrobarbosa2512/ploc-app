import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignInForm } from "./SignInForm";
import { SignOutButton } from "./SignOutButton";
import { Toaster } from "sonner";
import { Dashboard } from "./components/Dashboard";
import { RoleSetup } from "./components/RoleSetup";
import { InstallPWA } from "./components/InstallPWA";
import { VersionBadge } from "./components/VersionBadge";
import { useTheme } from "./contexts/ThemeContext";

export default function App() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className={`min-h-screen flex flex-col ${theme === 'dark' ? 'bg-gray-900' : 'bg-gradient-to-br from-yellow-50 to-orange-50'}`}>
      <header className={`sticky top-0 z-10 ${theme === 'dark' ? 'bg-gray-800/90' : 'bg-white/90'} backdrop-blur-sm h-16 flex justify-between items-center border-b shadow-sm px-4`}>
        <div className="flex items-center gap-3">
          <div className="text-3xl">🍿</div>
          <h2 className={`text-xl font-bold ${theme === 'dark' ? 'text-orange-400' : 'text-orange-600'}`}>Rei da Pipoca</h2>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={toggleTheme}
            className={`p-2 rounded-lg ${theme === 'dark' ? 'bg-gray-700 text-yellow-400' : 'bg-gray-100 text-gray-700'} hover:opacity-80 transition-opacity`}
            title={theme === 'dark' ? 'Modo Claro' : 'Modo Escuro'}
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <Authenticated>
            <SignOutButton />
          </Authenticated>
        </div>
      </header>
      <main className="flex-1 p-4">
        <Content />
      </main>
      <InstallPWA />
      <VersionBadge />
      <Toaster />
    </div>
  );
}

function Content() {
  const loggedInUser = useQuery(api.auth.loggedInUser);
  const userProfile = useQuery(api.userProfiles.getMyProfile);
  const { theme } = useTheme();

  if (loggedInUser === undefined || userProfile === undefined) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <Authenticated>
        {!userProfile ? <RoleSetup /> : <Dashboard />}
      </Authenticated>
      
      <Unauthenticated>
        <div className="flex flex-col items-center justify-center min-h-[500px] text-center">
          <div className="text-8xl mb-6">🍿</div>
          <h1 className={`text-4xl font-bold ${theme === 'dark' ? 'text-orange-400' : 'text-orange-600'} mb-4`}>
            Bem-vindo ao Rei da Pipoca!
          </h1>
          <p className={`text-xl ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'} mb-8 max-w-md`}>
            Gerencie suas vendas, estoque e lucros de forma simples e rápida
          </p>
          <div className="w-full max-w-md">
            <SignInForm />
          </div>
        </div>
      </Unauthenticated>
    </div>
  );
}
