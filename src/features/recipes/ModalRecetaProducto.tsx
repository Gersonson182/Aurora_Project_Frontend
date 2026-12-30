import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { mensajeError } from "../../lib/errores";
import { notificar } from "../../stores/useNotificationStore";
import type { Recipe } from "../../types";
import { calcularTotales, superaMaximo } from "../../utils/recetas";
import { useProductos } from "../productos/hooks";
import { useAgregarIngredientes } from "./hooks";

interface ModalRecetaProductoProps {
  etapaId: number;
  ingredientes: Recipe[];
  onClose: () => void;
}

const ModalRecetaProducto = ({ etapaId, ingredientes, onClose }: ModalRecetaProductoProps) => {
  const navigate = useNavigate();
  const { data: productos = [] } = useProductos();
  const agregar = useAgregarIngredientes();
  const [porcentajes, setPorcentajes] = useState<Record<number, string>>({});

  const disponibles = productos.filter((p) => !ingredientes.some((i) => i.producto === p.nombre));

  const handleAdd = () => {
    const nuevos = disponibles
      .filter((p) => porcentajes[p.id]?.trim())
      .map((p) => ({ etapaId, productId: p.id, porcentaje: Number(porcentajes[p.id]) }));

    if (nuevos.length === 0) return notificar("Por favor selecciona al menos un producto", "error");
    if (nuevos.some((n) => !(n.porcentaje > 0))) {
      return notificar("Los porcentajes deben ser mayores a 0", "error");
    }
    const total = nuevos.reduce((suma, n) => suma + n.porcentaje, calcularTotales(ingredientes).porcentaje);
    if (superaMaximo(total)) return notificar("El total de porcentaje no puede superar el 100%", "error");

    agregar.mutate(nuevos, {
      onSuccess: () => {
        notificar("Productos añadidos correctamente");
        onClose();
      },
      onError: (error) => notificar(mensajeError(error, "Error al añadir productos"), "error"),
    });
  };

  return (
    <div className="fixed inset-0 backdrop-blur-md bg-black/30 flex items-center justify-center">
      <div className="bg-white p-6 rounded shadow-lg w-2/4 max-h-[90vh] overflow-y-auto">
        <h2 className="text-lg font-bold mb-4">Añadir Productos a la Receta</h2>
        <table className="table-auto w-full mb-4">
          <thead>
            <tr className="bg-orange-500">
              <th className="px-4 py-2 text-white">Producto</th>
              <th className="px-4 py-2 text-white">% a añadir</th>
            </tr>
          </thead>
          <tbody>
            {disponibles.map((producto) => (
              <tr key={producto.id} className="border-t">
                <td className="px-4 py-2">{producto.nombre}</td>
                <td className="px-4 py-2">
                  <input
                    type="number"
                    step="any"
                    min="0"
                    max="100"
                    aria-label={`Porcentaje de ${producto.nombre}`}
                    value={porcentajes[producto.id] ?? ""}
                    onChange={(e) => setPorcentajes({ ...porcentajes, [producto.id]: e.target.value })}
                    className="border rounded px-2 py-1 w-full"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="flex justify-between mt-4">
          <button className="bg-orange-500 text-white px-4 py-2 rounded" disabled={agregar.isPending} onClick={handleAdd}>
            Añadir Productos
          </button>
          <button className="bg-gray-500 text-white px-4 py-2 rounded" onClick={() => navigate("/insumos/productos")}>
            ¿No encuentras el producto?
          </button>
          <button className="bg-red-500 text-white px-4 py-2 rounded" onClick={onClose}>
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalRecetaProducto;
