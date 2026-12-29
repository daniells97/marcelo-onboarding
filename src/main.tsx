import React, { Suspense, lazy } from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from './App';
import { getLocationId } from './lib/location';
import { FondoInteractivo } from './components/shared/FondoInteractivo';
import './index.css';

// Solo quien entra sin ID descarga esta pantalla (y framer-motion).
const IngresarCuenta = lazy(() => import('./components/shared/IngresarCuenta'));

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1 } } });
const loc = getLocationId();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {loc ? (
      <div className="tema-oscuro relative isolate min-h-screen text-paper-50">
      <FondoInteractivo />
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
      </div>
    ) : (
      <Suspense fallback={<div className="min-h-screen bg-navy-950" />}><IngresarCuenta /></Suspense>
    )}
  </React.StrictMode>
);
