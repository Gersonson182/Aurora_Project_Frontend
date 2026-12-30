import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createProvider, fetchProviders, updateProvider } from "./api";

const CLAVE = ["proveedores"];

export const useProveedores = () => useQuery({ queryKey: CLAVE, queryFn: fetchProviders });

export const useGuardarProveedor = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, nombre, contacto }: { id?: number; nombre: string; contacto: string }) =>
      id ? updateProvider(id, nombre, contacto) : createProvider(nombre, contacto),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: CLAVE }),
        queryClient.invalidateQueries({ queryKey: ["productos"] }),
      ]),
  });
};
