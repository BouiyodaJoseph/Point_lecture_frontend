"use client";

import { useState, useEffect, useCallback } from "react";
import { Eye, Scan } from "lucide-react";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { PeriodSelector } from "@/components/dashboard/period-selector";
import { ThemesChart } from "@/components/dashboard/themes-chart";
import { PublishersChart } from "@/components/dashboard/publishers-chart";
import { dashboardService } from "@/services/dashboard";
import type { DashboardData } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { ToastComponent } from "@/components/ui/toast";
import { useAuthStore } from "@/store/auth";

export default function DashboardPage() {
  const [period, setPeriod] = useState("7d");
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toasts, toast, removeToast } = useToast();

  const currentEstablishmentId = useAuthStore((state) => state.currentEstablishmentId);

  const fetchDashboardData = useCallback(async () => {
    if (!currentEstablishmentId) {
      setIsLoading(false);
      setData(null); // S'assurer que les anciennes données sont effacées
      return;
    }

    setIsLoading(true);
    try {
      const dashboardData = await dashboardService.getDashboardData(currentEstablishmentId, period);
      setData(dashboardData);
    } catch (error: any) {
      console.error("Dashboard data fetch error:", error);
      toast.error(error.message || "Erreur lors du chargement des données");
      setData(null);
    } finally {
      setIsLoading(false);
    }
  }, [currentEstablishmentId, period, toast]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const handlePeriodChange = (newPeriod: string) => {
    setPeriod(newPeriod);
  };

  // =======================================================
  // ==                CORRECTIONS ICI                    ==
  // =======================================================
  
  // Transformation des données pour les graphiques.
  // Vos composants attendent `{ name, count }`, le backend envoie `{ name, value }`.
  // On fait la conversion ici.
  const themeChartData = data?.topCategories.map(item => ({
    name: item.name,
    count: item.value,
  })) || [];

  const publisherChartData = data?.topPublishers.map(item => ({
    name: item.name,
    count: item.value,
  })) || [];
  
  // =======================================================


  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Vue d'ensemble</h2>
            <p className="text-muted-foreground">Analysez les performances de votre point de lecture</p>
          </div>
          <PeriodSelector value={period} onChange={handlePeriodChange} disabled={isLoading} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <KpiCard
            title="Total des Scans"
            value={data?.totalScans ?? 0} // Utiliser ?? 0 pour être sûr d'avoir un nombre
            icon={Scan}
            isLoading={isLoading}
            changePercentage={data?.totalScansChange}
          />
          <KpiCard
            title="Total des Lectures"
            value={data?.totalReadings ?? 0} // 'totalReadings' correspond au DTO backend
            icon={Eye}
            isLoading={isLoading}
            changePercentage={data?.totalReadsChange}
          />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* On passe les données transformées aux graphiques */}
          <ThemesChart data={themeChartData} isLoading={isLoading} />
          <PublishersChart data={publisherChartData} isLoading={isLoading} />
        </div>
      </div>

      <div className="fixed top-4 right-4 z-50 space-y-2">
        {toasts.map((toast) => (
          <ToastComponent key={toast.id} {...toast} onClose={removeToast} />
        ))}
      </div>
    </>
  );
}