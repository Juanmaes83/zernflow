/**
 * Restaurant Studio · Atención 24/7 (fase 3): «Conectar WhatsApp e Instagram» desde Studio.
 * Studio abre /dashboard/conectar?restaurant=<id>&web=<https://origen>&name=<nombre>.
 * Cada restaurante tiene su propio espacio: se reutiliza el suyo, se enlaza el actual si está libre,
 * o se crea uno nuevo. Solo se aceptan webs https (y, si está configurada, de la lista RESTAURANT_WEB_ORIGINS).
 */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface ConnectParams { restaurantId: string; webUrl: string; name: string }

export function parseConnectParams(
  q: URLSearchParams,
  allowedOrigins: string | undefined = process.env.RESTAURANT_WEB_ORIGINS,
): ConnectParams | null {
  const restaurantId = (q.get("restaurant") ?? "").trim().toLowerCase();
  if (!UUID.test(restaurantId)) return null;
  let origin: string;
  try {
    const u = new URL(q.get("web") ?? "");
    if (u.protocol !== "https:" || u.username || u.password) return null;
    origin = u.origin.toLowerCase();
  } catch {
    return null;
  }
  const allow = (allowedOrigins ?? "").split(",").map((s) => s.trim().toLowerCase().replace(/\/+$/, "")).filter(Boolean);
  if (allow.length && !allow.includes(origin)) return null;
  const name = (q.get("name") ?? "").replace(/[\u0000-\u001f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 80) || "Mi restaurante";
  return { restaurantId, webUrl: origin, name };
}

export interface MemberWorkspace { id: string; restaurant_id: string | null }
export type Decision = { action: "use"; id: string } | { action: "link"; id: string } | { action: "create" };

/** El suyo si ya existe; si no, el actual si no tiene restaurante; si no, uno nuevo. */
export function decideWorkspace(list: MemberWorkspace[], restaurantId: string, currentId: string | null): Decision {
  const own = list.find((w) => (w.restaurant_id ?? "").toLowerCase() === restaurantId);
  if (own) return { action: "use", id: own.id };
  const current = list.find((w) => w.id === currentId) ?? (currentId ? undefined : list[0]);
  if (current && !current.restaurant_id) return { action: "link", id: current.id };
  return { action: "create" };
}

/** Vuelta tras entrar: solo a /dashboard/conectar (evita redirecciones a otros sitios). */
export function safeNext(next: string | null | undefined): string {
  const n = String(next ?? "");
  return /^\/dashboard\/conectar\?[^\\]*$/.test(n) && !n.startsWith("//") ? n : "/dashboard";
}

export function slugFor(name: string, restaurantId: string): string {
  const base = name.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "restaurante";
  return `${base}-${restaurantId.slice(0, 8)}`;
}
