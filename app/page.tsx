"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuthStore } from "@/store/auth"
import { LoadingSpinner } from "@/components/ui/loading-spinner"


export default function HomePage() {
  const { isAuthenticated } = useAuthStore()
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    useAuthStore.persist.rehydrate()

    const timer = setTimeout(() => {
      setIsLoading(false)
      if (isAuthenticated) {
        router.push("/dashboard")
      } else {
        router.push("/login")
      }
    }, 100)

    return () => clearTimeout(timer)
  }, [isAuthenticated, router])

  // Affichage d'un spinner pendant la redirection
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-lime-500 rounded-full mb-4">
          <span className="text-2xl font-bold text-white">eK</span>
        </div>
        <LoadingSpinner size="lg" />
        <p className="text-muted-foreground mt-4">{isLoading ? "Initialisation..." : "Redirection en cours..."}</p>
      </div>
    </div>
  )
}
