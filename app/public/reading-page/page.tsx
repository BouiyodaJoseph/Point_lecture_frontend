"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { partnerService } from "@/services/partner";
import type { ReadingPageDto } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import Image from "next/image";

function ReadingPageContent() {
    const searchParams = useSearchParams();
    const sessionId = searchParams.get("session_id");
    const [pageData, setPageData] = useState<ReadingPageDto | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!sessionId) {
            setError("Session d'accès invalide.");
            setIsLoading(false);
            return;
        }

        const fetchData = async () => {
            try {
                const data = await partnerService.getReadingPage(sessionId);
                setPageData(data);
            } catch (err: any) {
                setError(err.message || "Votre session a expiré ou est invalide. Veuillez rescanner le QR code.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, [sessionId]);

    if (error) {
        return <div className="text-center p-10 text-destructive">{error}</div>;
    }
    
    return (
        <div className="container mx-auto p-4 md:p-8">
            {isLoading ? (
                <Skeleton className="h-10 w-1/2 mb-8" />
            ) : (
                <div className="mb-8">
                    <p className="text-muted-foreground">Offert par</p>
                    <h1 className="text-4xl font-bold">{pageData?.establishmentName}</h1>
                </div>
            )}
            
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
                {isLoading ? (
                    [...Array(6)].map((_, i) => <Skeleton key={i} className="aspect-[2/3] w-full" />)
                ) : (
                    pageData?.publications.map(pub => (
                        <Link href={`/public/reader/${pub.id}?session_id=${sessionId}`} key={pub.id} className="group">
                            <div className="aspect-[2/3] bg-card rounded-lg overflow-hidden border border-border group-hover:border-lime-500 transition-all">
                                {/* Simuler une image de couverture */}
                                <Image src={pub.coverImageUrl || "/placeholder-cover.png"} alt={pub.title} width={200} height={300} className="object-cover w-full h-full" />
                            </div>
                            <p className="mt-2 text-sm font-semibold truncate group-hover:text-lime-500">{pub.title}</p>
                        </Link>
                    ))
                )}
            </div>
        </div>
    );
}

export default function PublicReadingPage() {
    return (
        <Suspense>
            <ReadingPageContent />
        </Suspense>
    );
}