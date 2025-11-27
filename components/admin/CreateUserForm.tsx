"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { adminUserService } from "@/services/admin";
import type { CreateUserRequest } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { Mail, User, Lock } from "lucide-react"; // Ajout d'icônes

interface CreateUserFormProps {
  onSuccess: () => void;
}

export function CreateUserForm({ onSuccess }: CreateUserFormProps) {
  const { 
    control, 
    handleSubmit, 
    formState: { errors } 
  } = useForm<CreateUserRequest>({
    // Valeurs par défaut pour le formulaire
    defaultValues: {
      name: "",
      email: "",
      password: "",
      role: "ROLE_PARTNER", // Pré-sélectionner 'Partenaire'
    }
  });

  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const { toast } = useToast();

  const onSubmit = async (data: CreateUserRequest) => {
    setIsLoading(true);
    setApiError("");
    try {
      await adminUserService.create(data);
      toast.success("Utilisateur créé avec succès !");
      onSuccess();
    } catch (err: any) {
      setApiError(err.message || "La création a échoué. L'email est peut-être déjà utilisé.");
      toast.error(err.message || "La création a échoué.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* ======================================================= */}
      {/* ==            CORRECTION : CHAMPS MANQUANTS          == */}
      {/* ======================================================= */}

      {/* Champ Nom */}
      <div className="space-y-2">
        <Label htmlFor="user-name">Nom complet</Label>
        <Controller
          name="name"
          control={control}
          rules={{ required: "Le nom est requis" }}
          render={({ field }) => (
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input id="user-name" placeholder="Jean Dupont" {...field} className="pl-10" />
            </div>
          )}
        />
        {errors.name && <p className="text-sm text-destructive mt-1">{errors.name.message}</p>}
      </div>

      {/* Champ Email */}
      <div className="space-y-2">
        <Label htmlFor="user-email">Email</Label>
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
              <Input id="user-email" type="email" placeholder="partenaire@email.com" {...field} className="pl-10" />
            </div>
          )}
        />
        {errors.email && <p className="text-sm text-destructive mt-1">{errors.email.message}</p>}
      </div>

      {/* Champ Mot de passe */}
      <div className="space-y-2">
        <Label htmlFor="user-password">Mot de passe</Label>
        <Controller
          name="password"
          control={control}
          rules={{ required: "Le mot de passe est requis", minLength: { value: 8, message: "8 caractères minimum" } }}
          render={({ field }) => (
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input id="user-password" type="password" placeholder="••••••••" {...field} className="pl-10" />
            </div>
          )}
        />
        {errors.password && <p className="text-sm text-destructive mt-1">{errors.password.message}</p>}
      </div>

      {/* ======================================================= */}

      {/* Select Rôle (déjà existant) */}
      <div className="space-y-2">
        <Label htmlFor="role">Rôle</Label>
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
          Créer l'utilisateur
        </Button>
      </div>
    </form>
  );
}