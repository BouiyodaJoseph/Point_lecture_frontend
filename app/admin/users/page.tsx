"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { adminUserService } from "@/services/admin";
import { useAuthStore } from "@/store/auth";
import type { UserDto } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  AlertDialog, 
  AlertDialogAction, 
  AlertDialogCancel, 
  AlertDialogContent, 
  AlertDialogDescription, 
  AlertDialogFooter, 
  AlertDialogHeader, 
  AlertDialogTitle, 
  AlertDialogTrigger 
} from "@/components/ui/alert-dialog";
import { CreateUserForm } from "@/components/admin/CreateUserForm";
import { EditUserForm } from "@/components/admin/EditUserForm";
import { PlusCircle, User, Shield, Edit, Trash2, UserCheck } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { ToastComponent } from "@/components/ui/toast";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const { toasts, toast, removeToast } = useToast();
  const [userToEdit, setUserToEdit] = useState<UserDto | null>(null);
  const [userToDelete, setUserToDelete] = useState<UserDto | null>(null);

  const { impersonate } = useAuthStore();
  const router = useRouter();

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await adminUserService.getAll();
      setUsers(data);
    } catch (error: any) {
      toast.error(error.message || "Erreur lors du chargement des utilisateurs.");
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);
  
  const handleCreationSuccess = () => {
    setIsCreateModalOpen(false);
    toast.success("Utilisateur créé avec succès !");
    fetchData();
  };

  const handleUpdateSuccess = () => {
    setUserToEdit(null);
    toast.success("Utilisateur mis à jour avec succès !");
    fetchData();
  };

  const handleDelete = async () => {
    if (!userToDelete) return;
    try {
        await adminUserService.deleteById(userToDelete.id);
        toast.success(`L'utilisateur "${userToDelete.name}" a été supprimé.`);
        fetchData();
    } catch (error: any) {
        toast.error(error.message || "La suppression a échoué.");
    } finally {
        setUserToDelete(null);
    }
  };

  const handleImpersonate = async (user: UserDto) => {
    if (window.confirm(`Vous allez vous connecter en tant que ${user.name}. Continuer ?`)) {
      try {
        await impersonate(user.id);
        router.push("/dashboard");
      } catch (error: any) {
        toast.error(error.message || "L'impersonation a échoué.");
      }
    }
  };

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-100">Gestion des Utilisateurs</h1>
            <p className="mt-1 text-gray-400">Créez et gérez les comptes administrateurs et partenaires.</p>
          </div>
          
          {/* Modale de Création d'Utilisateur */}
          <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
            <DialogTrigger asChild>
              <Button className="bg-lime-500 hover:bg-lime-600">
                <PlusCircle className="mr-2 h-4 w-4" />
                Créer un utilisateur
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-gray-800 border-gray-700 text-gray-100">
              <DialogHeader>
                <DialogTitle className="text-gray-100">Nouvel Utilisateur</DialogTitle>
              </DialogHeader>
              <CreateUserForm onSuccess={handleCreationSuccess} />
            </DialogContent>
          </Dialog>
        </div>

        <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-100 mb-4">Liste des utilisateurs</h2>
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-16 w-full bg-gray-700" />
              <Skeleton className="h-16 w-full bg-gray-700" />
            </div>
          ) : (
            <ul className="space-y-3">
              {users.length > 0 ? (
                users.map(user => (
                  <li key={user.id} className="bg-gray-700/50 p-4 rounded-md border border-gray-600 flex justify-between items-center">
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-600">
                        <User className="h-5 w-5 text-gray-300" />
                      </div>
                      <div>
                        <p className="font-semibold text-white">{user.name}</p>
                        <p className="text-sm text-gray-400">{user.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2 text-xs font-medium px-2 py-1 rounded-full bg-gray-600 text-gray-300">
                        <Shield className="h-3 w-3" />
                        {user.role.replace('ROLE_', '')}
                      </div>
                      <div className="flex items-center gap-2">
                        {user.role === 'ROLE_PARTNER' && (
                            <Button variant="outline" size="icon" onClick={() => handleImpersonate(user)} title={`Se connecter en tant que ${user.name}`}>
                                <UserCheck className="h-4 w-4" />
                            </Button>
                        )}
                        <Button variant="outline" size="icon" onClick={() => setUserToEdit(user)} title={`Modifier ${user.name}`}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <AlertDialog onOpenChange={(isOpen) => !isOpen && setUserToDelete(null)}>
                          <AlertDialogTrigger asChild>
                             <Button variant="destructive" size="icon" onClick={() => setUserToDelete(user)} title={`Supprimer ${user.name}`}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
                              <AlertDialogDescription>
                                Êtes-vous sûr de vouloir supprimer l'utilisateur "{userToDelete?.name}" ({userToDelete?.email}) ? Cette action est irréversible.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Annuler</AlertDialogCancel>
                              <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/80">Supprimer</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  </li>
                ))
              ) : (
                <p className="text-center text-gray-500 py-8">Aucun utilisateur trouvé.</p>
              )}
            </ul>
          )}
        </div>
      </div>
      
      {/* Modale de modification */}
      <Dialog open={!!userToEdit} onOpenChange={(isOpen) => !isOpen && setUserToEdit(null)}>
        <DialogContent className="bg-gray-800 border-gray-700 text-gray-100">
          <DialogHeader>
            <DialogTitle className="text-gray-100">Modifier l'utilisateur : {userToEdit?.name}</DialogTitle>
          </DialogHeader>
          {userToEdit && <EditUserForm user={userToEdit} onSuccess={handleUpdateSuccess} />}
        </DialogContent>
      </Dialog>
      
      <div className="fixed top-6 right-6 z-50">
        {toasts.map((toastInfo) => (
          <ToastComponent key={toastInfo.id} {...toastInfo} onClose={removeToast} />
        ))}
      </div>
    </>
  );
}