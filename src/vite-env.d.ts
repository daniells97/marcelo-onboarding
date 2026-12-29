/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base de los webhooks de n8n, p. ej. https://n8n.dimetrics.com.co/webhook */
  readonly VITE_N8N_BASE_URL: string;
  /** CRM marca blanca (por defecto https://app.marcelocrm.com) */
  readonly VITE_CRM_URL?: string;
  /** WhatsApp de soporte con indicativo; vacío = se ocultan los enlaces de soporte */
  readonly VITE_SUPPORT_WHATSAPP?: string;
  /** "true" para mostrar el asistente IA (su flujo de n8n está apagado) */
  readonly VITE_ASSISTANT_ENABLED?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
