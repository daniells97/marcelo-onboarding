import React from 'react';
import { useParams } from 'react-router-dom';
import { ToastProvider } from './components/ui/Toast';
import { useOnboardingLoad } from './hooks/useOnboardingLoad';
import { AccountBlocked } from './components/shared/AccountBlocked';
import HomePage from './pages/HomePage';
import GmailPage from './pages/GmailPage';
import WhatsPage from './pages/WhatsPage';
import RedesPage from './pages/RedesPage';
import DominioPage from './pages/DominioPage';
import FormularioPage from './pages/FormularioPage';
import AsistentePage from './pages/AsistentePage';

const PAGES: Record<string, React.ComponentType> = {
  gmail:      GmailPage,
  whatsapp:   WhatsPage,
  redes:      RedesPage,
  dominio:    DominioPage,
  formulario: FormularioPage,
  asistente:  AsistentePage,
};

export default function App() {
  const { page = 'home' } = useParams<{ page?: string }>();
  // Corre para toda ruta bajo /:locationId — incluida la navegación directa
  // por hash a /gmail, /whatsapp, /redes, /dominio y /formulario — porque
  // App es el único componente montado en ambos patrones de ruta.
  const { isLoading, blocked } = useOnboardingLoad();

  if (isLoading) {
    return (
      <div className="min-h-screen w-full bg-paper-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="skeleton w-10 h-10 rounded-full" />
          <div className="skeleton h-3 w-36" />
        </div>
      </div>
    );
  }

  if (blocked) {
    return <AccountBlocked estado={blocked.estado} mensaje={blocked.mensaje} />;
  }

  const Page = PAGES[page] ?? HomePage;
  return (
    <ToastProvider>
      <div className="fade-in" key={page}><Page /></div>
    </ToastProvider>
  );
}
