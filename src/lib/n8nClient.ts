const BASE_URL = import.meta.env.VITE_N8N_BASE_URL as string;

// n8n sometimes wraps the JSON body as a quoted string (double-encoded).
// Parse once, and if the result is still a string, parse again.
function parseN8nBody<T>(text: string): T {
  const clean = text.trim().replace(/^=/, '');
  let parsed: unknown = JSON.parse(clean);
  if (typeof parsed === 'string') {
    parsed = JSON.parse(parsed);
  }
  return parsed as T;
}

async function n8nPost<T>(endpoint: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE_URL}/${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`n8n ${endpoint} respondió ${res.status}: ${text.slice(0, 200)}`);
  }
  return parseN8nBody<T>(text);
}

async function n8nGet<T>(endpoint: string, params: Record<string, string>): Promise<T> {
  const qs = new URLSearchParams(params).toString();
  const res = await fetch(`${BASE_URL}/${endpoint}?${qs}`);
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`n8n ${endpoint} respondió ${res.status}: ${text.slice(0, 200)}`);
  }
  return parseN8nBody<T>(text);
}

export const n8nClient = { post: n8nPost, get: n8nGet };
