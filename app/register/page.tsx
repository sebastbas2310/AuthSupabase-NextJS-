"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { ensureProfile } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const supabase = createClient();

  const [form, setForm] = useState({ fullName: "", email: "", password: "", repeat: "" });
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [k]: e.target.value });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);

    if (form.password !== form.repeat) return setError("Las contraseñas no coinciden");
    if (form.password.length < 6) return setError("La contraseña debe tener al menos 6 caracteres");

    setLoading(true);

    // 1) Identidad en Supabase Auth (auth.users)
    const { data, error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        emailRedirectTo: `${location.origin}/auth/callback`,
        // Guardamos el nombre para recuperarlo si hay confirmación por email
        data: { full_name: form.fullName },
      },
    });

    if (error) {
      setLoading(false);
      return setError(
        error.status === 429 ? "Demasiados intentos, espera un momento" : error.message
      );
    }

    // Con confirmación de email activa, signUp no devuelve sesión todavía
    if (!data.session) {
      setLoading(false);
      return setInfo("Revisa tu correo para confirmar la cuenta.");
    }

    // 2) Perfil en el backend Spring Boot (public.app_users, rol VIEWER)
    try {
      await ensureProfile(form.fullName);
      router.replace("/");
      router.refresh();
    } catch (err: any) {
      setError(err?.message ?? "No se pudo crear el perfil en el backend");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      <h1>Create an account</h1>
      <form onSubmit={onSubmit}>
        <input placeholder="Full name" required value={form.fullName} onChange={set("fullName")} />
        <input type="email" placeholder="Email" required value={form.email} onChange={set("email")} />
        <input type="password" placeholder="Password" required value={form.password} onChange={set("password")} />
        <input type="password" placeholder="Repeat password" required value={form.repeat} onChange={set("repeat")} />
        {error && <p className="error">{error}</p>}
        {info && <p className="info">{info}</p>}
        <button disabled={loading}>{loading ? "Creating..." : "Create account"}</button>
        <a href="/login">Ya tengo cuenta</a>
      </form>
    </main>
  );
}
