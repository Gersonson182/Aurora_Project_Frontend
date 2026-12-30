import { isAxiosError } from "axios";

/** Primer mensaje que devuelve la API, o el texto por defecto si no hay. */
export const mensajeError = (error: unknown, porDefecto: string): string => {
  if (!isAxiosError(error) || (error.response?.status ?? 500) >= 500) return porDefecto;

  let valor: unknown = error.response?.data;
  while (valor && typeof valor === "object") valor = Object.values(valor)[0];
  return typeof valor === "string" ? valor : porDefecto;
};
