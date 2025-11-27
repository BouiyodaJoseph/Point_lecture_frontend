import type React from "react";
import { Inter } from "next/font/google";
import "./globals.css";
import { ErrorBoundary } from "@/components/ui/error-boundary";
// =======================================================
// ==                 CORRECTION ICI                    ==
// =======================================================
// 1. Importer notre nouveau composant de bannière.
import { ImpersonationBanner } from "@/components/auth/ImpersonationBanner";
// =======================================================

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "eKiosque Partenaires",
  description: "Plateforme de gestion pour partenaires eKiosque",
  generator: "v0.app",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className={`${inter.className} antialiased dark`}>
      <body>
        {/*
          Le composant ErrorBoundary est excellent pour la robustesse.
          Nous plaçons la bannière en dehors pour qu'elle continue de
          s'afficher même si le reste de la page a une erreur de rendu.
        */}
        
        {/* ======================================================= */}
        {/* ==                 CORRECTION ICI                    == */}
        {/* ======================================================= */}
        {/* 2. Ajouter le composant de bannière au-dessus du contenu principal. */}
        <ImpersonationBanner />
        {/* ======================================================= */}

        <ErrorBoundary>{children}</ErrorBoundary>
      </body>
    </html>
  );
}