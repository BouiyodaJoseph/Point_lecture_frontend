"use client";

import type React from "react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  // --- HOOKS ---
  // CORRECTION : On récupère tout ce dont on a besoin depuis le store.
  const { isAuthenticated, rehydrate, fetchEstablishments } = useAuthStore();
  const router = useRouter();
  
  // --- ÉTATS ---
  // Un état pour savoir si Zustand a fini de lire le localStorage.
  const [isHydrated, setIsHydrated] = useState(false);

  // --- LOGIQUE (EFFECTS) ---

  // Effet N°1 : Gérer l'hydratation du store au premier montage du composant.
  useEffect(() => {
    // L'appel à 'rehydrate' déclenche la lecture asynchrone du localStorage.
    // Cette approche est plus explicite que `useAuthStore.persist.rehydrate()`.
    rehydrate();
    setIsHydrated(true);
  }, [rehydrate]); // Ne s'exécute qu'une seule fois.

  // Effet N°2 : Gérer la redirection si l'utilisateur n'est pas authentifié.
  useEffect(() => {
    // On n'agit que si l'hydratation est terminée.
    if (isHydrated && !isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, isHydrated, router]);

  // =======================================================
  // ==                CORRECTION ICI                     ==
  // =======================================================
  // Effet N°3 : Charger les établissements du partenaire une fois qu'il est connecté.
  useEffect(() => {
    // Si l'utilisateur est authentifié et que l'hydratation est terminée...
    if (isHydrated && isAuthenticated) {
      // ... on déclenche l'action pour récupérer la liste de ses établissements.
      fetchEstablishments();
    }
    // La dépendance à 'fetchEstablishments' est stable grâce à l'implémentation du store.
  }, [isAuthenticated, isHydrated, fetchEstablishments]);
  // =======================================================

  // --- AFFICHAGE ---

  // Afficher un loader tant que l'hydratation n'est pas finie ou que l'utilisateur n'est pas authentifié.
  // Cela empêche un "flash" de la page protégée avant la redirection.
  if (!isHydrated || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <LoadingSpinner size="lg" />
          <p className="text-muted-foreground mt-4">Vérification de l'authentification...</p>
        </div>
      </div>
    );
  }

  // Si tout est bon, on affiche le contenu protégé (la page).
  return <>{children}</>;
}