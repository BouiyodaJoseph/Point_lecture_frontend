"use client";
import { useEffect } from "react";

// =======================================================
// ==                 CORRECTION ICI                    ==
// =======================================================
// On importe le store depuis le dossier 'store', pas 'services'
import { useNotificationStore } from "@/store/notifications";
// =======================================================

import { Bell, BellRing } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import Link from "next/link";

export function NotificationBell() {
    const { notifications, unreadCount, fetchNotifications, markAsRead } = useNotificationStore();

    useEffect(() => {
        fetchNotifications();
        const interval = setInterval(fetchNotifications, 5 * 60 * 1000);
        return () => clearInterval(interval);
    }, [fetchNotifications]);

    const handleNotificationClick = (id: string) => {
        markAsRead(id);
    };

    // Le reste du code JSX est correct
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                    {unreadCount > 0 ? <BellRing className="h-5 w-5" /> : <Bell className="h-5 w-5" />}
                    {unreadCount > 0 && (
                        <span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-background" />
                    )}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
                {notifications.length === 0 ? (
                    <p className="p-4 text-sm text-muted-foreground">Aucune nouvelle notification.</p>
                ) : (
                    notifications.map(notif => (
                        <DropdownMenuItem key={notif.id} asChild>
                            <Link href={notif.link || "#"} onClick={() => handleNotificationClick(notif.id)}>
                                <div className="flex flex-col">
                                    <p className="text-sm font-medium">{notif.message}</p>
                                    <p className="text-xs text-muted-foreground">{new Date(notif.createdAt).toLocaleString('fr-FR')}</p>
                                </div>
                            </Link>
                        </DropdownMenuItem>
                    ))
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}