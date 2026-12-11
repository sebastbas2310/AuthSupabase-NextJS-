"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { ensureProfile } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setLoading(false);
      return setError(error.message);
    }

    // Crea o recupera el perfil (idempotente). Cubre al usuario que acaba de confirmar su correo.
    try {
      const name = data.user?.user_metadata?.full_name ?? email.split("@")[0];
      await ensureProfile(name);
    } catch {
      // No bloqueamos el login si el backend está dormido o el perfil ya existe
    }

    router.replace("/");
    router.refresh();
  }

  return (
    <main>
      <h1>Sign in</h1>
      <form onSubmit={onSubmit}>
        <input type="email" placeholder="Email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <input type="password" placeholder="Password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p className="error">{error}</p>}
        <button disabled={loading}>{loading ? "Signing in..." : "Sign in"}</button>
        <a href="/register">Crear cuenta</a>
      </form>
    </main>
  );
}
