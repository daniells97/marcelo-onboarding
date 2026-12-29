const clean = (raw: string) => {
  const v = raw.trim().replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, "");
  return /^[A-Za-z0-9]{10,40}$/.test(v) ? v : null;
};

/**
 * ID de la subcuenta, tomado SOLO del enlace: ?loc=<id> o, en enlaces viejos, #/<id>.
 * Antes había una subcuenta por defecto: un enlace sin ?loc= guardaba los datos
 * del cliente en la cuenta de otra persona.
 */
export function getLocationId(): string | null {
  if (typeof window === "undefined") return null;
  const fromQuery = clean(new URLSearchParams(window.location.search).get("loc") ?? "");
  if (fromQuery) return fromQuery;
  return clean(window.location.hash.replace(/^#\/?/, "").split(/[/?]/)[0] ?? "");
}

/** Enlace interno a una página del portal. */
export const portalPath = (loc: string, page?: string) => (page ? `/${loc}/${page}` : `/${loc}`);

export const CRM_BASE = import.meta.env.VITE_CRM_URL || "https://app.marcelocrm.com";
export const SUPPORT_WHATSAPP = import.meta.env.VITE_SUPPORT_WHATSAPP || "";
export const supportUrl = SUPPORT_WHATSAPP ? `https://wa.me/${SUPPORT_WHATSAPP.replace(/\D/g, "")}` : "";
export const ASSISTANT_ENABLED = import.meta.env.VITE_ASSISTANT_ENABLED === "true";
