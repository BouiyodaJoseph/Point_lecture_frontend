"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { adminSubscriptionService } from "@/services/admin";
import type { CreateSubscriptionRequest, PublicationPackDto } from "@/lib/types";

interface AddSubscriptionFormProps {
  partnerId: string;
  packs: PublicationPackDto[];
  onSuccess: () => void;
}

export function AddSubscriptionForm({ partnerId, packs, onSuccess }: AddSubscriptionFormProps) {
  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm<Omit<CreateSubscriptionRequest, 'partnerId'>>();
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  const packId = watch("packId");

  const onSubmit = async (data: Omit<CreateSubscriptionRequest, 'partnerId'>) => {
    setIsLoading(true);
    setApiError("");
    try {
      const fullRequest: CreateSubscriptionRequest = { ...data, partnerId };
      await adminSubscriptionService.create(fullRequest);
      onSuccess();
    } catch (err: any) {
      setApiError(err.message || "Une erreur est survenue.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* Select Pack */}
      <div className="space-y-2">
        <Label htmlFor="packId">Pack de Publications</Label>
        <Select value={packId} onValueChange={(value) => setValue("packId", value, { shouldValidate: true })}>
          <SelectTrigger><SelectValue placeholder="Sélectionner un pack..." /></SelectTrigger>
          <SelectContent>
            {packs.map(p => (
              <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      
      {/* Durée */}
      <div className="space-y-2">
        <Label htmlFor="durationInDays">Durée (en jours)</Label>
        <Input id="durationInDays" type="number" defaultValue={30} {...register("durationInDays", { required: true, valueAsNumber: true, min: 1 })} />
      </div>

      {apiError && <p className="text-sm text-destructive">{apiError}</p>}

      <div className="flex justify-end pt-4">
        <Button type="submit" disabled={isLoading} className="bg-lime-500 hover:bg-lime-600">
          {isLoading && <LoadingSpinner size="sm" className="mr-2" />}
          Ajouter l'abonnement
        </Button>
      </div>
    </form>
  );
}