import { useEffect } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import { queryClient } from "./lib/query";
import { useAuthStore } from "./stores/useAuthStore";

const INACTIVITY_LIMIT = 5 * 60 * 1000; // 5 minutos
const EVENTOS = ["mousemove", "keydown", "click"] as const;

const tokenVigente = (token: string | null) => {
  if (!token) return false;
  try {
    return (jwtDecode(token).exp ?? 0) * 1000 > Date.now();
  } catch {
    return false;
  }
};

const PrivateRoute = () => {
  const { token, cerrarSesion } = useAuthStore();
  const vigente = tokenVigente(token);

  useEffect(() => {
    if (!vigente) {
      cerrarSesion();
      queryClient.clear(); // El próximo usuario no debe ver datos del anterior
      return;
    }

    let timeout = setTimeout(cerrarSesion, INACTIVITY_LIMIT);
    const reiniciar = () => {
      clearTimeout(timeout);
      timeout = setTimeout(cerrarSesion, INACTIVITY_LIMIT);
    };
    EVENTOS.forEach((evento) => window.addEventListener(evento, reiniciar));

    return () => {
      clearTimeout(timeout);
      EVENTOS.forEach((evento) => window.removeEventListener(evento, reiniciar));
    };
  }, [vigente, cerrarSesion]);

  return vigente ? <Outlet /> : <Navigate to="/login" replace />;
};

export default PrivateRoute;
