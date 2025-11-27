"use client";

import { useSearchParams, useParams } from "next/navigation";
import { useState, Suspense } from "react";
import { Document, Page, pdfjs } from 'react-pdf';

// =======================================================
// ==                 CORRECTION ICI                    ==
// =======================================================
// On retire '/esm' des chemins d'importation.
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
// =======================================================

import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input"; // Assurez-vous que Input est bien importé si vous l'utilisez
import { ChevronLeft, ChevronRight } from "lucide-react";

// --- CONFIGURATION IMPORTANTE ---
// Votre configuration est bonne, mais la version avec unpkg.com est plus robuste
// car elle ne dépend pas de la structure interne de node_modules.
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

/**
 * Le composant principal qui contient la logique du lecteur.
 */
function ReaderContent() {
    const params = useParams();
    const searchParams = useSearchParams();
    const publicationId = params.publicationId as string;
    const sessionId = searchParams.get("session_id");

    const [numPages, setNumPages] = useState<number | null>(null);
    const [pageNumber, setPageNumber] = useState(1);
    const [error, setError] = useState<string | null>(null);

    function onDocumentLoadSuccess({ numPages }: { numPages: number }): void {
        setNumPages(numPages);
    }

    function onDocumentLoadError(error: Error): void {
        console.error("Erreur de chargement du PDF:", error);
        setError("Impossible de charger cette publication. Elle est peut-être indisponible ou votre session a expiré.");
    }

    function goToPreviousPage() {
        setPageNumber(prev => Math.max(1, prev - 1));
    }

    function goToNextPage() {
        if (numPages) {
            setPageNumber(prev => Math.min(numPages, prev + 1));
        }
    }

    if (!publicationId || !sessionId) {
        return <div className="text-center p-10 text-destructive">Paramètres de session ou de publication manquants.</div>;
    }
    
    const pdfUrl = `${process.env.NEXT_PUBLIC_API_URL}/public/publications/${publicationId}/content?session_id=${sessionId}`;

    return (
        <div className="flex flex-col items-center bg-gray-100 dark:bg-gray-900 min-h-screen">
            
            <header className="sticky top-0 z-10 w-full p-2 bg-white dark:bg-gray-800 shadow-md flex items-center justify-center gap-4">
                <Button onClick={goToPreviousPage} disabled={pageNumber <= 1} variant="ghost" size="sm">
                    <ChevronLeft className="h-5 w-5" /> Précédent
                </Button>
                <span>
                    Page <span className="font-bold">{pageNumber}</span> sur <span className="font-bold">{numPages || '...'}</span>
                </span>
                <Button onClick={goToNextPage} disabled={!numPages || pageNumber >= numPages} variant="ghost" size="sm">
                    Suivant <ChevronRight className="h-5 w-5" />
                </Button>
            </header>
            
            <div className="my-4 flex justify-center">
                {error ? (
                    <div className="p-8 text-destructive text-center">{error}</div>
                ) : (
                    <Document 
                        file={pdfUrl} 
                        onLoadSuccess={onDocumentLoadSuccess}
                        onLoadError={onDocumentLoadError}
                        loading={<div className="p-20"><LoadingSpinner size="lg" /></div>}
                    >
                        <Page 
                            pageNumber={pageNumber} 
                            // Rendre la page responsive
                            width={typeof window !== "undefined" ? Math.min(window.innerWidth * 0.9, 800) : undefined} 
                        />
                    </Document>
                )}
            </div>

             <footer className="sticky bottom-0 z-10 w-full p-2 bg-white dark:bg-gray-800 shadow-md flex items-center justify-center gap-4 mt-auto">
                <Button onClick={goToPreviousPage} disabled={pageNumber <= 1} variant="ghost" size="sm">
                    <ChevronLeft className="h-5 w-5" /> Précédent
                </Button>
                <span>
                    Page <span className="font-bold">{pageNumber}</span> sur <span className="font-bold">{numPages || '...'}</span>
                </span>
                <Button onClick={goToNextPage} disabled={!numPages || pageNumber >= numPages} variant="ghost" size="sm">
                    Suivant <ChevronRight className="h-5 w-5" />
                </Button>
            </footer>
        </div>
    );
}

// Composant "Wrapper" pour utiliser Suspense
export default function ReaderPage() {
    return (
        <Suspense fallback={<div className="flex h-screen items-center justify-center"><LoadingSpinner size="lg" /></div>}>
            <ReaderContent />
        </Suspense>
    );
}