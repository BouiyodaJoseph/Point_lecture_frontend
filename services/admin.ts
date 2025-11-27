import apiClient from "./api";
import type { 
  EstablishmentDto, 
  CreateEstablishmentRequest,
  UpdateEstablishmentRequest,
  UserDto,
  CreateUserRequest,
  UpdateUserRequest,
  SubscriptionDto,
  CreateSubscriptionRequest,
  PublicationPackDto,
  GlobalStatsDto,
  LoginResponse
} from "@/lib/types";
import { handleApiError } from "@/lib/errors";

// ===================================================================
// SERVICE POUR LA GESTION DES ÉTABLISSEMENTS
// ===================================================================

export const adminEstablishmentService = {
  getAll: async (): Promise<EstablishmentDto[]> => {
    try {
      const response = await apiClient.get<EstablishmentDto[]>("/admin/establishments");
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },
  getById: async (id: string): Promise<EstablishmentDto> => {
    try {
      const response = await apiClient.get<EstablishmentDto>(`/admin/establishments/${id}`);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },
  create: async (data: CreateEstablishmentRequest): Promise<EstablishmentDto> => {
    try {
      const response = await apiClient.post<EstablishmentDto>("/admin/establishments", data);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },
  update: async (id: string, data: UpdateEstablishmentRequest): Promise<EstablishmentDto> => {
    try {
      const response = await apiClient.put<EstablishmentDto>(`/admin/establishments/${id}`, data);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },
  deleteById: async (id: string): Promise<void> => {
    try {
      await apiClient.delete(`/admin/establishments/${id}`);
    } catch (error) {
      throw handleApiError(error);
    }
  },
};

// ===================================================================
// SERVICE POUR LA GESTION DES UTILISATEURS
// ===================================================================

export const adminUserService = {
  getAll: async (): Promise<UserDto[]> => {
    try {
      const response = await apiClient.get<UserDto[]>("/admin/users");
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },
  create: async (data: CreateUserRequest): Promise<UserDto> => {
    try {
      const response = await apiClient.post<UserDto>("/admin/users", data);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },
  update: async (id: string, data: UpdateUserRequest): Promise<UserDto> => {
    try {
      const response = await apiClient.put<UserDto>(`/admin/users/${id}`, data);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },
  deleteById: async (id: string): Promise<void> => {
    try {
      await apiClient.delete(`/admin/users/${id}`);
    } catch (error) {
      throw handleApiError(error);
    }
  },
  
  // =======================================================
  // ==                LA CORRECTION FINALE               ==
  // =======================================================
  /** Récupère uniquement les utilisateurs avec le rôle PARTNER via l'endpoint dédié. */
  getAllPartners: async (): Promise<UserDto[]> => {
    try {
      const response = await apiClient.get<UserDto[]>("/admin/users/partners");
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }
};

// ===================================================================
// SERVICE POUR LA GESTION DES ABONNEMENTS ET PACKS
// ===================================================================
export const adminSubscriptionService = {
  getByPartnerId: async (partnerId: string): Promise<SubscriptionDto[]> => {
    try {
      const response = await apiClient.get<SubscriptionDto[]>(`/admin/subscriptions`, { params: { partnerId } });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },
  getAllPacks: async (): Promise<PublicationPackDto[]> => {
    try {
      const response = await apiClient.get<PublicationPackDto[]>('/admin/publication-packs');
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },
  create: async (data: CreateSubscriptionRequest): Promise<SubscriptionDto> => {
    try {
      const response = await apiClient.post<SubscriptionDto>('/admin/subscriptions', data);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }
};

// ===================================================================
// SERVICE POUR LE DASHBOARD ADMIN ET L'AUTHENTIFICATION
// ===================================================================
export const adminDashboardService = {
  getGlobalStats: async (): Promise<GlobalStatsDto> => {
    try {
      const response = await apiClient.get<GlobalStatsDto>("/admin/dashboard/stats");
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },
};

export const adminAuthService = {
  impersonate: async (userId: string): Promise<LoginResponse> => {
    try {
      const response = await apiClient.post<LoginResponse>("/admin/auth/impersonate", { userId });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },
};