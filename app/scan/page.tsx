"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { QrScanner } from "@/components/scan/QrScanner";
import { ScanLine, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function ScanPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  const handleScanSuccess = (decodedText: string) => {
    // Quand un QR code est scanné avec succès, on a l'URL.
    // On redirige l'utilisateur vers cette URL.
    console.log(`Code scanné avec succès : ${decodedText}`);
    router.push(decodedText);
  };

  const handleScanFailure = (errorMessage: string) => {
    // Cette fonction est souvent appelée en continu, donc on l'ignore
    // sauf pour le débogage. On pourrait l'utiliser pour afficher des erreurs.
    // console.warn(errorMessage);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center p-4">
      <div className="w-full max-w-md text-center">
        <Link href="/go" className="flex items-center gap-2 text-gray-400 hover:text-white mb-6">
          <ArrowLeft className="h-4 w-4" />
          Retour
        </Link>
        
        <ScanLine className="h-16 w-16 mx-auto text-lime-400" />
        <h1 className="text-3xl font-bold mt-4">Scanner le Code QR</h1>
        <p className="text-gray-400 mt-2">
          Placez le code QR à l'intérieur du cadre. La lecture démarrera automatiquement.
        </p>
      </div>

      <div className="mt-8 w-full max-w-sm overflow-hidden rounded-lg">
        {/* Le composant scanner sera rendu ici */}
        <QrScanner
          onScanSuccess={handleScanSuccess}
          onScanFailure={handleScanFailure}
        />
      </div>

      {error && <p className="mt-4 text-red-500">{error}</p>}

      <div className="mt-8 text-center">
        <p className="text-gray-400">Vous ne pouvez pas scanner ?</p>
        <Link href="/go" className="font-semibold text-lime-400 hover:underline">
          Entrez le code manuellement
        </Link>
      </div>
    </div>
  );
}