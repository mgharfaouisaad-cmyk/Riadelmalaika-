import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mio — Compagnon de travail",
  description: "Un espace personnel pour organiser les projets, dossiers, décisions et prochaines actions.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body>{children}</body></html>;
}