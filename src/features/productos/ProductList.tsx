import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaEdit, FaTrash } from "react-icons/fa";
import ConfirmDialog from "../../components/ConfirmDialog";
import { mensajeError } from "../../lib/errores";
import { notificar } from "../../stores/useNotificationStore";
import type { ProductoBody } from "../../types";
import { useDesactivarProducto, useGuardarProducto, useProductos } from "./hooks";
import ProductoForm from "./ProductoForm";

const ProductList = () => {
  const navigate = useNavigate();
  const { data: productos = [], isPending, isError } = useProductos();
  const guardar = useGuardarProducto();
  const desactivar = useDesactivarProducto();
  const [idAEliminar, setIdAEliminar] = useState<number | null>(null);
  const [version, setVersion] = useState(0); // Cambiar la key vacía el formulario

  const handleAdd = (producto: ProductoBody) =>
    guardar.mutate(producto, {
      onSuccess: () => {
        notificar("Producto añadido correctamente.");
        setVersion((v) => v + 1);
      },
      onError: (error) => notificar(mensajeError(error, "Error al añadir producto."), "error"),
    });

  const handleDelete = () => {
    if (idAEliminar === null) return;
    desactivar.mutate(idAEliminar, {
      onSuccess: () => notificar("Producto desactivado correctamente."),
      onError: (error) => notificar(mensajeError(error, "Error al desactivar producto."), "error"),
    });
    setIdAEliminar(null);
  };

  return (
    <div className="p-6">
      <h4 className="text-xl font-bold mb-4">Gestión de Productos</h4>

      <div className="p-4 border rounded-md bg-gray-100 mb-6">
        <h4 className="text-md font-semibold mb-2">Añadir Producto</h4>
        <ProductoForm key={version} onSubmit={handleAdd}>
          <button className="bg-orange-500 text-white px-4 py-2 rounded" disabled={guardar.isPending}>
            Añadir Producto
          </button>
        </ProductoForm>
      </div>

      {isPending && <p>Cargando...</p>}
      {isError && <p className="text-red-500">No se pudieron cargar los productos.</p>}

      <table className="w-full border-collapse border border-gray-300 text-center">
        <thead>
          <tr className="bg-gray-200">
            <th>Nombre</th>
            <th>Precio por Kg</th>
            <th>Categoría</th>
            <th>Proveedor</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {productos.map((producto) => (
            <tr key={producto.id}>
              <td>{producto.nombre}</td>
              <td>${producto.precio_kilo.toFixed(2)}</td>
              <td>{producto.categoria_nombre ?? "N/A"}</td>
              <td>{producto.proveedor_nombre ?? "N/A"}</td>
              <td className="flex justify-center items-center gap-4">
                <button aria-label={`Editar ${producto.nombre}`}
                  className="bg-orange-500 text-white p-2 rounded-full hover:bg-orange-600"
                  onClick={() => navigate(`/insumos/productos/editar/${producto.id}`)}
                >
                  <FaEdit />
                </button>
                <button aria-label={`Eliminar ${producto.nombre}`}
                  className="bg-red-500 text-white p-2 rounded-full hover:bg-red-600"
                  onClick={() => setIdAEliminar(producto.id)}
                >
                  <FaTrash />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {idAEliminar !== null && (
        <ConfirmDialog
          message="¿Estás seguro de eliminar este producto?"
          onConfirm={handleDelete}
          onCancel={() => setIdAEliminar(null)}
        />
      )}
    </div>
  );
};

export default ProductList;
