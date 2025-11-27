"use client";
import { useAuthStore } from "@/store/auth";
import { useRouter } from "next/navigation";
import { AlertTriangle, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ImpersonationBanner() {
  const { originalToken, user, exitImpersonation } = useAuthStore();
  const router = useRouter();

  const handleExit = () => {
    exitImpersonation();
    router.push("/admin/dashboard");
  };

  // Ne rien afficher si on n'est pas en mode impersonation
  if (!originalToken) {
    return null;
  }

  return (
    <div className="bg-yellow-500 text-yellow-900 px-4 py-2 text-sm font-semibold flex items-center justify-center gap-4 sticky top-0 z-50">
      <AlertTriangle className="h-5 w-5" />
      <span>Vous naviguez en tant que <strong>{user?.name || "Partenaire"}</strong>.</span>
      <Button variant="ghost" size="sm" onClick={handleExit} className="hover:bg-yellow-400">
        <LogOut className="h-4 w-4 mr-2" />
        Quitter le mode impersonation
      </Button>
    </div>
  );
}