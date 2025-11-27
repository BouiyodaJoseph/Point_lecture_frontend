"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Image from "next/image";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { kioskService } from "@/services/kiosk";
import type { AccessPointResponse } from "@/lib/types";

function KioskDisplay() {
  // --- HOOKS ---
  const params = useParams();
  const searchParams = useSearchParams();
  const establishmentId = params.establishmentId as string;
  const apiKey = searchParams.get('apiKey');

  // --- ÉTATS ---
  const [accessPoint, setAccessPoint] = useState<AccessPointResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  // --- LOGIQUE DE RÉCUPÉRATION DES DONNÉES ---
  const fetchAccessPoint = useCallback(async () => {
    if (!apiKey) {
        setError("Configuration invalide : Clé API manquante.");
        return;
    }

    try {
      const data = await kioskService.refreshAccessPoint(apiKey);
      setAccessPoint(data);
      setError(null); // Réinitialiser l'erreur en cas de succès
    } catch (err: any) {
      setError(err.message || "Erreur de connexion au serveur. Nouvelle tentative en cours...");
    }
  }, [apiKey]);

  // Effet pour gérer le rafraîchissement périodique
  useEffect(() => {
    // Ne rien faire si la clé API n'est pas présente.
    if (!apiKey) return;

    fetchAccessPoint(); // Premier appel immédiat

    // Mettre en place un intervalle pour rafraîchir toutes les 60 secondes
    const intervalId = setInterval(fetchAccessPoint, 60 * 1000);

    // Nettoyer l'intervalle lorsque le composant est retiré de l'écran
    return () => clearInterval(intervalId);
  }, [apiKey, fetchAccessPoint]);

  // --- AFFICHAGE (JSX) ---
  return (
    <main className="flex h-screen w-screen flex-col items-center justify-center bg-gray-900 text-white p-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold">Votre Presse Numérique Offerte</h1>
        <p className="mt-2 text-lg text-gray-400">Scannez le code QR avec votre téléphone pour commencer la lecture</p>
      </div>

      <div className="mt-10 aspect-square w-full max-w-sm rounded-lg bg-white p-6 flex items-center justify-center shadow-2xl">
        {error ? (
          <p className="text-red-500 text-center font-semibold">{error}</p>
        ) : !accessPoint ? (
          <LoadingSpinner size="lg" />
        ) : (
          <Image
            src={`data:image/png;base64,${accessPoint.qrCodeImage}`}
            alt="QR Code d'accès à eKiosque"
            width={400}
            height={400}
            priority
          />
        )}
      </div>

      <div className="mt-10 text-center">
        <p className="text-gray-400">Ou entrez le code sur</p>
        <p className="text-2xl font-bold text-lime-400 tracking-widest">ekiosque.com/go</p>
        
        {/* ======================================================= */}
        {/* ==                 CORRECTION ICI                    == */}
        {/* ======================================================= */}
        <div className="mt-4 text-5xl font-mono tracking-widest bg-gray-800 px-6 py-3 rounded-lg h-[68px] flex items-center justify-center min-w-[300px]">
          {accessPoint?.sixDigitCode ? (
            <span>
              {accessPoint.sixDigitCode.substring(0,3)}-{accessPoint.sixDigitCode.substring(3,6)}
            </span>
          ) : (
            <span className="text-gray-600 animate-pulse">•••-•••</span>
          )}
        </div>
        {/* ======================================================= */}
      </div>
    </main>
  );
}

// Composant "Wrapper" pour utiliser Suspense, requis par useSearchParams
export default function KioskPage() {
    return (
        <Suspense fallback={<div className="flex h-screen w-screen items-center justify-center bg-gray-900"><LoadingSpinner size="lg" /></div>}>
            <KioskDisplay />
        </Suspense>
    )
}