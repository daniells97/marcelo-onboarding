import React from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { ASSISTANT_ENABLED, getLocationId, portalPath } from './lib/location';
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
  // El asistente depende de un flujo de n8n apagado: solo se monta si está habilitado.
  ...(ASSISTANT_ENABLED ? { asistente: AsistentePage } : {}),
};

export default function App() {
  const { page = 'home', locationId } = useParams<{ page?: string; locationId?: string }>();
  const loc = getLocationId();
  // Corre para toda ruta bajo /:locationId — incluida la navegación directa
  // por hash a /gmail, /whatsapp, /redes, /dominio y /formulario — porque
  // App es el único componente montado en ambos patrones de ruta.
  const { isLoading, blocked } = useOnboardingLoad();

  if (isLoading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 fade-in">
          <img src="/assets/marcelo-logo.png" alt="" className="w-16 h-16 object-contain animate-pulse" />
          <div className="text-xs uppercase tracking-[0.2em] text-paper-300/70">Cargando tu onboarding…</div>
        </div>
      </div>
    );
  }

  // El #/<loc> debe coincidir con ?loc= (evita mezclar datos de dos subcuentas).
  if (loc && locationId !== loc) return <Navigate to={portalPath(loc, page === 'home' ? undefined : page)} replace />;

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
