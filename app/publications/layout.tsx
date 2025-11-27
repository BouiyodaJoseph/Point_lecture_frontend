"use client"

import type React from "react"

import { ProtectedRoute } from "@/components/auth/protected-route"
import { Sidebar } from "@/components/dashboard/sidebar"
import { Header } from "@/components/dashboard/header"

interface PublicationsLayoutProps {
  children: React.ReactNode
}

export default function PublicationsLayout({ children }: PublicationsLayoutProps) {
  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background">
        <div className="flex">
          <Sidebar />
          <div className="flex-1 lg:ml-0">
            <Header title="Mes publications" />
            <main className="p-6">{children}</main>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  )
}
