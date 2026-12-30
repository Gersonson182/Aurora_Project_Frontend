import { create } from "zustand";
import type { NotificationType } from "../types";

interface NotificationStore {
  notification: NotificationType | null;
  ocultar: () => void;
}

export const useNotificationStore = create<NotificationStore>((set) => ({
  notification: null,
  ocultar: () => set({ notification: null }),
}));

/** Muestra un aviso desde cualquier parte de la aplicación. */
export const notificar = (message: string, type: NotificationType["type"] = "success") =>
  useNotificationStore.setState({ notification: { message, type } });
