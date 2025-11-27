import { create } from "zustand";
import { notificationService } from "@/services/notifications"; // Ce service est à créer
import type { Notification } from "@/lib/types"; // Ce type est à créer

/**
 * Interface définissant l'état et les actions de notre store de notifications.
 */
interface NotificationState {
    notifications: Notification[];
    unreadCount: number;
    fetchNotifications: () => Promise<void>;
    markAsRead: (id: string) => Promise<void>;
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
    // --- ÉTAT INITIAL ---
    notifications: [],
    unreadCount: 0,

    // --- ACTIONS ---

    /**
     * Récupère les notifications non lues depuis le backend.
     */
    fetchNotifications: async () => {
        try {
            const notifications = await notificationService.getMyNotifications();
            set({ notifications, unreadCount: notifications.length });
        } catch (error) {
            console.error("Impossible de charger les notifications", error);
        }
    },

    /**
     * Marque une notification comme lue.
     * @param id L'ID de la notification à marquer.
     */
    markAsRead: async (id: string) => {
        // Mise à jour optimiste de l'UI : on retire la notif de la liste immédiatement.
        set(state => ({
            notifications: state.notifications.filter(n => n.id !== id),
            unreadCount: Math.max(0, state.unreadCount - 1),
        }));

        // Ensuite, on envoie la requête au backend en arrière-plan.
        try {
            await notificationService.markAsRead(id);
        } catch (error) {
            console.error("Erreur lors du marquage de la notification comme lue:", error);
            // Si l'appel échoue, on pourrait vouloir annuler la mise à jour optimiste
            // en rechargeant les notifications depuis le serveur.
            get().fetchNotifications();
        }
    },
}));