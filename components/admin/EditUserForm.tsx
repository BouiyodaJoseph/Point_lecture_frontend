"use client";

import { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { adminUserService } from "@/services/admin";
import type { UserDto, UpdateUserRequest } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { Mail, User } from "lucide-react";

/**
 * Interface pour les propriétés du composant de formulaire de modification.
 */
interface EditUserFormProps {
  user: UserDto; // L'utilisateur existant à modifier
  onSuccess: () => void; // Callback pour notifier le parent du succès
}

/**
 * Formulaire pour modifier un utilisateur existant.
 * Les champs sont pré-remplis avec les données de l'utilisateur.
 * Le mot de passe n'est pas modifiable via ce formulaire.
 */
export function EditUserForm({ user, onSuccess }: EditUserFormProps) {
  const { 
    control,
    handleSubmit,
    formState: { errors },
    reset, // Fonction de react-hook-form pour réinitialiser les valeurs du formulaire
  } = useForm<UpdateUserRequest>({
    // Pré-remplir le formulaire avec les données de l'utilisateur passé en props.
    defaultValues: {
      name: user.name,
      email: user.email,
      role: user.role as "ROLE_PARTNER" | "ROLE_ADMIN",
    }
  });

  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const { toast } = useToast();

  // useEffect pour s'assurer que si l'objet 'user' (passé en prop) change,
  // le formulaire se met à jour avec les nouvelles valeurs.
  useEffect(() => {
    reset({
      name: user.name,
      email: user.email,
      role: user.role as "ROLE_PARTNER" | "ROLE_ADMIN",
    });
  }, [user, reset]);

  // Fonction appelée lors de la soumission du formulaire
  const onSubmit = async (data: UpdateUserRequest) => {
    setIsLoading(true);
    setApiError("");
    try {
      // Appel au service API pour mettre à jour l'utilisateur
      await adminUserService.update(user.id, data);
      toast.success("Utilisateur mis à jour avec succès !");
      onSuccess(); // Exécuter le callback de succès
    } catch (err: any) {
      setApiError(err.message || "La mise à jour a échoué.");
      toast.error(err.message || "La mise à jour a échoué.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* Champ Nom */}
      <div className="space-y-2">
        <Label htmlFor="edit-user-name">Nom complet</Label>
        <Controller
          name="name"
          control={control}
          rules={{ required: "Le nom est requis" }}
          render={({ field }) => (
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input id="edit-user-name" {...field} className="pl-10" />
            </div>
          )}
        />
        {errors.name && <p className="text-sm text-destructive mt-1">{errors.name.message}</p>}
      </div>

      {/* Champ Email */}
      <div className="space-y-2">
        <Label htmlFor="edit-user-email">Email</Label>
        <Controller
          name="email"
          control={control}
          rules={{ 
            required: "L'email est requis",
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: "Format d'email invalide"
            }
          }}
          render={({ field }) => (
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input id="edit-user-email" type="email" {...field} className="pl-10" />
            </div>
          )}
        />
        {errors.email && <p className="text-sm text-destructive mt-1">{errors.email.message}</p>}
      </div>
      
      {/* NOTE : Le champ mot de passe est volontairement omis.
          La modification de mot de passe devrait être une action séparée et sécurisée. */}

      {/* Select Rôle */}
      <div className="space-y-2">
        <Label htmlFor="edit-role">Rôle</Label>
        <Controller
          name="role"
          control={control}
          rules={{ required: "Le rôle est requis" }}
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger><SelectValue placeholder="Sélectionner un rôle..." /></SelectTrigger>
              <SelectContent>
                <SelectItem value="ROLE_PARTNER">Partenaire</SelectItem>
                <SelectItem value="ROLE_ADMIN">Administrateur</SelectItem>
              </SelectContent>
            </Select>
          )}
        />
        {errors.role && <p className="text-sm text-destructive mt-1">{errors.role.message}</p>}
      </div>

      {apiError && <p className="text-sm text-destructive text-center">{apiError}</p>}

      <div className="flex justify-end pt-4">
        <Button type="submit" disabled={isLoading} className="bg-lime-500 hover:bg-lime-600">
          {isLoading && <LoadingSpinner size="sm" className="mr-2" />}
          Enregistrer les modifications
        </Button>
      </div>
    </form>
  );
}