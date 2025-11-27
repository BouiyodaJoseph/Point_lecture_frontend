import apiClient from "./api";
import type { DashboardData } from "@/lib/types";
import { handleApiError } from "@/lib/errors";

// Crée une correspondance entre les valeurs de votre sélecteur de période (ex: "7d")
// et les chaînes de caractères attendues par le backend (ex: "LAST_7_DAYS").
const periodMap: { [key: string]: string } = {
  "7d": "LAST_7_DAYS",
  "30d": "LAST_30_DAYS",
  "90d": "LAST_90_DAYS",
};

/**
 * Le service du Dashboard.
 * Centralise toutes les interactions avec l'API concernant les statistiques.
 */
export const dashboardService = {
  /**
   * Récupère les données agrégées pour le dashboard.
   * @param periodKey La clé de la période sélectionnée (ex: "7d", "30d").
   * @returns Une promesse qui se résout avec les données du dashboard.
   * @throws Une ApiError standardisée en cas d'échec.
   */
  getDashboardData: async (periodKey: string = "7d"): Promise<DashboardData> => {
    try {
      // Traduire la clé de période en valeur pour l'API
      const periodValue = periodMap[periodKey] || "LAST_7_DAYS";
      
      // Appeler l'endpoint /partner/dashboard avec le paramètre 'period'
      const response = await apiClient.get<DashboardData>("/partner/dashboard", {
        params: { period: periodValue },
      });
      
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },
};