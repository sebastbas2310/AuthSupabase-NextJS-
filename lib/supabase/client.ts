import { createBrowserClient } from "@supabase/ssr";

// Cliente para componentes "use client" (formularios, botones, etc.)
export const createClient = () =>
  createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );
