import { createClient } from "@/lib/supabase/client";

const API = process.env.NEXT_PUBLIC_API_BASE_URL;

/**
 * Llama al backend Spring Boot enviando el access_token de Supabase.
 * El backend valida ese JWT con SUPABASE_JWT_SECRET.
 */
export async function apiFetch(path: string, options: RequestInit = {}) {
  const supabase = createClient();
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;

  if (!token) throw new Error("La sesión de Supabase no está activa");

  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
      Authorization: `Bearer ${token}`,
    },
  });

  if (res.status === 401) {
    await supabase.auth.signOut();
    throw new Error("La sesión expiró");
  }
  if (!res.ok) throw await res.json();
  return res.status === 204 ? null : res.json();
}

/**
 * Crea (o recupera) el perfil en public.app_users. Es idempotente.
 * El backend asigna el rol VIEWER por defecto.
 */
export const ensureProfile = (fullName: string) =>
  apiFetch("/api/v1/users/me", {
    method: "POST",
    body: JSON.stringify({ fullName }),
  });
