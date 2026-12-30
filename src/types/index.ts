export interface NotificationType {
  message: string;
  type: "success" | "error";
}

export interface Usuario {
  rut: string;
  email: string;
  role: string;
}

export interface Sesion {
  access: string;
  refresh: string;
  user: Usuario;
}

export interface EtapaCrecimiento {
  id: number;
  nombre: string;
  semana_inicial: number;
  semana_final: number;
}

/** Un ingrediente de la receta de una etapa. */
export interface Recipe {
  id: number;
  producto: string;
  etapa_id: number;
  porcentaje_tonelada: number;
  costo_sin_iva: number;
  costo_con_iva: number;
  kilogramos_personalizados: number;
}

export interface CambioIngrediente {
  id: number;
  producto_modificado: { producto_id: number; producto_nombre: string };
  porcentaje_total_anterior: number | null;
  porcentaje_total_actual: number;
  fecha_creacion: string;
}

export interface FiltroHistorial {
  fechaInicio: string;
  fechaFin: string;
  etapaId: number;
}

export interface IngredienteDetalle {
  producto_id: number;
  producto_nombre: string;
  porcentaje_tonelada: number;
  kilogramos: number | null;
  costo_sin_iva: number | null;
  costo_con_iva: number | null;
}

export interface DetalleHistoricoReceta {
  receta_id: number;
  etapa: string;
  fecha_actualizacion: string;
  ingredientes: IngredienteDetalle[];
  porcentaje_total: number;
}

export interface ProductoBody {
  nombre: string;
  precio_kilo: number;
  categoria: number | null;
  proveedor: number | null;
}

export interface Product extends ProductoBody {
  id: number;
  categoria_nombre?: string;
  proveedor_nombre?: string;
}

export interface Categoria {
  id: number;
  nombre: string;
}

export interface Proveedor {
  id: number;
  nombre: string;
  contacto: string;
}
