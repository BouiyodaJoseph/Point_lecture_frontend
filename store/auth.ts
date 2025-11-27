import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { jwtDecode } from "jwt-decode";

// Import de nos services refactorisés
import { authService, adminAuthService } from "@/services/auth";
import { partnerService } from "@/services/partner";

// Import des types depuis notre fichier centralisé
import type { LoginCredentials, UserProfile, EstablishmentDto } from "@/lib/types";

/**
 * Interface définissant la structure complète de notre état d'authentification.
 */
interface AuthState {
  token: string | null;
  user: UserProfile | null;
  isAuthenticated: boolean;
  originalToken: string | null; // Pour le mode impersonation
  establishments: EstablishmentDto[];
  currentEstablishmentId: string | null;
  
  // Définition des actions
  login: (credentials: LoginCredentials) => Promise<string>;
  logout: () => void;
  rehydrate: () => void;
  setUser: (user: Partial<UserProfile>) => void; // Permet de mettre à jour partiellement
  fetchEstablishments: () => Promise<void>;
  setCurrentEstablishmentId: (id: string) => void;
  impersonate: (userId: string) => Promise<void>;
  exitImpersonation: () => void;
}

// Fonction helper pour décoder le token et le mapper vers notre type UserProfile
const mapTokenToUser = (token: string): UserProfile => {
    const decoded: { sub: string; role: string; name: string; email: string; } = jwtDecode(token);
    return {
        id: decoded.sub,
        role: decoded.role,
        name: decoded.name,
        email: decoded.email,
    };
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      // --- ÉTAT INITIAL ---
      token: null,
      user: null,
      isAuthenticated: false,
      originalToken: null,
      establishments: [],
      currentEstablishmentId: null,

      // --- ACTIONS ---
      
      login: async (credentials) => {
        const { token } = await authService.login(credentials);
        const userProfile = mapTokenToUser(token);
        
        // Réinitialiser complètement l'état lors d'un nouveau login
        set({ token, user: userProfile, isAuthenticated: true, originalToken: null, establishments: [], currentEstablishmentId: null });
        
        // Après le login, charger les établissements si c'est un partenaire
        if (userProfile.role === 'ROLE_PARTNER') {
          await get().fetchEstablishments();
        }

        return userProfile.role; // On retourne le rôle pour la redirection dans le composant de login
      },

      logout: () => {
        // Appeler le service de logout (même s'il ne fait rien côté serveur, c'est une bonne pratique)
        // authService.logout();
        // Réinitialiser complètement l'état
        set({ token: null, user: null, isAuthenticated: false, originalToken: null, establishments: [], currentEstablishmentId: null });
      },
      
      rehydrate: () => {
        // Cette fonction est appelée par ProtectedRoute pour déclencher la relecture du storage au démarrage
        useAuthStore.persist.rehydrate();
      },

      setUser: (newUserProfile) => set((state) => ({ user: { ...state.user, ...newUserProfile } as UserProfile })),

      fetchEstablishments: async () => {
        try {
          const establishments = await partnerService.getMyEstablishments();
          set({ establishments });
          // Si aucun établissement n'est sélectionné ou si celui sélectionné n'existe plus,
          // on sélectionne le premier de la liste par défaut.
          const hasCurrent = establishments.some(e => e.id === get().currentEstablishmentId);
          if ((!get().currentEstablishmentId || !hasCurrent) && establishments.length > 0) {
            set({ currentEstablishmentId: establishments[0].id });
          } else if (establishments.length === 0) {
            set({ currentEstablishmentId: null });
          }
        } catch (error) {
          console.error("Impossible de charger les établissements:", error);
          set({ establishments: [], currentEstablishmentId: null });
        }
      },

      setCurrentEstablishmentId: (id) => set({ currentEstablishmentId: id }),

      impersonate: async (userId: string) => {
        const adminToken = get().token;
        if (!adminToken) throw new Error("Action non autorisée.");
        
        const { token: impersonationToken } = await adminAuthService.impersonate(userId);
        const impersonatedUser = mapTokenToUser(impersonationToken);
        
        set({
          originalToken: adminToken,
          token: impersonationToken,
          user: impersonatedUser,
          isAuthenticated: true,
          establishments: [],
          currentEstablishmentId: null,
        });
        
        // Charger les établissements pour l'utilisateur impersonné
        await get().fetchEstablishments();
      },

      exitImpersonation: () => {
        const adminToken = get().originalToken;
        if (!adminToken) return;

        const adminUser = mapTokenToUser(adminToken);
        // On ne recharge pas les établissements car un admin n'en a pas
        set({ token: adminToken, user: adminUser, originalToken: null, establishments: [], currentEstablishmentId: null });
      },
    }),
    {
      name: "ekiosque-auth", // Nom de la clé dans le localStorage
      storage: createJSONStorage(() => localStorage),
      // On ne persiste que ce qui est nécessaire pour reconstruire l'état.
      partialize: (state) => ({ token: state.token, originalToken: state.originalToken, currentEstablishmentId: state.currentEstablishmentId }),
      // Cette fonction est appelée après la relecture du storage (hydratation)
      onRehydrateStorage: () => (state) => {
        if (state?.token) {
          try {
            // On reconstruit l'objet 'user' à partir du token
            state.user = mapTokenToUser(state.token);
            state.isAuthenticated = true;
          } catch (e) {
            console.error("Token invalide dans le storage, déconnexion.", e);
            state.token = null;
          }
        }
      }
    }
  )
);