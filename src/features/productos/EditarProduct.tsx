import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ConfirmDialog from "../../components/ConfirmDialog";
import { mensajeError } from "../../lib/errores";
import { notificar } from "../../stores/useNotificationStore";
import type { ProductoBody } from "../../types";
import { useGuardarProducto, useProductos } from "./hooks";
import ProductoForm from "./ProductoForm";

const LISTA = "/insumos/productos";

const EditarProduct = () => {
  const id = Number(useParams().id);
  const navigate = useNavigate();
  const { data: productos, isPending } = useProductos();
  const guardar = useGuardarProducto();
  const [pendiente, setPendiente] = useState<ProductoBody | null>(null);

  if (isPending) return <p className="p-6">Cargando...</p>;

  const producto = productos?.find((p) => p.id === id);
  if (!producto) return <p className="p-6">No se encontró el producto.</p>;

  const handleConfirm = () => {
    if (!pendiente) return;
    guardar.mutate(
      { id, ...pendiente },
      {
        onSuccess: () => {
          notificar("Producto actualizado correctamente.");
          navigate(LISTA);
        },
        onError: (error) => notificar(mensajeError(error, "Error al actualizar producto."), "error"),
      },
    );
    setPendiente(null);
  };

  return (
    <div className="p-6">
      <h4 className="text-xl font-bold mb-4">Editar Producto</h4>
      <ProductoForm key={id} inicial={producto} onSubmit={setPendiente}>
        <button className="bg-orange-500 text-white px-4 py-2 rounded" disabled={guardar.isPending}>
          Guardar
        </button>
        <button type="button" className="bg-gray-500 text-white px-4 py-2 rounded" onClick={() => navigate(LISTA)}>
          Cancelar
        </button>
      </ProductoForm>
      {pendiente && (
        <ConfirmDialog
          message="¿Está seguro de que desea modificar este producto?"
          onConfirm={handleConfirm}
          onCancel={() => setPendiente(null)}
        />
      )}
    </div>
  );
};

export default EditarProduct;
