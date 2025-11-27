// ===================================================================
// ==                     TYPES D'ENTITÉS DE BASE                   ==
// ===================================================================

/**
 * Représente un utilisateur (Admin ou Partenaire) dans le système.
 */
export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: string;
  partnerName?: string;
}

/**
 * Représente une publication (journal, magazine).
 */
export interface PublicationSummaryDto {
  id: string;
  title: string;
  coverImageUrl?: string | null; // Optionnel
}

/**
 * Représente un pack commercial de publications.
 */
export interface PublicationPackDto {
  id: string;
  name: string;
  publications?: PublicationSummaryDto[]; // Optionnel, pour les vues détaillées
}

/**
 * Représente un abonnement d'un partenaire à un pack.
 */
export interface SubscriptionDto {
  id: string;
  partnerId: string;
  partnerEmail: string;
  packId: string;
  packName: string;
  startDate: string; // ISO String
  endDate: string;   // ISO String
}

/**
 * Représente un établissement.
 */
export interface EstablishmentDto {
  id: string;
  name: string;
  apiKey: string;
  latitude: number;
  longitude: number;
  geofenceRadius: number;
  partnerId: string;
  partnerEmail: string;
}

/**
 * Représente une notification.
 */
export interface Notification {
  id: string;
  message: string;
  link: string | null;
  isRead: boolean;
  createdAt: string; // ISO String
}


// ===================================================================
// ==              TYPES POUR LES REQUÊTES API (Requests)           ==
// ===================================================================

// --- Authentification ---
export interface LoginCredentials {
  email: string;
  password: string;
}

// --- Parcours Visiteur ---
export interface GeoValidationRequest {
  token: string;
  latitude: number;
  longitude: number;
}

// --- Admin : Gestion des Utilisateurs ---
export interface CreateUserRequest {
  name: string;
  email: string;
  password: string;
  role: "ROLE_PARTNER" | "ROLE_ADMIN";
}

export interface UpdateUserRequest {
  name: string;
  email: string;
  role: "ROLE_PARTNER" | "ROLE_ADMIN";
}

// --- Admin : Gestion des Établissements ---
export interface CreateEstablishmentRequest {
  name: string;
  latitude: number;
  longitude: number;
  geofenceRadius: number;
  partnerId: string;
}

export interface UpdateEstablishmentRequest {
  name: string;
  latitude: number;
  longitude: number;
  geofenceRadius: number;
}

// --- Admin : Gestion des Packs ---
export interface PackUpdateRequest {
  name: string;
  publicationIds: string[];
}

// --- Admin : Gestion des Abonnements ---
export interface CreateSubscriptionRequest {
  partnerId: string;
  packId: string;
  durationInDays: number;
}

// --- Admin : Impersonation ---
export interface ImpersonateRequest {
  userId: string;
}

// --- Partenaire : Gestion de profil ---
export interface UpdateProfileRequest {
  name: string;
  email: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}


// ===================================================================
// ==             TYPES POUR LES RÉPONSES API (Responses)           ==
// ===================================================================

// --- Authentification ---
export interface LoginResponse {
  token: string;
}

// =======================================================
// ==           CORRECTION : TYPE MANQUANT              ==
// =======================================================
/**
 * Représente la réponse de l'API pour un point d'accès kiosque.
 * Correspond au AccessPointResponse DTO du backend.
 */
export interface AccessPointResponse {
  qrCodeImage: string; // L'image encodée en Base64
  sixDigitCode: string;
  expiresIn: number;
  rawJwt: string; // Le token JWT brut pour les tests/débogage
}
// =======================================================

// --- Parcours Visiteur ---
export interface GeoValidationResponse {
  redirectUrl: string;
}

export interface ReadingPageDto {
  establishmentName: string;
  publications: PublicationSummaryDto[];
}

// --- Partenaire : Dashboard ---
export interface StatItem {
    name: string;
    value: number;
}

export interface DashboardData {
    totalScans: number;
    totalReadings: number;
    topCategories: StatItem[];
    topPublishers: StatItem[];
    totalScansChange?: number;
    totalReadsChange?: number;
}

// --- Partenaire : Mes Abonnements ---
export interface MySubscriptionDto {
  packId: string;
  packName: string;
  endDate: string; // ISO String
  publicationTitles: string[];
}

// Pour la page /go
export interface ValidateCodeResponse {
  redirectUrl: string;
}

// --- Admin : Dashboard ---
export interface GlobalStatsDto {
  totalPartners: number;
  totalEstablishments: number;
  scansLast24h: number;
  readingsLast24h: number;
}

// --- Erreurs ---
export interface ApiErrorData {
  message: string;
  status: number;
  code?: string;
}