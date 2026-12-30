import apiClient from "../../services/ApiClient";
import type {
  CambioIngrediente,
  DetalleHistoricoReceta,
  EtapaCrecimiento,
  FiltroHistorial,
  Recipe,
} from "../../types";

export const fetchEtapas = async (): Promise<EtapaCrecimiento[]> =>
  (await apiClient.get("/etapas/")).data;

export const fetchRecipes = async (): Promise<Recipe[]> =>
  (await apiClient.get("/recetas/detalles/")).data;

export interface IngredienteNuevo {
  etapaId: number;
  productId: number;
  porcentaje: number;
}

export const addProductToRecipe = async ({ etapaId, productId, porcentaje }: IngredienteNuevo) => {
  await apiClient.post("/recetas/", {
    etapa: etapaId,
    producto: productId,
    porcentaje_tonelada: porcentaje,
  });
};

export const updateRecipe = async ({ id, porcentaje }: { id: number; porcentaje: number }) => {
  await apiClient.patch(`/recetas/${id}/`, { porcentaje_tonelada: porcentaje });
};

export const deleteRecipe = async (id: number) => {
  await apiClient.delete(`/recetas/${id}/`);
};

export const updateKilogramos = async ({ etapaId, kilos }: { etapaId: number; kilos: number }) => {
  await apiClient.patch(`/recetas/update_kilogramos/${etapaId}/`, {
    kilogramos_personalizados: kilos,
  });
};

export const exportRecipes = async (): Promise<Blob> =>
  (await apiClient.get("/export/datos/", { responseType: "blob" })).data;

export const fetchHistorial = async (filtro: FiltroHistorial): Promise<CambioIngrediente[]> =>
  (
    await apiClient.get("/historico/recetas/", {
      params: {
        fecha_inicio: filtro.fechaInicio,
        fecha_fin: filtro.fechaFin,
        etapa_id: filtro.etapaId,
      },
    })
  ).data;

export const fetchDetalleHistorial = async (id: number): Promise<DetalleHistoricoReceta> =>
  (await apiClient.get(`/historico/receta/${id}/`)).data;

export const restoreRecipe = async (historicoId: number) => {
  await apiClient.post("/recetas/restaurar/", { historico_receta_id: historicoId });
};
