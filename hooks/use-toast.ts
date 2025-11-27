"use client";

// CORRECTION : Importer 'useMemo'
import { useState, useCallback, useMemo } from "react";
import type { Toast } from "@/components/ui/toast";

export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((toast: Omit<Toast, "id">) => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { ...toast, id }]);
  }, []); // Cette fonction est stable

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []); // Cette fonction est stable

  // CORRECTION : Utiliser 'useMemo' pour mémoriser l'objet 'toast'
  // Cet objet ne sera recréé que si la fonction 'addToast' change (ce qui n'arrive jamais).
  const toast = useMemo(() => ({
    success: (message: string, title?: string) => addToast({ message, title, type: "success" }),
    error: (message: string, title?: string) => addToast({ message, title, type: "error" }),
    warning: (message: string, title?: string) => addToast({ message, title, type: "warning" }),
    info: (message: string, title?: string) => addToast({ message, title, type: "info" }),
  }), [addToast]); // La dépendance est stable

  return {
    toasts,
    toast,
    removeToast,
  };
}