"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
// CORRECTION : Importer le service, les types et le spinner
import { kioskService } from "@/services/kiosk";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { AlertCircle } from "lucide-react";

export default function GoPage() {
  // CORRECTION : Ajouter les états pour le chargement et les erreurs
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  // CORRECTION : La fonction devient asynchrone pour gérer l'appel API
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Petite validation pour s'assurer que le code a la bonne longueur
    if (code.length !== 6) {
      setError("Le code doit contenir 6 chiffres.");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      // Appel au service API que nous avons créé
      const response = await kioskService.validateSixDigitCode(code);
      
      // Si l'appel réussit, le backend nous donne l'URL de la prochaine étape (géocheck).
      // On utilise le routeur de Next.js pour y rediriger l'utilisateur.
      window.location.href = response.redirectUrl; // Utiliser une redirection complète pour changer de domaine/port
      
    } catch (err: any) {
      // Si l'appel échoue, on affiche le message d'erreur du backend.
      setError(err.message || "Code invalide ou expiré. Veuillez réessayer.");
    } finally {
      // Quoi qu'il arrive, on arrête l'état de chargement.
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center text-center p-4">
      <div className="max-w-sm w-full">
        <h1 className="text-3xl font-bold">Accès Rapide</h1>
        <p className="text-muted-foreground mt-2">Saisissez le code à 6 chiffres affiché sur l'écran.</p>
        
        <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
          <Input
            value={code}
            // Logique pour n'accepter que les chiffres et limiter à 6 caractères
            onChange={(e) => setCode(e.target.value.replace(/[^0-9]/g, '').substring(0, 6))}
            placeholder="123456"
            className="text-center text-2xl font-mono h-14 tracking-widest"
            disabled={isLoading} // Désactiver le champ pendant le chargement
            maxLength={6}
          />
          
          {/* CORRECTION : Affichage du message d'erreur */}
          {error && (
            <p className="text-sm text-destructive flex items-center justify-center gap-2">
              <AlertCircle className="h-4 w-4" />
              {error}
            </p>
          )}

          <Button type="submit" className="bg-lime-500 hover:bg-lime-600 h-12" disabled={isLoading}>
            {/* CORRECTION : Afficher un spinner pendant le chargement */}
            {isLoading ? <LoadingSpinner /> : "Valider"}
          </Button>
        </form>
      </div>
    </div>
  );
}