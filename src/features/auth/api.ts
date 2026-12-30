import apiClient from "../../services/ApiClient";
import type { Sesion } from "../../types";

export interface RegistroBody {
  rut: string;
  email: string;
  password: string;
}

export const loginUser = async (body: { rut: string; password: string }): Promise<Sesion> =>
  (await apiClient.post("/login/", body)).data;

export const registerUser = async (body: RegistroBody) =>
  (await apiClient.post("/register/", body)).data;
