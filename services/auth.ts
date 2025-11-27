import apiClient from "./api";
import type { LoginCredentials, LoginResponse, ImpersonateRequest } from "@/lib/types";
import { handleApiError } from "@/lib/errors";

// ===================================================================
// SERVICE D'AUTHENTIFICATION POUR LES PARTENAIRES
// ===================================================================
export const authService = {
  /**
   * Appelle l'endpoint de login du backend.
   * @param credentials L'email et le mot de passe de l'utilisateur.
   * @returns Une promesse qui se résout avec la réponse de l'API (contenant le token).
   */
  login: async (credentials: LoginCredentials): Promise<LoginResponse> => {
    try {
      const response = await apiClient.post<LoginResponse>("/partner/auth/login", credentials);
      return response.data;
    } catch (error) {
      // CORRECTION : Utiliser notre gestionnaire d'erreurs standardisé
      // pour que toutes les erreurs API aient le même format.
      throw handleApiError(error);
    }
  },

  /**
   * Appelle l'endpoint de déconnexion (fonctionnalité future).
   */
  logout: async (): Promise<void> => {
    try {
      // Pour l'instant, on ne fait rien côté serveur.
      console.log("Logout request sent to server.");
    } catch (error) {
      console.error("Erreur lors de la déconnexion côté serveur:", error);
    }
  },
};


// ===================================================================
// SERVICE D'AUTHENTIFICATION POUR LES ADMINS (Nouveau)
// ===================================================================
export const adminAuthService = {
  /**
   * Demande au backend de générer un token d'impersonation pour un utilisateur cible.
   * @param userId L'ID de l'utilisateur partenaire à impersonner.
   * @returns Une promesse qui se résout avec un nouveau token JWT (celui de l'utilisateur cible).
   */
  impersonate: async (userId: string): Promise<LoginResponse> => {
    try {
      const requestData: ImpersonateRequest = { userId };
      // Appelle le nouvel endpoint POST /api/v1/admin/auth/impersonate
      const response = await apiClient.post<LoginResponse>("/admin/auth/impersonate", requestData);
      return response.data;
    } catch (error) {
      // Relancer l'erreur pour que le store puisse l'attraper et la notifier.
      throw handleApiError(error);
    }
  },
 
};

