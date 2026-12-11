import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Next.js + Supabase Auth",
  description: "Lección: login y registro con Supabase Auth en Next.js",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
