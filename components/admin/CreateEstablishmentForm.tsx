"use client";

import { useState } from "react";
// CORRECTION : Importer 'Controller'
import { useForm, Controller } from "react-hook-form"; 
import dynamic from 'next/dynamic';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { adminEstablishmentService } from "@/services/admin";
import type { CreateEstablishmentRequest, UserProfile } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";

const MapPicker = dynamic(() => import('@/components/admin/MapPicker'), {
  ssr: false,
  loading: () => <div className="flex items-center justify-center h-full bg-gray-700 text-gray-400">Chargement de la carte...</div>,
});

interface CreateEstablishmentFormProps {
  partners: UserProfile[];
  onSuccess: () => void;
}

export function CreateEstablishmentForm({ partners, onSuccess }: CreateEstablishmentFormProps) {
  const { 
    control, // CORRECTION : On utilise 'control' pour le composant Controller
    handleSubmit, 
    formState: { errors }, 
    setValue, 
    watch 
  } = useForm<CreateEstablishmentRequest>({
    defaultValues: {
        latitude: 3.8480,
        longitude: 11.5021,
        name: "", // Initialiser à une chaîne vide
        geofenceRadius: 50,
    }
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const { toast } = useToast();

  const latitude = watch("latitude");
  const longitude = watch("longitude");

  const handleMapPositionChange = (position: { lat: number, lng: number }) => {
    setValue("latitude", parseFloat(position.lat.toFixed(6)));
    setValue("longitude", parseFloat(position.lng.toFixed(6)));
  };

  const onSubmit = async (data: CreateEstablishmentRequest) => {
    setIsLoading(true);
    setApiError("");
    try {
      await adminEstablishmentService.create(data);
      toast.success("Établissement créé avec succès !");
      onSuccess();
    } catch (err: any) {
      setApiError(err.message || "Une erreur est survenue.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-h-[80vh] overflow-y-auto pr-2">
      
      {/* Champ Nom avec Controller */}
      <div className="space-y-2">
        <Label htmlFor="name">Nom de l'établissement</Label>
        <Controller
          name="name"
          control={control}
          rules={{ required: "Le nom de l'établissement est requis" }}
          render={({ field }) => <Input id="name" {...field} />}
        />
        {errors.name && <p className="text-sm text-destructive mt-1">{errors.name.message}</p>}
      </div>

      {/* Select Partenaire avec Controller */}
      <div className="space-y-2">
        <Label htmlFor="partnerId">Partenaire Associé</Label>
        <Controller
          name="partnerId"
          control={control}
          rules={{ required: "Un partenaire doit être sélectionné" }}
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger>
                <SelectValue placeholder="Sélectionner un partenaire..." />
              </SelectTrigger>
              <SelectContent>
                {partners.map(p => (
                  <SelectItem key={p.id} value={p.id}>{p.email} ({p.name})</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        {errors.partnerId && <p className="text-sm text-destructive mt-1">{errors.partnerId.message}</p>}
      </div>

      <div className="space-y-2">
        <Label>Positionner le centre du lieu (cliquer ou glisser le marqueur)</Label>
        <div className="h-64 w-full rounded-md overflow-hidden border border-gray-600">
            <MapPicker 
                latitude={latitude} 
                longitude={longitude} 
                onPositionChange={handleMapPositionChange}
            />
        </div>
      </div>

      {/* Coordonnées et Rayon avec Controller */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="latitude">Latitude</Label>
          <Controller
            name="latitude"
            control={control}
            rules={{ required: "La latitude est requise" }}
            render={({ field }) => <Input id="latitude" type="number" step="any" {...field} />}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="longitude">Longitude</Label>
          <Controller
            name="longitude"
            control={control}
            rules={{ required: "La longitude est requise" }}
            render={({ field }) => <Input id="longitude" type="number" step="any" {...field} />}
          />
        </div>
      </div>
      <div className="space-y-2">
          <Label htmlFor="geofenceRadius">Rayon du géorepérage (en mètres)</Label>
          <Controller
            name="geofenceRadius"
            control={control}
            rules={{ required: "Un rayon est requis", min: { value: 10, message: "Le rayon doit être d'au moins 10m" } }}
            render={({ field }) => <Input id="geofenceRadius" type="number" {...field} />}
          />
          {errors.geofenceRadius && <p className="text-sm text-destructive mt-1">{errors.geofenceRadius.message}</p>}
      </div>

      {apiError && <p className="text-sm text-destructive">{apiError}</p>}

      <div className="flex justify-end pt-4">
        <Button type="submit" disabled={isLoading} className="bg-lime-500 hover:bg-lime-600">
          {isLoading && <LoadingSpinner size="sm" className="mr-2" />}
          Créer l'établissement
        </Button>
      </div>
    </form>
  );
}