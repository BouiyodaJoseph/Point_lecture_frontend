"use client";
import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { adminPackService } from "@/services/adminPackService";
import type { PackUpdateRequest, PublicationSummaryDto } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

interface CreatePackFormProps {
  allPublications: PublicationSummaryDto[]; // Liste de toutes les publications disponibles
  onSuccess: () => void;
}

export function CreatePackForm({ allPublications, onSuccess }: CreatePackFormProps) {
  const { control, handleSubmit, formState: { errors }, setValue } = useForm<PackUpdateRequest>({
    defaultValues: { name: "", publicationIds: [] }
  });
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const onSubmit = async (data: PackUpdateRequest) => {
    setIsLoading(true);
    try {
      await adminPackService.create(data);
      toast.success("Pack créé avec succès !");
      onSuccess();
    } catch (err: any) {
      toast.error(err.message || "La création du pack a échoué.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* Champ Nom */}
      <div className="space-y-2">
        <Label htmlFor="pack-name">Nom du Pack</Label>
        <Controller
          name="name"
          control={control}
          rules={{ required: "Le nom du pack est requis" }}
          render={({ field }) => <Input id="pack-name" placeholder="Ex: Pack Sport et Actualités" {...field} />}
        />
        {errors.name && <p className="text-sm text-destructive mt-1">{errors.name.message}</p>}
      </div>

      {/* Sélecteur Multi-choix de Publications */}
      <div className="space-y-2">
        <Label>Publications incluses</Label>
        <Controller
          name="publicationIds"
          control={control}
          rules={{ required: "Sélectionnez au moins une publication" }}
          render={({ field }) => (
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" role="combobox" className="w-full justify-between">
                  {field.value?.length > 0
                    ? `${field.value.length} publication(s) sélectionnée(s)`
                    : "Sélectionner des publications..."}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[300px] p-0">
                <Command>
                  <CommandInput placeholder="Rechercher une publication..." />
                  <CommandList>
                    <CommandEmpty>Aucune publication trouvée.</CommandEmpty>
                    <CommandGroup>
                      {allPublications.map((pub) => (
                        <CommandItem
                          key={pub.id}
                          value={pub.title}
                          onSelect={() => {
                            const currentIds = field.value || [];
                            const newIds = currentIds.includes(pub.id)
                              ? currentIds.filter(id => id !== pub.id)
                              : [...currentIds, pub.id];
                            setValue("publicationIds", newIds, { shouldValidate: true });
                          }}
                        >
                          <Check
                            className={cn(
                              "mr-2 h-4 w-4",
                              (field.value || []).includes(pub.id) ? "opacity-100" : "opacity-0"
                            )}
                          />
                          {pub.title}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          )}
        />
        {errors.publicationIds && <p className="text-sm text-destructive mt-1">{errors.publicationIds.message}</p>}
      </div>

      <div className="flex justify-end pt-4">
        <Button type="submit" disabled={isLoading} className="bg-lime-500 hover:bg-lime-600">
          {isLoading && <LoadingSpinner size="sm" className="mr-2" />}
          Créer le Pack
        </Button>
      </div>
    </form>
  );
}