import apiClient from "./api";
import type { PublicationPackDto, PackUpdateRequest, PublicationSummaryDto } from "@/lib/types";
import { handleApiError } from "@/lib/errors";

/**
 * Service pour les opérations CRUD de l'admin sur les Packs de Publications.
 */
export const adminPackService = {
  /**
   * Récupère la liste de tous les packs de publications.
   * Appelle GET /api/v1/admin/publication-packs
   */
  getAll: async (): Promise<PublicationPackDto[]> => {
    try {
      const response = await apiClient.get<PublicationPackDto[]>("/admin/publication-packs");
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  /**
   * Crée un nouveau pack de publications.
   * Appelle POST /api/v1/admin/publication-packs
   */
  create: async (data: PackUpdateRequest): Promise<PublicationPackDto> => {
    try {
      const response = await apiClient.post<PublicationPackDto>("/admin/publication-packs", data);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  // =======================================================
  // ==                CORRECTIONS ICI                    ==
  // =======================================================
  
  /**
   * Met à jour un pack de publications existant.
   * Appelle PUT /api/v1/admin/publication-packs/{id}
   */
  update: async (id: string, data: PackUpdateRequest): Promise<PublicationPackDto> => {
    try {
      const response = await apiClient.put<PublicationPackDto>(`/admin/publication-packs/${id}`, data);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  /**
   * Supprime un pack de publications par son ID.
   * Appelle DELETE /api/v1/admin/publication-packs/{id}
   */
  deleteById: async (id: string): Promise<void> => {
    try {
      await apiClient.delete(`/admin/publication-packs/${id}`);
    } catch (error) {
      throw handleApiError(error);
    }
  },
};

/**
 * Service pour les opérations de lecture sur les Publications.
 * Utilisé pour peupler les formulaires de création/modification de packs.
 */
export const adminPublicationService = {
  /**
   * Récupère une liste simplifiée de toutes les publications.
   * Appelle GET /api/v1/admin/publications
   */
  getAllSummaries: async (): Promise<PublicationSummaryDto[]> => {
    try {
      const response = await apiClient.get<PublicationSummaryDto[]>("/admin/publications");
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }
};