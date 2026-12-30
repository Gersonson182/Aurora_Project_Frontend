import type { Recipe } from "../types";

const sumar = (recetas: Recipe[], campo: (receta: Recipe) => number) =>
  recetas.reduce((total, receta) => total + campo(receta), 0);

export const calcularTotales = (recetas: Recipe[]) => {
  const porcentaje = sumar(recetas, (r) => r.porcentaje_tonelada);
  return {
    porcentaje,
    kilogramos: porcentaje * 10, // Una tonelada son 1000 kg
    kilogramosPersonalizados: sumar(recetas, (r) => r.kilogramos_personalizados),
    costoSinIva: sumar(recetas, (r) => r.costo_sin_iva),
    costoConIva: sumar(recetas, (r) => r.costo_con_iva),
  };
};

/** Redondea para que los decimales binarios no superen 100 por error. */
export const superaMaximo = (porcentaje: number) => Number(porcentaje.toFixed(6)) > 100;
