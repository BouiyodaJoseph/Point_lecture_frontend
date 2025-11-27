"use client";
import { useEffect, useRef } from 'react';
import { Html5QrcodeScanner, Html5QrcodeScannerState } from 'html5-qrcode';

interface QrScannerProps {
  onScanSuccess: (decodedText: string) => void;
  onScanFailure: (error: string) => void;
}

export function QrScanner({ onScanSuccess, onScanFailure }: QrScannerProps) {
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  useEffect(() => {
    // Initialiser le scanner une seule fois au montage du composant
    if (!scannerRef.current) {
        const scanner = new Html5QrcodeScanner(
            'qr-reader', // L'ID de l'élément div où le scanner sera rendu
            { 
                fps: 10, 
                qrbox: { width: 250, height: 250 }, // La boîte de scan
                rememberLastUsedCamera: true,
            },
            false // verbose
        );
        
        scanner.render(onScanSuccess, onScanFailure);
        scannerRef.current = scanner;
    }

    // Nettoyer le scanner quand le composant est démonté
    return () => {
      if (scannerRef.current && scannerRef.current.getState() === Html5QrcodeScannerState.SCANNING) {
        scannerRef.current.clear().catch(err => console.error("Échec du nettoyage du scanner", err));
      }
    };
  }, [onScanSuccess, onScanFailure]);

  return <div id="qr-reader" className="w-full"></div>;
}