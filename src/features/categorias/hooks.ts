import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createCategory, fetchCategories, updateCategory } from "./api";

const CLAVE = ["categorias"];

export const useCategorias = () => useQuery({ queryKey: CLAVE, queryFn: fetchCategories });

export const useGuardarCategoria = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, nombre }: { id?: number; nombre: string }) =>
      id ? updateCategory(id, nombre) : createCategory(nombre),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: CLAVE }),
        queryClient.invalidateQueries({ queryKey: ["productos"] }),
      ]),
  });
};
