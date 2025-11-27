"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
// CORRECTION : Importer l'icône 'Package'
import { Building, LayoutDashboard, Menu, Package, Users, X } from "lucide-react"; 
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

// Définition des liens de navigation spécifiques à l'administration
const adminNavigation = [
  {
    name: "Dashboard Admin",
    href: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Établissements",
    href: "/admin/establishments",
    icon: Building,
  },
  {
    name: "Utilisateurs",
    href: "/admin/users",
    icon: Users,
  },
  // =======================================================
  // ==                CORRECTION : NOUVEAU LIEN            ==
  // =======================================================
  {
    name: "Packs de Publications",
    href: "/admin/packs",
    icon: Package,
  },
];

/**
 * Barre de navigation latérale pour la section Back-Office Admin.
 */
export function AdminSidebar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  return (
    <>
      {/* Bouton pour ouvrir/fermer le menu sur mobile */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <Button
          variant="outline"
          size="icon"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="bg-gray-800 border-gray-700 hover:bg-gray-700"
        >
          <span className="sr-only">Ouvrir le menu</span>
          {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>

      {/* Fond sombre semi-transparent quand le menu mobile est ouvert */}
      {isMobileMenuOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/60 z-30" 
          onClick={() => setIsMobileMenuOpen(false)} 
        />
      )}

      {/* La Sidebar elle-même */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-64 bg-gray-900 border-r border-gray-800",
          "transform transition-transform duration-300 ease-in-out",
          "lg:translate-x-0 lg:static lg:inset-0",
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo et Titre */}
          <div className="flex items-center gap-3 px-6 h-16 border-b border-gray-800">
            <div className="flex items-center justify-center w-8 h-8 bg-lime-500 rounded-lg">
              <span className="text-lg font-bold text-white">eK</span>
            </div>
            <div>
              <h1 className="text-md font-semibold text-gray-100">eKiosque</h1>
              <p className="text-xs text-gray-400">Back-Office</p>
            </div>
          </div>

          {/* Liens de Navigation */}
          <nav className="flex-1 px-4 py-6">
            <ul className="space-y-1">
              {adminNavigation.map((item) => {
                const isActive = pathname.startsWith(item.href);
                return (
                  <li key={item.name}>
                    <Link
                      href={item.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                        "focus:outline-none focus:ring-2 focus:ring-lime-500",
                        isActive
                          ? "bg-lime-500 text-white"
                          : "text-gray-300 hover:bg-gray-700 hover:text-white"
                      )}
                    >
                      <item.icon className="h-4 w-4" />
                      {item.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Section optionnelle en bas de la sidebar */}
          <div className="px-4 py-4 border-t border-gray-800">
             {/* Vide pour l'instant */}
          </div>
        </div>
      </aside>
    </>
  );
}