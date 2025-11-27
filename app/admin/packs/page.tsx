"use client";

import { useEffect, useState, useCallback } from "react";
import { adminPackService, adminPublicationService } from "@/services/adminPackService";
import type { PublicationPackDto, PublicationSummaryDto } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { CreatePackForm } from "@/components/admin/CreatePackForm";
import { EditPackForm } from "@/components/admin/EditPackForm";
import { useToast } from "@/hooks/use-toast";
import { ToastComponent } from "@/components/ui/toast";
import { PlusCircle, Tag, Edit, Trash2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/**
 * Page de gestion des Packs de Publications dans le back-office admin.
 * Permet de lister, créer, modifier et supprimer les offres commerciales.
 */
export default function AdminPacksPage() {
  // --- ÉTATS ---
  const [packs, setPacks] = useState<PublicationPackDto[]>([]);
  const [allPublications, setAllPublications] = useState<PublicationSummaryDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [packToEdit, setPackToEdit] = useState<PublicationPackDto | null>(null);
  const { toasts, toast, removeToast } = useToast();

  // --- LOGIQUE DE GESTION DES DONNÉES ---
  const fetchData = useCallback(async () => {
    try {
      // Ne pas remettre isLoading à true ici pour un re-fetch silencieux
      const [packData, pubData] = await Promise.all([
        adminPackService.getAll(),
        adminPublicationService.getAllSummaries()
      ]);
      setPacks(packData);
      setAllPublications(pubData);
    } catch (error: any) {
      toast.error(error.message || "Erreur lors du chargement des données.");
    } finally {
      // Mettre isLoading à false seulement la première fois
      if(isLoading) setIsLoading(false);
    }
  }, [toast, isLoading]); // Ajout de isLoading aux dépendances

  useEffect(() => {
    fetchData();
  }, [fetchData]);
  
  /**
   * Gère le succès de la création ou de la modification d'un pack.
   * Ferme la modale d'abord, puis rafraîchit les données après un court délai
   * pour éviter les conditions de course de rendu du DOM.
   */
  const handleSuccess = () => {
    // 1. Ferme la modale immédiatement
    setIsCreateModalOpen(false);
    setPackToEdit(null);
    
    // 2. Rafraîchit les données après la fin de l'animation de fermeture de la modale
    setTimeout(() => {
      fetchData();
    }, 150);
  };

  const handleDelete = async (pack: PublicationPackDto) => {
    try {
      await adminPackService.deleteById(pack.id);
      toast.success(`Le pack "${pack.name}" a été supprimé.`);
      fetchData();
    } catch (error: any) {
      toast.error(error.message || "La suppression a échoué.");
    }
  };

  // --- AFFICHAGE (JSX) ---
  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-100">Gestion des Packs de Publications</h1>
            <p className="mt-1 text-gray-400">Créez et organisez vos offres commerciales.</p>
          </div>
          <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
            <DialogTrigger asChild>
              <Button className="bg-lime-500 hover:bg-lime-600">
                <PlusCircle className="mr-2 h-4 w-4" />
                Créer un Pack
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-gray-800 border-gray-700">
              <DialogHeader><DialogTitle className="text-gray-100">Nouveau Pack de Publications</DialogTitle></DialogHeader>
              <CreatePackForm allPublications={allPublications} onSuccess={handleSuccess} />
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-60 w-full bg-gray-800" />)}
          </div>
        ) : packs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {packs.map(pack => (
              <div key={pack.id} className="bg-gray-800 border border-gray-700 rounded-lg p-4 flex flex-col justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold text-lg text-white truncate">{pack.name}</h3>
                  <p className="text-sm text-gray-400 mt-2 mb-4">Contient {pack.publications?.length || 0} publication(s) :</p>
                  <ul className="space-y-1 text-sm">
                    {pack.publications?.slice(0, 5).map(pub => (
                      <li key={pub.id} className="text-gray-300 flex items-center gap-2">
                        <Tag className="h-3 w-3 text-lime-500 flex-shrink-0" />
                        <span className="truncate">{pub.title}</span>
                      </li>
                    ))}
                    {(pack.publications?.length || 0) > 5 && <li className="text-xs text-gray-500 mt-1">...et {(pack.publications?.length || 0) - 5} autres.</li>}
                  </ul>
                </div>
                
                <div className="border-t border-gray-700 mt-4 pt-4 flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" className="flex-1 min-w-[120px]" onClick={() => setPackToEdit(pack)}>
                    <Edit className="h-4 w-4 mr-2" />
                    Modifier
                  </Button>
                  
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive" size="sm" className="flex-1 min-w-[120px]">
                        <Trash2 className="h-4 w-4 mr-2" />
                        Supprimer
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
                        <AlertDialogDescription>
                          Êtes-vous sûr de vouloir supprimer le pack "{pack.name}" ? Cette action est irréversible.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Annuler</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleDelete(pack)}>Supprimer</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-gray-800 rounded-lg border border-gray-700">
              <p className="text-gray-400">Aucun pack de publications n'a encore été créé.</p>
          </div>
        )}
      </div>
      
      {/* Modale de Modification */}
      <Dialog open={!!packToEdit} onOpenChange={(isOpen) => !isOpen && setPackToEdit(null)}>
        <DialogContent className="bg-gray-800 border-gray-700">
          <DialogHeader><DialogTitle className="text-gray-100">Modifier le Pack "{packToEdit?.name}"</DialogTitle></DialogHeader>
          {packToEdit && <EditPackForm pack={packToEdit} allPublications={allPublications} onSuccess={handleSuccess} />}
        </DialogContent>
      </Dialog>
      
      {/* Conteneur pour les Toasts */}
      <div className="fixed top-6 right-6 z-50">
        {toasts.map((toastInfo) => (
          <ToastComponent key={toastInfo.id} {...toastInfo} onClose={removeToast} />
        ))}
      </div>
    </>
  );
}