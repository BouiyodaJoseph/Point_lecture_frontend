"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { partnerService } from "@/services/partner"; // On va y ajouter la fonction de géovalidation
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { MapPin, WifiOff, ShieldX } from "lucide-react";

// Le composant principal doit être enveloppé dans <Suspense>
// car il utilise useSearchParams, un hook qui a besoin du Client Rendering.
function GeocheckContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");

  const [status, setStatus] = useState("Vérification de votre position...");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) {
      setError("Token d'accès manquant. Veuillez rescanner le QR code.");
      return;
    }

    // Demander la position GPS
    if (!navigator.geolocation) {
      setError("La géolocalisation n'est pas supportée par votre navigateur.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      // Succès
      async (position) => {
        setStatus("Position obtenue. Validation en cours...");
        try {
          const { latitude, longitude } = position.coords;
          // Appeler notre nouvelle API de géovalidation
          const response = await partnerService.geoValidate({ token, latitude, longitude });
          // Rediriger vers la page de lecture finale
          router.push(response.redirectUrl);
        } catch (err: any) {
          setError(err.message || "Impossible de valider votre position. Vous êtes peut-être trop loin.");
        }
      },
      // Erreur
      (geoError) => {
        switch (geoError.code) {
          case geoError.PERMISSION_DENIED:
            setError("Vous avez refusé l'accès à votre position. Veuillez l'autoriser dans les paramètres de votre navigateur.");
            break;
          case geoError.POSITION_UNAVAILABLE:
            setError("Votre position n'est pas disponible actuellement.");
            break;
          default:
            setError("Une erreur est survenue lors de la récupération de votre position.");
        }
      }
    );

  }, [token, router]);

  const getIcon = () => {
    if (error) return <ShieldX className="h-12 w-12 text-destructive" />;
    return <MapPin className="h-12 w-12 text-lime-500" />;
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center text-center p-4">
      <div className="bg-card border border-border rounded-lg p-8 max-w-sm w-full">
        {getIcon()}
        <h1 className="text-xl font-bold mt-4">Accès au Kiosque Numérique</h1>
        
        {!error ? (
          <div className="mt-4">
            <LoadingSpinner />
            <p className="text-muted-foreground mt-2">{status}</p>
          </div>
        ) : (
          <div className="mt-4 bg-destructive/10 p-4 rounded-md">
            <p className="text-destructive font-semibold">Accès refusé</p>
            <p className="text-sm text-destructive/80 mt-1">{error}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function GeocheckPage() {
    return (
        <Suspense fallback={<LoadingSpinner />}>
            <GeocheckContent />
        </Suspense>
    );
}