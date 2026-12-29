import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from './App';
import { AccountBlocked } from './components/shared/AccountBlocked';
import { getLocationId } from './lib/location';
import './index.css';

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1 } } });
const loc = getLocationId();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {loc ? (
      <QueryClientProvider client={queryClient}>
        <HashRouter>
          <Routes>
            <Route path="/:locationId" element={<App />} />
            <Route path="/:locationId/:page" element={<App />} />
            {/* Antes redirigía a una subcuenta de demo (loc_HRZ2042). */}
            <Route path="*" element={<Navigate to={`/${loc}`} replace />} />
          </Routes>
        </HashRouter>
      </QueryClientProvider>
    ) : (
      <AccountBlocked estado="cuenta_no_encontrada" mensaje="Este enlace está incompleto. Ábrelo desde el botón de tu cuenta de Marcelo CRM." />
    )}
  </React.StrictMode>
);
