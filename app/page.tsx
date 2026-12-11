import { createClient } from "@/lib/supabase/server";
import LogoutButton from "@/components/LogoutButton";

export const dynamic = "force-dynamic";

// Página protegida: el middleware ya redirige a /login si no hay sesión
export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <main>
      <h1>🐪 Camel vs Dwarf 🧌</h1>
      <div className="card">
        <p><strong>Email:</strong> {user?.email}</p>
        <p><strong>Nombre:</strong> {user?.user_metadata?.full_name ?? "—"}</p>
        <p><strong>ID Supabase:</strong> {user?.id}</p>
      </div>
      <LogoutButton />
    </main>
  );
}
