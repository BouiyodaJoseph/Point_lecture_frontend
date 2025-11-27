import axios from 'axios';
import { useAuthStore } from '@/store/auth';

// Lit l'URL depuis le fichier .env.local.
// S'il n'est pas défini, il prend une valeur par défaut pour le développement.
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000/api/v1';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // Une requête échouera après 10 secondes
});

/**
 * INTERCEPTEUR DE REQUÊTE
 * Cette fonction s'exécute AVANT chaque requête envoyée par axios.
 * Son rôle est d'ajouter le token d'authentification à l'en-tête.
 */
apiClient.interceptors.request.use(
  (config) => {
    // On accède à l'état de Zustand pour récupérer le token
    const token = useAuthStore.getState().token;
    if (token) {
      // Si un token existe, on l'ajoute à l'en-tête 'Authorization'
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    // En cas d'erreur de configuration de la requête, on la rejette
    return Promise.reject(error);
  }
);

/**
 * INTERCEPTEUR DE RÉPONSE
 * Cette fonction s'exécute APRÈS chaque réponse reçue.
 * Son rôle est de gérer les erreurs globales, notamment l'expiration du token.
 */
apiClient.interceptors.response.use(
  (response) => {
    // Si la réponse est un succès (status 2xx), on la retourne telle quelle.
    return response;
  },
  (error) => {
    // Si on reçoit une erreur 401 (Unauthorized)...
    if (error.response && error.response.status === 401) {
      const currentPath = typeof window !== 'undefined' ? window.location.pathname : '';
      // ...et si on n'est pas déjà sur la page de login...
      if (currentPath !== '/login') {
        // ...on appelle l'action de déconnexion du store pour vider l'état local...
        useAuthStore.getState().logout();
        // ...et on force une redirection vers la page de login.
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
      }
    }
    
    // On standardise le message d'erreur pour qu'il soit plus facile à afficher dans l'UI.
    // On priorise le message venant du backend NestJS.
    const message = error.response?.data?.message || error.message || "Une erreur inattendue est survenue";
    
    // NestJS retourne souvent les erreurs de validation dans un tableau. On les joint.
    if (Array.isArray(message)) {
      return Promise.reject(new Error(message.join(', ')));
    }
    
    return Promise.reject(new Error(message));
  }
);

export default apiClient;