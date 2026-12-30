import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ProductoBody } from "../../types";
import { createProduct, deactivateProduct, fetchProducts, updateProduct } from "./api";

const CLAVE = ["productos"];

export const useProductos = () => useQuery({ queryKey: CLAVE, queryFn: fetchProducts });

export const useGuardarProducto = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...body }: ProductoBody & { id?: number }) =>
      id ? updateProduct(id, body) : createProduct(body),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: CLAVE }),
        queryClient.invalidateQueries({ queryKey: ["recetas"] }),
      ]),
  });
};

export const useDesactivarProducto = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deactivateProduct,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: CLAVE }),
  });
};
