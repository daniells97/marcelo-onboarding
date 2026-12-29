const REQ = ['empresa', 'rubro', 'producto', 'publico', 'tono', 'telefono', 'email', 'resultado', 'cta', 'cal_nombre'];
const URL_FIELDS = ['web', 'meet'];
const PHONE_FIELDS = ['telefono', 'whats'];

const digits = (s: string) => s.replace(/\D/g, '');

/** Limpia el valor al salir del campo (espacios, https://, @, mayúsculas del correo). */
export function normalizeField(k: string, v: unknown): unknown {
  if (typeof v !== 'string') return v;
  let s = v.replace(/\s+/g, ' ').trim();
  if (!s) return '';
  if (k === 'email') s = s.toLowerCase().replace(/\s/g, '');
  if (URL_FIELDS.includes(k) && !/^https?:\/\//i.test(s) && /\.[a-z]{2,}/i.test(s)) s = `https://${s.replace(/^\/+/, '')}`;
  if (k === 'instagram') {
    const m = s.match(/instagram\.com\/([A-Za-z0-9._]+)/i);
    s = m ? `@${m[1]}` : s.startsWith('@') ? s : `@${s}`;
  }
  if (k === 'primary' || k === 'secondary') s = s.startsWith('#') ? s.toUpperCase() : `#${s.toUpperCase()}`;
  return s;
}

export function validate(k: string, v: unknown): string | null {
  const s = (v ?? '').toString().trim();
  if (REQ.includes(k) && !s) return 'Este campo es obligatorio';
  if (!s) return null;
  if (k === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s)) return 'Formato de correo inválido';
  if (PHONE_FIELDS.includes(k)) {
    const n = digits(s).length;
    if (n < 7) return 'Número demasiado corto';
    if (n > 15) return 'Número demasiado largo';
    if (/[^\d\s()+.-]/.test(s)) return 'Usa solo números, espacios y +';
  }
  if (URL_FIELDS.includes(k)) {
    try {
      const u = new URL(s);
      if (!/^https?:$/.test(u.protocol) || !u.hostname.includes('.')) return 'Escribe un enlace válido (https://…)';
    } catch { return 'Escribe un enlace válido (https://…)'; }
  }
  if (k === 'instagram' && !/^@?[A-Za-z0-9._]{1,30}$/.test(s)) return 'Usuario de Instagram inválido';
  if ((k === 'primary' || k === 'secondary') && !/^#[0-9A-Fa-f]{6}$/.test(s)) return 'Color inválido';
  if (['producto', 'publico', 'resultado'].includes(k) && s.length < 10) return 'Cuéntanos un poco más (mín. 10 caracteres)';
  return null;
}
