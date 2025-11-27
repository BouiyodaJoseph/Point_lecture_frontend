import apiClient from "./api";
// CORRECTION : Importer les types nécessaires
import type { AccessPointResponse, ValidateCodeResponse } from "@/lib/types";
import { handleApiError } from "@/lib/errors";

/**
 * Service pour toutes les opérations API liées au point de lecture (Kiosque).
 * Ces appels sont généralement non authentifiés (sauf pour le refresh qui utilise une clé API).
 */
export const kioskService = {
  /**
   * Récupère un nouveau QR code et code à 6 chiffres depuis le backend.
   * @param apiKey La clé API de l'établissement.
   * @returns Une promesse qui se résout avec les données du point d'accès.
   */
  refreshAccessPoint: async (apiKey: string): Promise<AccessPointResponse> => {
    try {
      const response = await apiClient.post<AccessPointResponse>(
        "/public/kiosk/refresh-access-point", 
        {},
        { headers: { 'X-API-Key': apiKey } }
      );
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  // =======================================================
  // ==           CORRECTION : NOUVELLE MÉTHODE           ==
  // =======================================================
  /**
   * Valide un code à 6 chiffres entré par l'utilisateur.
   * @param code Le code à 6 chiffres.
   * @returns Une promesse qui se résout avec la réponse de validation, contenant l'URL de redirection.
   */
  validateSixDigitCode: async (code: string): Promise<ValidateCodeResponse> => {
    try {
      const response = await apiClient.post<ValidateCodeResponse>("/public/session/validate-code", { code });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },
};