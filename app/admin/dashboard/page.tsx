"use client";

import { useEffect, useState, useCallback } from "react";
// CORRECTION : S'assurer que l'import est correct
import { adminDashboardService } from "@/services/admin"; 
import type { GlobalStatsDto } from "@/lib/types";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { Users, Building, Scan, Eye } from "lucide-react";
import { useToast } from "@/hooks/use-toast"; // Ajout pour les notifications

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<GlobalStatsDto | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast(); // Hook pour afficher les erreurs

  // CORRECTION : Utiliser useCallback pour la stabilité
  const fetchStats = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await adminDashboardService.getGlobalStats();
      setStats(data);
    } catch (error: any) {
      console.error("Failed to fetch global stats:", error);
      // Afficher une notification d'erreur à l'utilisateur
      toast.error(error.message || "Impossible de charger les statistiques globales.");
    } finally {
      setIsLoading(false);
    }
  }, [toast]); // 'toast' est une dépendance stable grâce à notre correction précédente

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-100">Dashboard de Supervision</h1>
        <p className="mt-2 text-gray-400">Statistiques globales du réseau en temps réel.</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-6">
        <KpiCard
          title="Partenaires Actifs"
          value={stats?.totalPartners ?? 0}
          icon={Users}
          isLoading={isLoading}
          className="bg-gray-800 border-gray-700"
        />
        <KpiCard
          title="Établissements"
          value={stats?.totalEstablishments ?? 0}
          icon={Building}
          isLoading={isLoading}
          className="bg-gray-800 border-gray-700"
        />
        <KpiCard
          title="Scans (dernières 24h)"
          value={stats?.scansLast24h ?? 0}
          icon={Scan}
          isLoading={isLoading}
          className="bg-gray-800 border-gray-700"
        />
        <KpiCard
          title="Lectures (dernières 24h)"
          value={stats?.readingsLast24h ?? 0}
          icon={Eye}
          isLoading={isLoading}
          className="bg-gray-800 border-gray-700"
        />
      </div>
    </div>
  );
}