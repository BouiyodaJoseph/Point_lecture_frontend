"use client";

import { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { adminEstablishmentService } from "@/services/admin";
import type { EstablishmentDto, UpdateEstablishmentRequest } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";

interface EditEstablishmentFormProps {
  establishment: EstablishmentDto; // Reçoit l'établissement à modifier
  onSuccess: () => void;
}

export function EditEstablishmentForm({ establishment, onSuccess }: EditEstablishmentFormProps) {
  const { 
    control,
    handleSubmit,
    formState: { errors },
    reset, // Fonction pour réinitialiser le formulaire
  } = useForm<UpdateEstablishmentRequest>({
    // Pré-remplir le formulaire avec les données de l'établissement
    defaultValues: {
      name: establishment.name,
      latitude: establishment.latitude,
      longitude: establishment.longitude,
      geofenceRadius: establishment.geofenceRadius,
    },
  });

  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const { toast } = useToast();

  // useEffect pour s'assurer que le formulaire se met à jour si l'objet 'establishment' change
  useEffect(() => {
    reset(establishment);
  }, [establishment, reset]);

  const onSubmit = async (data: UpdateEstablishmentRequest) => {
    setIsLoading(true);
    setApiError("");
    try {
      await adminEstablishmentService.update(establishment.id, data);
      toast.success("Établissement mis à jour avec succès !");
      onSuccess();
    } catch (err: any) {
      setApiError(err.message || "La mise à jour a échoué.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* Champ Nom */}
      <div className="space-y-2">
        <Label htmlFor="edit-name">Nom de l'établissement</Label>
        <Controller
          name="name"
          control={control}
          rules={{ required: "Le nom est requis" }}
          render={({ field }) => <Input id="edit-name" {...field} />}
        />
        {errors.name && <p className="text-sm text-destructive mt-1">{errors.name.message}</p>}
      </div>
      
      {/* Coordonnées et Rayon */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="edit-latitude">Latitude</Label>
          <Controller
            name="latitude"
            control={control}
            rules={{ required: "La latitude est requise" }}
            render={({ field }) => <Input id="edit-latitude" type="number" step="any" {...field} />}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="edit-longitude">Longitude</Label>
          <Controller
            name="longitude"
            control={control}
            rules={{ required: "La longitude est requise" }}
            render={({ field }) => <Input id="edit-longitude" type="number" step="any" {...field} />}
          />
        </div>
      </div>
      <div className="space-y-2">
          <Label htmlFor="edit-geofenceRadius">Rayon (mètres)</Label>
          <Controller
            name="geofenceRadius"
            control={control}
            rules={{ required: "Un rayon est requis", min: { value: 10, message: "Le rayon doit être d'au moins 10m" } }}
            render={({ field }) => <Input id="edit-geofenceRadius" type="number" {...field} />}
          />
          {errors.geofenceRadius && <p className="text-sm text-destructive mt-1">{errors.geofenceRadius.message}</p>}
      </div>

      {apiError && <p className="text-sm text-destructive">{apiError}</p>}

      <div className="flex justify-end pt-4">
        <Button type="submit" disabled={isLoading} className="bg-lime-500 hover:bg-lime-600">
          {isLoading && <LoadingSpinner size="sm" className="mr-2" />}
          Enregistrer les modifications
        </Button>
      </div>
    </form>
  );
}