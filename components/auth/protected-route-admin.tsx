"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user, rehydrate } = useAuthStore();
  const router = useRouter();
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    rehydrate();
    setIsHydrated(true);
  }, [rehydrate]);

  useEffect(() => {
    if (isHydrated) {
      if (!isAuthenticated) {
        router.push("/login");
      } else if (user?.role !== 'ROLE_ADMIN') {
        // Si l'utilisateur est connecté mais n'est pas un admin, on le renvoie à son propre dashboard
        router.push("/dashboard"); 
      }
    }
  }, [isAuthenticated, user, isHydrated, router]);

  if (!isHydrated || !isAuthenticated || user?.role !== 'ROLE_ADMIN') {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-900">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return <>{children}</>;
}