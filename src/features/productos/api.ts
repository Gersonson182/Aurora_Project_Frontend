import apiClient from "../../services/ApiClient";
import type { Product, ProductoBody } from "../../types";

export const fetchProducts = async (): Promise<Product[]> =>
  (await apiClient.get("/productos/")).data;

export const createProduct = async (body: ProductoBody): Promise<Product> =>
  (await apiClient.post("/productos/", body)).data;

export const updateProduct = async (id: number, body: ProductoBody): Promise<Product> =>
  (await apiClient.patch(`/productos/${id}/`, body)).data;

export const deactivateProduct = async (id: number) => {
  await apiClient.patch(`/productos/${id}/desactivar/`);
};
