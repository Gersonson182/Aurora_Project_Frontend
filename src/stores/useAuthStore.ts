import { create } from "zustand";
import type { Sesion, Usuario } from "../types";

interface AuthStore {
  user: Usuario | null;
  token: string | null;
  iniciarSesion: (sesion: Sesion) => void;
  cerrarSesion: () => void;
}

const leerUsuario = (): Usuario | null => {
  try {
    return JSON.parse(localStorage.getItem("user") ?? "null");
  } catch {
    return null;
  }
};

export const useAuthStore = create<AuthStore>((set) => ({
  user: leerUsuario(),
  token: localStorage.getItem("access_token"),
  iniciarSesion: ({ access, refresh, user }) => {
    localStorage.setItem("access_token", access);
    localStorage.setItem("refresh_token", refresh);
    localStorage.setItem("user", JSON.stringify(user));
    set({ token: access, user });
  },
  cerrarSesion: () => {
    ["access_token", "refresh_token", "user"].forEach((clave) => localStorage.removeItem(clave));
    set({ token: null, user: null });
  },
}));
