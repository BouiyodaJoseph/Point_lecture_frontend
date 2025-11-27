"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { adminEstablishmentService, adminSubscriptionService } from "@/services/admin";
import type { EstablishmentDto, SubscriptionDto, PublicationPackDto } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AddSubscriptionForm } from "@/components/admin/AddSubscriptionForm";
import { EditEstablishmentForm } from "@/components/admin/EditEstablishmentForm";
import { ArrowLeft, Edit, Trash2, KeyRound, User, PlusCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { ToastComponent } from "@/components/ui/toast";

/**
 * Page de détail d'un établissement dans le back-office admin.
 * Affiche les informations complètes et permet de gérer l'établissement et ses abonnements.
 */
export default function EstablishmentDetailPage() {
  // --- HOOKS ---
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const { toasts, toast, removeToast } = useToast();

  // --- ÉTATS ---
  const [establishment, setEstablishment] = useState<EstablishmentDto | null>(null);
  const [subscriptions, setSubscriptions] = useState<SubscriptionDto[]>([]);
  const [packs, setPacks] = useState<PublicationPackDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddSubModalOpen, setIsAddSubModalOpen] = useState(false);
  const [isEditEstModalOpen, setIsEditEstModalOpen] = useState(false);

  // --- LOGIQUE DE RÉCUPÉRATION DES DONNÉES ---
  const fetchData = useCallback(async () => {
    if (!id) return;
    try {
      setIsLoading(true);
      
      const estData = await adminEstablishmentService.getById(id);
      setEstablishment(estData);

      if (estData?.partnerId) {
        const [subData, packData] = await Promise.all([
          adminSubscriptionService.getByPartnerId(estData.partnerId),
          adminSubscriptionService.getAllPacks(),
        ]);
        setSubscriptions(subData);
        setPacks(packData);
      }
    } catch (error: any) {
      toast.error(error.message || "Erreur lors du chargement des données.");
      setEstablishment(null);
    } finally {
      setIsLoading(false);
    }
  }, [id, toast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // --- LOGIQUE DES ACTIONS ---
  const handleDelete = async () => {
    if (!id || !establishment) return;
    
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer l'établissement "${establishment.name}" ?\nCette action est irréversible.`)) {
        try {
          await adminEstablishmentService.deleteById(id);
          toast.success("Établissement supprimé avec succès.");
          router.push("/admin/establishments");
        } catch (error: any) {
          toast.error(error.message || "La suppression a échoué.");
        }
    }
  };

  const handleSubscriptionSuccess = () => {
    setIsAddSubModalOpen(false);
    fetchData();
    toast.success("Abonnement ajouté avec succès !");
  };

  const handleUpdateSuccess = () => {
    setIsEditEstModalOpen(false);
    fetchData();
  };

  // --- AFFICHAGE ---

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <Skeleton className="h-8 w-32 bg-gray-700" />
        <div className="space-y-2">
            <Skeleton className="h-10 w-64 bg-gray-700" />
            <Skeleton className="h-6 w-48 bg-gray-700" />
        </div>
        <Skeleton className="h-32 w-full bg-gray-800" />
        <Skeleton className="h-48 w-full bg-gray-800" />
      </div>
    );
  }

  if (!establishment) {
    return (
      <div>
        <Button variant="ghost" onClick={() => router.push("/admin/establishments")} className="mb-6">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour à la liste
        </Button>
        <div className="text-center py-10 bg-gray-800 rounded-lg">
            <h2 className="text-xl font-bold text-gray-200">Erreur</h2>
            <p className="text-gray-400 mt-2">Cet établissement n'a pas pu être trouvé.</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-8">
        {/* En-tête de la page */}
        <div>
            <Button variant="ghost" onClick={() => router.push("/admin/establishments")} className="mb-4 -ml-4">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour à la liste
            </Button>
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold text-white">{establishment.name}</h1>
                <div className="flex items-center gap-2 mt-2 text-gray-400">
                  <User className="h-4 w-4" />
                  <span>{establishment.partnerEmail}</span>
                </div>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <Dialog open={isEditEstModalOpen} onOpenChange={setIsEditEstModalOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline">
                      <Edit className="mr-2 h-4 w-4" /> Modifier
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="bg-gray-800 border-gray-700 text-gray-100">
                    <DialogHeader>
                      <DialogTitle className="text-gray-100">Modifier l'établissement</DialogTitle>
                    </DialogHeader>
                    <EditEstablishmentForm establishment={establishment} onSuccess={handleUpdateSuccess} />
                  </DialogContent>
                </Dialog>
                
                <Button variant="destructive" onClick={handleDelete}>
                  <Trash2 className="mr-2 h-4 w-4" /> Supprimer
                </Button>
              </div>
            </div>
        </div>

        {/* Carte des Détails */}
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-100">Détails</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div>
                <p className="text-gray-400">ID Établissement</p>
                <p className="font-mono text-gray-200 break-all">{establishment.id}</p>
              </div>
              <div>
                <p className="text-gray-400 flex items-center gap-2"><KeyRound className="h-4 w-4" /> Clé API</p>
                <p className="font-mono text-gray-200 break-all">{establishment.apiKey}</p>
              </div>
              <div>
                <p className="text-gray-400">Coordonnées</p>
                <p className="font-mono text-gray-200">Lat: {establishment.latitude}, Lon: {establishment.longitude}</p>
              </div>
              <div>
                <p className="text-gray-400">Rayon de Géorepérage</p>
                <p className="text-gray-200">{establishment.geofenceRadius} mètres</p>
              </div>
            </div>
        </div>

        {/* Carte des Abonnements */}
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-100">Abonnements</h2>
            <Dialog open={isAddSubModalOpen} onOpenChange={setIsAddSubModalOpen}>
              <DialogTrigger asChild>
                <Button className="bg-lime-500 hover:bg-lime-600">
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Ajouter un Abonnement
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-gray-800 border-gray-700 text-gray-100">
                <DialogHeader><DialogTitle className="text-gray-100">Nouvel Abonnement pour {establishment.name}</DialogTitle></DialogHeader>
                <AddSubscriptionForm partnerId={establishment.partnerId} packs={packs} onSuccess={handleSubscriptionSuccess} />
              </DialogContent>
            </Dialog> 
          </div>
          <ul className="space-y-2">
            {subscriptions.length > 0 ? (
              subscriptions.map(sub => (
                <li key={sub.id} className="bg-gray-700/50 p-3 rounded-md flex justify-between items-center">
                  <div>
                    <p className="font-semibold text-gray-100">{sub.packName}</p>
                    <p className="text-sm text-gray-400">
                      Actif du {new Date(sub.startDate).toLocaleDateString('fr-FR')} au {new Date(sub.endDate).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                </li>
              ))
            ) : (
              <p className="text-center text-gray-500 py-4">Ce partenaire n'a aucun abonnement actif.</p>
            )}
          </ul>
        </div>
      </div>
      
      {/* Conteneur pour les Toasts */}
      <div className="fixed top-6 right-6 z-50">
        {toasts.map((toastInfo) => (
          <ToastComponent key={toastInfo.id} {...toastInfo} onClose={removeToast} />
        ))}
      </div>
    </>
  );
}