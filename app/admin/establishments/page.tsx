"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { adminEstablishmentService, adminUserService } from "@/services/admin";
import type { EstablishmentDto, UserProfile } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { CreateEstablishmentForm } from "@/components/admin/CreateEstablishmentForm";
import { useToast } from "@/hooks/use-toast";
import { ToastComponent } from "@/components/ui/toast";
import { PlusCircle, Edit, Trash2 } from "lucide-react"; // Ajout des icônes
import { Skeleton } from "@/components/ui/skeleton";
// On aura besoin de composants pour la modification et la suppression
// import { EditEstablishmentForm } from "@/components/admin/EditEstablishmentForm";
// import { AlertDialog, AlertDialogAction, ... } from "@/components/ui/alert-dialog";


export default function AdminEstablishmentsPage() {
  const [establishments, setEstablishments] = useState<EstablishmentDto[]>([]);
  const [partners, setPartners] = useState<UserProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const { toasts, toast, removeToast } = useToast();

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [estData, partnerData] = await Promise.all([
        adminEstablishmentService.getAll(),
        adminUserService.getAllPartners(),
      ]);
      setEstablishments(estData);
      setPartners(partnerData);
    } catch (error: any) {
      toast.error(error.message || "Erreur lors du chargement des données.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreationSuccess = () => {
    setIsCreateModalOpen(false);
    toast.success("Établissement créé avec succès !");
    fetchData();
  };

  const handleDelete = async (id: string, name: string) => {
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer l'établissement "${name}" ?`)) {
        try {
            await adminEstablishmentService.deleteById(id);
            toast.success(`L'établissement "${name}" a été supprimé.`);
            fetchData();
        } catch (error: any) {
            toast.error(error.message || "Erreur lors de la suppression.");
        }
    }
  };

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-100">Gestion des Établissements</h1>
            <p className="mt-1 text-gray-400">Créez et gérez les points de lecture de vos partenaires.</p>
          </div>
          
          <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
            <DialogTrigger asChild>
              <Button className="bg-lime-500 hover:bg-lime-600">
                <PlusCircle className="mr-2 h-4 w-4" />
                Créer un établissement
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-gray-800 border-gray-700 text-gray-100">
              <DialogHeader>
                <DialogTitle className="text-gray-100">Nouvel Établissement</DialogTitle>
              </DialogHeader>
              <CreateEstablishmentForm partners={partners} onSuccess={handleCreationSuccess} />
            </DialogContent>
          </Dialog>
        </div>

        <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-100 mb-4">Liste des établissements</h2>
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-20 w-full bg-gray-700" />
              <Skeleton className="h-20 w-full bg-gray-700" />
            </div>
          ) : (
            <ul className="space-y-3">
              {establishments.length > 0 ? (
                establishments.map((est) => (
                  // CORRECTION : Logique des boutons d'action
                  <li key={est.id} className="bg-gray-700/50 p-4 rounded-md border border-gray-600 flex justify-between items-center">
                    <Link href={`/admin/establishments/${est.id}`} className="flex-1 group">
                        <p className="font-semibold text-white group-hover:text-lime-400 transition-colors">{est.name}</p>
                        <p className="text-sm text-gray-400">Propriétaire: {est.partnerEmail}</p>
                    </Link>
                    <div className="flex items-center gap-2">
                        {/* TODO: Créer et brancher EditEstablishmentForm */}
                        <Button variant="outline" size="icon" className="border-gray-500 hover:bg-gray-600">
                            <Edit className="h-4 w-4" />
                        </Button>
                        {/* Bouton de suppression avec confirmation */}
                        <Button variant="destructive" size="icon" onClick={() => handleDelete(est.id, est.name)}>
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </div>
                  </li>
                ))
              ) : (
                <p className="text-center text-gray-500 py-8">Aucun établissement n'a encore été créé.</p>
              )}
            </ul>
          )}
        </div>
      </div>
      
      <div className="fixed top-6 right-6 z-50">
        {toasts.map((toastInfo) => (
          <ToastComponent key={toastInfo.id} {...toastInfo} onClose={removeToast} />
        ))}
      </div>
    </>
  );
}