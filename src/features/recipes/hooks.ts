import { skipToken, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { FiltroHistorial } from "../../types";
import {
  addProductToRecipe,
  deleteRecipe,
  exportRecipes,
  fetchDetalleHistorial,
  fetchEtapas,
  fetchHistorial,
  fetchRecipes,
  IngredienteNuevo,
  restoreRecipe,
  updateKilogramos,
  updateRecipe,
} from "./api";

export const useEtapas = () =>
  useQuery({ queryKey: ["etapas"], queryFn: fetchEtapas, staleTime: Infinity });

export const useRecetas = () => useQuery({ queryKey: ["recetas"], queryFn: fetchRecipes });

export const useHistorial = (filtro: FiltroHistorial | null) =>
  useQuery({
    queryKey: ["historial", filtro],
    queryFn: filtro ? () => fetchHistorial(filtro) : skipToken,
  });

export const useDetalleHistorial = (id: number | null) =>
  useQuery({
    queryKey: ["historial", "detalle", id],
    queryFn: id ? () => fetchDetalleHistorial(id) : skipToken,
  });

/** Toda mutación de recetas vuelve a pedir la receta y su historial. */
const useMutacionReceta = <T,>(mutationFn: (datos: T) => Promise<void>) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    // También tras un error: al agregar varios productos, algunos pudieron guardarse.
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["recetas"] }),
        queryClient.invalidateQueries({ queryKey: ["historial"] }),
      ]),
  });
};

export const useAgregarIngredientes = () =>
  useMutacionReceta(async (ingredientes: IngredienteNuevo[]) => {
    for (const ingrediente of ingredientes) await addProductToRecipe(ingrediente);
  });

export const useActualizarReceta = () => useMutacionReceta(updateRecipe);
export const useEliminarReceta = () => useMutacionReceta(deleteRecipe);
export const useRepartirKilogramos = () => useMutacionReceta(updateKilogramos);
export const useRestaurarReceta = () => useMutacionReceta(restoreRecipe);

export const useExportarRecetas = () =>
  useMutation({
    mutationFn: exportRecipes,
    onSuccess: (archivo) => {
      const url = URL.createObjectURL(archivo);
      const enlace = document.createElement("a");
      enlace.href = url;
      enlace.download = "recetas_completas.xlsx";
      enlace.click();
      URL.revokeObjectURL(url);
    },
  });
