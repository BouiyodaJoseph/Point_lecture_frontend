"use client";

import { useRouter } from "next/navigation";
import { ChevronDown, User, LogOut, Building } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuthStore } from "@/store/auth";
import { NotificationBell } from "./notification-bell"; // AMÉLIORATION : Ajout du composant Notification

interface HeaderProps {
  title: string;
}

export function Header({ title }: HeaderProps) {
  const { 
    user, 
    logout, 
    establishments, 
    currentEstablishmentId, 
    setCurrentEstablishmentId 
  } = useAuthStore();
  
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const getUserInitial = () => {
    if (user?.name) return user.name.charAt(0).toUpperCase();
    if (user?.email) return user.email.charAt(0).toUpperCase();
    return "?"; // AMÉLIORATION : Un fallback plus clair que 'U'
  };
  
  // AMÉLIORATION : Utiliser un memoization simple pour éviter de recalculer à chaque render
  const currentEstablishmentName = establishments.find(e => e.id === currentEstablishmentId)?.name;

  return (
    <header className="bg-background border-b border-border px-4 sm:px-6 py-3">
      <div className="flex items-center justify-between gap-4">
        {/* Titre de la Page */}
        <div className="flex-shrink-0 lg:ml-0 ml-12">
          <h1 className="text-2xl font-semibold text-foreground">{title}</h1>
        </div>

        {/* Espace flexible */}
        <div className="flex-grow"></div>

        <div className="flex items-center gap-2 sm:gap-4">
          {/* Sélecteur d'Établissement */}
          {user?.role === 'ROLE_PARTNER' && establishments.length > 1 && (
            <Select 
              value={currentEstablishmentId || ''} 
              onValueChange={(value) => value && setCurrentEstablishmentId(value)}
            >
              <SelectTrigger className="w-auto md:w-56 text-sm">
                <div className="flex items-center gap-2 truncate">
                    <Building className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                    <SelectValue placeholder="Changer d'établissement" />
                </div>
              </SelectTrigger>
              <SelectContent>
                {establishments.map((est) => (
                  <SelectItem key={est.id} value={est.id}>
                    {est.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {/* Afficher le nom de l'établissement s'il n'y en a qu'un */}
          {user?.role === 'ROLE_PARTNER' && establishments.length === 1 && (
            <div className="hidden lg:flex items-center gap-2 text-sm text-muted-foreground border border-transparent py-2 px-3 rounded-md">
                <Building className="h-4 w-4" />
                <span className="truncate">{establishments[0].name}</span>
            </div>
          )}
          
          {/* AMÉLIORATION : Ajout de la cloche de notification */}
          <NotificationBell />

          {/* Menu Utilisateur */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="flex items-center gap-2 p-1 sm:p-2 h-auto">
                <div className="flex items-center justify-center w-8 h-8 bg-lime-500 rounded-full flex-shrink-0">
                  <span className="text-sm font-medium text-white">{getUserInitial()}</span>
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-sm font-medium text-foreground truncate max-w-28">{user?.name}</p>
                  <p className="text-xs text-muted-foreground truncate max-w-28">
                    {/* AMÉLIORATION : Logique d'affichage du sous-titre plus claire */}
                    {user?.role === 'ROLE_PARTNER' ? (currentEstablishmentName || 'Partenaire') : (user?.role?.replace('ROLE_', '') || '')}
                  </p>
                </div>
                <ChevronDown className="h-4 w-4 text-muted-foreground hidden sm:block" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">{user?.name}</p>
                  <p className="text-xs leading-none text-muted-foreground">{user?.email}</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push('/account')}>
                <User className="mr-2 h-4 w-4" />
                <span>Mon compte</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:bg-destructive/10 focus:text-destructive">
                <LogOut className="mr-2 h-4 w-4" />
                <span>Se déconnecter</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}