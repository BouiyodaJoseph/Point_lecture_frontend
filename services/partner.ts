import apiClient from "./api";
// CORRECTION : Importer tous les types nécessaires
import type { 
    MySubscriptionDto, 
    UserProfile,
    UpdateProfileRequest, 
    ChangePasswordRequest,
    EstablishmentDto,
    GeoValidationRequest,
    GeoValidationResponse,
    ReadingPageDto
} from "@/lib/types";
import { handleApiError } from "@/lib/errors";

/**
 * Service pour toutes les opérations API spécifiques au partenaire connecté,
 * ainsi que les endpoints publics liés au parcours visiteur initié par un partenaire.
 */
export const partnerService = {
  // =======================================================
  // ==          MÉTHODES POUR LE PARCOURS PARTENAIRE       ==
  // =======================================================

  /**
   * Récupère la liste des abonnements actifs pour le partenaire connecté.
   */
  getMyActiveSubscriptions: async (): Promise<MySubscriptionDto[]> => {
    try {
      const response = await apiClient.get<MySubscriptionDto[]>("/partner/subscriptions/my-active");
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  /**
   * Récupère la liste des établissements appartenant au partenaire connecté.
   */
  getMyEstablishments: async (): Promise<EstablishmentDto[]> => {
    try {
      const response = await apiClient.get<EstablishmentDto[]>("/partner/establishments/my-list");
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  /**
   * Récupère les informations du profil du partenaire connecté.
   */
  getProfile: async (): Promise<UserProfile> => {
    try {
      const response = await apiClient.get<UserProfile>("/partner/profile/me");
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  /**
   * Met à jour les informations du profil du partenaire connecté.
   */
  updateProfile: async (data: UpdateProfileRequest): Promise<UserProfile> => {
    try {
      const response = await apiClient.put<UserProfile>("/partner/profile/me", data);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  /**
   * Change le mot de passe du partenaire connecté.
   */
  changePassword: async (data: ChangePasswordRequest): Promise<void> => {
    try {
      await apiClient.post("/partner/profile/change-password", data);
    } catch (error) {
      throw handleApiError(error);
    }
  },

  // =======================================================
  // ==     CORRECTION : MÉTHODES POUR LE PARCOURS VISITEUR   ==
  // =======================================================

  /**
   * Envoie les coordonnées GPS et le token initial pour validation.
   * Appelle POST /api/v1/public/session/geovalidate
   */
  geoValidate: async (data: GeoValidationRequest): Promise<GeoValidationResponse> => {
    try {
      const response = await apiClient.post<GeoValidationResponse>("/public/session/geovalidate", data);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  /**
   * Récupère les données de la page de lecture en utilisant une session valide.
   * Appelle GET /api/v1/public/reading-page
   */
  getReadingPage: async (sessionId: string): Promise<ReadingPageDto> => {
    try {
      const response = await apiClient.get<ReadingPageDto>("/public/reading-page", {
          params: { session_id: sessionId }
      });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },
};