import { useMutation } from "@tanstack/react-query";
import { useAuthStore } from "../../stores/useAuthStore";
import { loginUser, registerUser } from "./api";

export const useLogin = () =>
  useMutation({
    mutationFn: loginUser,
    onSuccess: (sesion) => useAuthStore.getState().iniciarSesion(sesion),
  });

export const useRegistro = () => useMutation({ mutationFn: registerUser });
