import { FormEvent, ReactNode, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaPlus } from "react-icons/fa";
import { notificar } from "../../stores/useNotificationStore";
import type { ProductoBody } from "../../types";
import { useCategorias } from "../categorias/hooks";
import { useProveedores } from "../proveedores/hooks";

interface ProductoFormProps {
  inicial?: ProductoBody;
  onSubmit: (producto: ProductoBody) => void;
  children: ReactNode; // Botones
}

const CAMPO = "border rounded px-2 py-1 w-full";

const ProductoForm = ({ inicial, onSubmit, children }: ProductoFormProps) => {
  const navigate = useNavigate();
  const { data: categorias = [] } = useCategorias();
  const { data: proveedores = [] } = useProveedores();
  const [nombre, setNombre] = useState(inicial?.nombre ?? "");
  const [precio, setPrecio] = useState(inicial?.precio_kilo.toString() ?? "");
  const [categoria, setCategoria] = useState(inicial?.categoria?.toString() ?? "");
  const [proveedor, setProveedor] = useState(inicial?.proveedor?.toString() ?? "");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!nombre.trim()) return notificar("El campo 'Nombre' no puede estar vacío.", "error");
    if (!(Number(precio) > 0)) {
      return notificar("El campo 'Precio por Kg' debe ser un número positivo.", "error");
    }
    onSubmit({
      nombre: nombre.trim(),
      precio_kilo: Number(precio),
      categoria: categoria ? Number(categoria) : null,
      proveedor: proveedor ? Number(proveedor) : null,
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <input type="text" placeholder="Nombre" value={nombre} className={`${CAMPO} mb-2`}
        onChange={(e) => setNombre(e.target.value)}
      />
      <input type="number" step="any" placeholder="Precio por Kg" value={precio} className={`${CAMPO} mb-2`}
        onChange={(e) => setPrecio(e.target.value)}
      />
      <div className="flex items-center gap-2 mb-2">
        <select aria-label="Categoría" value={categoria} className={CAMPO}
          onChange={(e) => setCategoria(e.target.value)}
        >
          <option value="">Seleccione una categoría</option>
          {categorias.map(({ id, nombre }) => <option key={id} value={id}>{nombre}</option>)}
        </select>
        <button type="button" aria-label="Gestionar categorías" onClick={() => navigate("/categorias")}
          className="bg-blue-500 text-white p-2 rounded-full hover:bg-blue-600"
        >
          <FaPlus />
        </button>
      </div>
      <div className="flex items-center gap-2 mb-4">
        <select aria-label="Proveedor" value={proveedor} className={CAMPO}
          onChange={(e) => setProveedor(e.target.value)}
        >
          <option value="">Seleccione un proveedor</option>
          {proveedores.map(({ id, nombre }) => <option key={id} value={id}>{nombre}</option>)}
        </select>
        <button type="button" aria-label="Gestionar proveedores" onClick={() => navigate("/proveedores")}
          className="bg-blue-500 text-white p-2 rounded-full hover:bg-blue-600"
        >
          <FaPlus />
        </button>
      </div>
      <div className="flex gap-4">{children}</div>
    </form>
  );
};

export default ProductoForm;
