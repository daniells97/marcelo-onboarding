/** Cliente de los webhooks de n8n del onboarding (onboarding-load / -save / -process). */
const BASE = (import.meta.env.VITE_N8N_BASE_URL || "https://n8n.dimetrics.com.co/webhook").replace(/\/+$/, "");

/** n8n a veces antepone "=" o devuelve el JSON como texto doblemente codificado. */
function parseN8n(text: string): unknown {
  const t = text.trim().replace(/^=/, "");
  if (!t) return null;
  let v: unknown = JSON.parse(t);
  if (typeof v === "string") v = JSON.parse(v);
  return v;
}

export class ApiError extends Error {
  constructor(message: string, readonly status: number, readonly body: unknown) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(path: string, init?: RequestInit, timeoutMs = 60_000): Promise<T> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`${BASE}/${path}`, { ...init, signal: ctrl.signal, headers: { "Content-Type": "application/json", ...init?.headers } });
    let body: (T & { mensaje?: string }) | null = null;
    try { body = parseN8n(await res.text()) as T & { mensaje?: string }; } catch { body = null; }
    // n8n responde los errores de negocio con HTTP 200 y { ok:false, estado, mensaje }.
    if (!res.ok || (body && (body as { ok?: boolean }).ok === false)) throw new ApiError(body?.mensaje || "No pudimos completar la acción. Intenta de nuevo.", res.status, body);
    return body as T;
  } catch (e) {
    if (e instanceof ApiError) throw e;
    if ((e as Error).name === "AbortError") throw new ApiError("La conexión tardó demasiado. Intenta de nuevo.", 0, null);
    throw new ApiError("Sin conexión. Revisa tu internet e intenta de nuevo.", 0, null);
  } finally {
    clearTimeout(timer);
  }
}

export const api = {
  load: <T>(loc: string) => request<T>(`onboarding-load?loc=${encodeURIComponent(loc)}`),
  save: <T>(body: Record<string, unknown>) => request<T>("onboarding-save", { method: "POST", body: JSON.stringify(body) }),
  process: <T>(body: Record<string, unknown>) => request<T>("onboarding-process", { method: "POST", body: JSON.stringify(body) }, 120_000),
};
