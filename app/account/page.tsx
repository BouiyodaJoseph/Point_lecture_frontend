"use client";

import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form"; // Controller est plus robuste pour les composants UI personnalisés
import { useAuthStore } from "@/store/auth";
import { partnerService } from "@/services/partner";
import type { UpdateProfileRequest, ChangePasswordRequest, UserProfile } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

// --- SOUS-COMPOSANT : Formulaire de Profil ---
function ProfileForm() {
    const { user, setUser } = useAuthStore();
    
    // Utiliser `control` pour une liaison plus robuste avec react-hook-form
    const { control, handleSubmit, reset, formState: { isSubmitting, errors } } = useForm<UpdateProfileRequest>({
        defaultValues: {
            name: user?.name || '',
            email: user?.email || '',
        }
    });
    
    const { toast } = useToast();

    // useEffect pour pré-remplir le formulaire lorsque les données de l'utilisateur sont chargées
    useEffect(() => {
        if (user) {
            reset({
                name: user.name,
                email: user.email,
            });
        }
    }, [user, reset]);

    const onSubmit = async (data: UpdateProfileRequest) => {
        try {
            const updatedUser = await partnerService.updateProfile(data);
            
            // CORRECTION : Appeler 'setUser' avec un seul argument, le nouvel objet UserProfile.
            setUser(updatedUser);
            
            toast.success("Profil mis à jour avec succès !");
        } catch (error: any) {
            toast.error(error.message || "La mise à jour a échoué.");
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="name">Nom complet</Label>
                <Controller
                    name="name"
                    control={control}
                    rules={{ required: "Le nom est requis" }}
                    render={({ field }) => <Input id="name" {...field} disabled={isSubmitting} />}
                />
                {errors.name && <p className="text-sm text-destructive mt-1">{errors.name.message}</p>}
            </div>
            <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Controller
                    name="email"
                    control={control}
                    rules={{ required: "L'email est requis" }}
                    render={({ field }) => <Input id="email" type="email" {...field} disabled={isSubmitting} />}
                />
                {errors.email && <p className="text-sm text-destructive mt-1">{errors.email.message}</p>}
            </div>
            <Button type="submit" className="bg-lime-500 hover:bg-lime-600" disabled={isSubmitting}>
                {isSubmitting && <LoadingSpinner size="sm" className="mr-2" />}
                Enregistrer les modifications
            </Button>
        </form>
    );
}

// --- SOUS-COMPOSANT : Formulaire de Mot de Passe ---
function PasswordForm() {
    const { control, handleSubmit, reset, formState: { isSubmitting, errors } } = useForm<ChangePasswordRequest>();
    const { toast } = useToast();

    const onSubmit = async (data: ChangePasswordRequest) => {
        if (data.newPassword.length < 8) {
            toast.error("Le nouveau mot de passe doit contenir au moins 8 caractères.");
            return;
        }
        try {
            await partnerService.changePassword(data);
            toast.success("Mot de passe modifié avec succès !");
            reset();
        } catch (error: any) {
            toast.error(error.message || "La modification a échoué. Vérifiez votre mot de passe actuel.");
        }
    };
    
    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="currentPassword">Mot de passe actuel</Label>
                <Controller
                    name="currentPassword"
                    control={control}
                    rules={{ required: "Le mot de passe actuel est requis" }}
                    render={({ field }) => <Input id="currentPassword" type="password" {...field} disabled={isSubmitting} />}
                />
                 {errors.currentPassword && <p className="text-sm text-destructive mt-1">{errors.currentPassword.message}</p>}
            </div>
            <div className="space-y-2">
                <Label htmlFor="newPassword">Nouveau mot de passe</Label>
                <Controller
                    name="newPassword"
                    control={control}
                    rules={{ required: "Le nouveau mot de passe est requis", minLength: { value: 8, message: "8 caractères minimum" } }}
                    render={({ field }) => <Input id="newPassword" type="password" {...field} disabled={isSubmitting} />}
                />
                {errors.newPassword && <p className="text-sm text-destructive mt-1">{errors.newPassword.message}</p>}
            </div>
            <Button type="submit" variant="outline" disabled={isSubmitting}>
                {isSubmitting && <LoadingSpinner size="sm" className="mr-2" />}
                Changer le mot de passe
            </Button>
        </form>
    );
}


// --- COMPOSANT PRINCIPAL DE LA PAGE ---
export default function AccountPage() {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Mes Informations</CardTitle>
          <CardDescription>Mettez à jour les informations de votre profil.</CardDescription>
        </CardHeader>
        <CardContent>
          <ProfileForm />
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Sécurité</CardTitle>
          <CardDescription>Changez votre mot de passe.</CardDescription>
        </CardHeader>
        <CardContent>
          <PasswordForm />
        </CardContent>
      </Card>
    </div>
  );
}