import React, { useState } from 'react';
import { Card } from '../ui/Card';
import { Btn } from '../ui/Btn';
import { IconArrowRight, IconChevDown } from '../ui/icons';
import { api, ApiError } from '../../lib/api';
import { CRM_BASE, supportUrl } from '../../lib/location';

const RECORDAR = 'onboarding:ultimo-loc';

/** Acepta el ID solo o cualquier enlace del CRM que lo contenga (…/location/<ID>/…). */
export function extraerId(texto: string): string | null {
  const t = texto.trim();
  const enUrl = t.match(/location\/([A-Za-z0-9]{10,40})/) || t.match(/[?&]loc=([A-Za-z0-9]{10,40})/);
  if (enUrl) return enUrl[1];
  const solo = t.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, '');
  return /^[A-Za-z0-9]{10,40}$/.test(solo) ? solo : null;
}

/** Pantalla para quien entra a onboarding.marcelocrm.com sin el ID de su cuenta en el enlace. */
export function IngresarCuenta() {
  const [valor, setValor] = useState(() => localStorage.getItem(RECORDAR) ?? '');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const [ayuda, setAyuda] = useState(true);

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = extraerId(valor);
    if (!id) {
      setError('Eso no parece un ID de cuenta. Es un código de unas 20 letras y números, por ejemplo aB12cD34eF56gH78iJ90.');
      return;
    }
    setError('');
    setCargando(true);
    try {
      await api.load(id);
    } catch (err) {
      const estado = err instanceof ApiError ? (err.body as { estado?: string } | null)?.estado : undefined;
      // Cuentas que existen pero aún no están listas: que el portal muestre su aviso.
      if (estado !== 'snapshot_pendiente' && estado !== 'cuenta_inactiva' && estado !== 'sin_autorizacion') {
        setCargando(false);
        setError(estado === 'cuenta_no_encontrada'
          ? 'No encontramos una cuenta con ese ID. Revisa que lo hayas copiado completo.'
          : err instanceof Error ? err.message : 'No pudimos comprobar la cuenta. Intenta de nuevo.');
        return;
      }
    }
    localStorage.setItem(RECORDAR, id);
    window.location.href = `${window.location.pathname}?loc=${id}`;
  };

  return (
    <div className="min-h-screen w-full bg-navy-900 flex items-center justify-center p-4 sm:p-6">
      <Card className="w-full max-w-lg p-6 sm:p-10">
        <h1 className="font-serif text-2xl text-navy-900">Abre tu onboarding</h1>
        <p className="mt-2 text-sm text-ink-500 leading-relaxed">
          Escribe el <strong>ID de tu cuenta</strong> de Marcelo CRM para continuar. Solo lo necesitas una vez: después
          puedes guardar el enlace en favoritos.
        </p>

        <form onSubmit={enviar} className="mt-6" noValidate>
          <label htmlFor="loc" className="block text-xs font-medium uppercase tracking-[0.12em] text-ink-500 mb-2">ID de la cuenta</label>
          <input
            id="loc"
            value={valor}
            onChange={(e) => { setValor(e.target.value); setError(''); }}
            placeholder="Pega aquí el ID o el enlace"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            autoFocus
            aria-invalid={!!error}
            aria-describedby={error ? 'loc-error' : undefined}
            className={`w-full h-12 rounded-lg border px-4 font-mono text-[15px] text-navy-900 bg-white outline-none transition-colors focus:border-gold-500 ${error ? 'border-red-400' : 'border-paper-300'}`}
          />
          {error && <p id="loc-error" role="alert" className="mt-2 text-sm text-red-600">{error}</p>}
          <Btn kind="gold" size="md" type="submit" className="mt-4 w-full justify-center" disabled={cargando || !valor.trim()}>
            {cargando ? 'Comprobando…' : <>Continuar <IconArrowRight size={16} /></>}
          </Btn>
        </form>

        <div className="mt-8 border-t border-paper-200 pt-5">
          <button type="button" onClick={() => setAyuda((v) => !v)} aria-expanded={ayuda}
            className="w-full flex items-center justify-between text-left text-sm font-medium text-navy-900">
            ¿Dónde encuentro el ID de mi cuenta?
            <IconChevDown size={16} className={`transition-transform ${ayuda ? 'rotate-180' : ''}`} />
          </button>
          {ayuda && (
            <div className="mt-4 space-y-4 text-sm text-ink-500 leading-relaxed">
              <div>
                <p className="font-medium text-navy-900">Opción 1: en la configuración</p>
                <ol className="mt-1 list-decimal pl-5 space-y-1">
                  <li>Entra a <a className="underline text-navy-900" href={CRM_BASE} target="_blank" rel="noopener noreferrer">tu cuenta de Marcelo CRM</a>.</li>
                  <li>En el menú de la izquierda, abajo, entra a <strong>Configuración</strong> (Settings).</li>
                  <li>Abre <strong>Perfil de la empresa</strong> (Business Profile).</li>
                  <li>Copia el <strong>ID de ubicación</strong> (Location ID) con el botón de copiar y pégalo aquí.</li>
                </ol>
              </div>
              <div>
                <p className="font-medium text-navy-900">Opción 2: copia el enlace</p>
                <p className="mt-1">
                  Con tu cuenta abierta, copia la dirección del navegador y pégala completa aquí. Se ve así:
                </p>
                <p className="mt-2 rounded-md bg-paper-50 px-3 py-2 font-mono text-xs break-all text-ink-500">
                  {CRM_BASE.replace(/^https?:\/\//, '')}/v2/location/<span className="bg-gold-100 text-navy-900 font-semibold">aB12cD34eF56gH78iJ90</span>/dashboard
                </p>
                <p className="mt-1 text-xs">El ID es la parte resaltada. Nosotros la tomamos del enlace.</p>
              </div>
              {supportUrl && (
                <p>¿No lo encuentras? <a className="underline text-navy-900" href={supportUrl} target="_blank" rel="noopener noreferrer">Escríbenos por soporte</a>.</p>
              )}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}

export default IngresarCuenta;
