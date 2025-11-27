"use client";
import { ProtectedRoute } from "@/components/auth/protected-route-admin"; // Un nouveau protecteur de route !
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { Header } from "@/components/dashboard/header"; // On peut réutiliser le header

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-900 text-gray-100"> {/* Thème sombre pour l'admin */}
        <div className="flex">
          <AdminSidebar />
          <div className="flex-1 lg:ml-64"> {/* Ajuster la marge pour la sidebar */}
            <Header title="Back-Office Admin" />
            <main className="p-6">{children}</main>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}