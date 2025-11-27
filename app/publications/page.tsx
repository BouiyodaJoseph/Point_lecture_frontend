"use client";

import { useEffect, useState, useCallback } from "react";
import { partnerService } from "@/services/partner";
import type { MySubscriptionDto } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Newspaper, CalendarOff, Tag } from "lucide-react";

export default function PublicationsPage() {
  const [subscriptions, setSubscriptions] = useState<MySubscriptionDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await partnerService.getMyActiveSubscriptions();
      setSubscriptions(data);
    } catch (error: any) {
      toast.error(error.message || "Erreur lors du chargement de vos abonnements.");
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Mes Abonnements Actifs</h2>
        <p className="text-muted-foreground">Voici la liste des packs auxquels vous êtes abonné et les publications incluses.</p>
      </div>
      
      {isLoading ? (
        // Squelette de chargement
        <div className="space-y-4">
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      ) : subscriptions.length > 0 ? (
        // Affichage des cartes d'abonnement
        <div className="space-y-4">
          {subscriptions.map(sub => (
            <div key={sub.packId} className="bg-card border border-border rounded-lg p-6">
              <div className="flex justify-between items-start">
                <h3 className="text-xl font-semibold text-foreground">{sub.packName}</h3>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CalendarOff className="h-4 w-4" />
                  <span>Expire le {new Date(sub.endDate).toLocaleDateString('fr-FR')}</span>
                </div>
              </div>
              <p className="text-muted-foreground mt-4 mb-4">
                Cet abonnement vous donne accès aux {sub.publicationTitles.length} publications suivantes :
              </p>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                {sub.publicationTitles.map(title => (
                  <div key={title} className="flex items-center gap-2 text-sm bg-background p-2 rounded-md">
                    <Tag className="h-3 w-3 text-lime-500" />
                    <span className="truncate">{title}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        // État vide
        <div className="text-center py-16 bg-card border border-border rounded-lg">
          <Newspaper className="mx-auto h-12 w-12 text-muted-foreground opacity-50" />
          <h3 className="mt-4 text-lg font-semibold text-foreground">Aucun abonnement actif</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Contactez votre administrateur pour souscrire à un pack de publications.
          </p>
        </div>
      )}
    </div>
  );
}