"use client";

import type React from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Mail, Lock, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useAuthStore } from "@/store/auth";
import { ApiError } from "@/lib/errors"; // On importe votre classe d'erreur

/**
 * Page de connexion pour les partenaires et les administrateurs.
 */
export default function LoginPage() {
  // --- ÉTATS DU COMPOSANT ---
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [emailError, setEmailError] = useState("");

  // --- HOOKS ---
  const { login } = useAuthStore();
  const router = useRouter();

  // --- LOGIQUE DE VALIDATION ---
  const validateEmail = (email: string) => {
    if (!email) return false;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setEmail(value);
    // Valider en temps réel pour une meilleure UX
    if (value && !validateEmail(value)) {
      setEmailError("Format d'email invalide");
    } else {
      setEmailError("");
    }
  };

  // --- GESTION DE LA SOUMISSION DU FORMULAIRE ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); // Empêcher le rechargement de la page
    setError(""); // Réinitialiser les erreurs précédentes

    // Validation avant soumission
    if (!validateEmail(email)) {
      setEmailError("Format d'email invalide");
      return;
    }
    if (!password) {
      setError("Le mot de passe est requis");
      return;
    }

    setIsLoading(true);

    try {
      // Appel de l'action 'login' de notre store Zustand.
      // On passe un objet correspondant à l'interface `LoginCredentials`.
      // En cas de succès, la méthode retourne le rôle de l'utilisateur.
      const userRole = await login({ email, password });

      // Redirection dynamique en fonction du rôle obtenu
      if (userRole === 'ROLE_ADMIN') {
        router.push("/admin/dashboard");
      } else if (userRole === 'ROLE_PARTNER') {
        router.push("/dashboard");
      } else {
        // Sécurité : si le rôle n'est pas reconnu, on affiche une erreur.
        setError("Votre compte n'a pas les permissions nécessaires pour accéder à cette plateforme.");
      }

    } catch (err: any) {
      // Notre `authService` et `apiClient` relancent une `ApiError` standardisée.
      // On peut donc utiliser son message directement.
      setError(err.message || "Une erreur inattendue est survenue.");
    } finally {
      // Quoi qu'il arrive, on arrête l'état de chargement.
      setIsLoading(false);
    }
  };

  // --- AFFICHAGE (JSX) ---
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo et Titres */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-lime-500 rounded-full mb-4">
            <span className="text-2xl font-bold text-white">eK</span>
          </div>
          <h1 className="text-2xl font-bold text-foreground">eKiosque Partenaires</h1>
          <p className="text-muted-foreground mt-2">Connectez-vous à votre espace</p>
        </div>

        {/* Formulaire de Connexion */}
        <div className="bg-card border border-border rounded-lg p-6 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Champ Email */}
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium text-foreground">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={handleEmailChange}
                  placeholder="votre@email.com"
                  className={`pl-10 ${emailError ? "border-destructive" : ""}`}
                  disabled={isLoading}
                  autoComplete="email"
                />
              </div>
              {emailError && (
                <p className="text-sm text-destructive flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  {emailError}
                </p>
              )}
            </div>

            {/* Champ Mot de passe */}
            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium text-foreground">
                Mot de passe
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Votre mot de passe"
                  className="pl-10 pr-10"
                  disabled={isLoading}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  disabled={isLoading}
                  aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Affichage de l'Erreur de Soumission */}
            {error && (
              <div className="bg-destructive/10 border border-destructive/20 rounded-md p-3">
                <p className="text-sm text-destructive flex items-center gap-2">
                  <AlertCircle className="h-4 w-4" />
                  {error}
                </p>
              </div>
            )}

            {/* Bouton de Soumission */}
            <Button
              type="submit"
              className="w-full bg-lime-500 hover:bg-lime-600 text-white"
              disabled={isLoading || !!emailError}
            >
              {isLoading ? (
                <>
                  <LoadingSpinner size="sm" className="mr-2" />
                  Connexion en cours...
                </>
              ) : (
                "Se connecter"
              )}
            </Button>

            {/* Lien Mot de passe oublié */}
            <div className="text-center">
              <button
                type="button"
                className="text-sm text-lime-500 hover:text-lime-600 hover:underline"
                disabled={isLoading}
              >
                Mot de passe oublié ?
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}