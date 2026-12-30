import { useState } from "react";
import { mensajeError } from "../../lib/errores";
import { notificar } from "../../stores/useNotificationStore";
import { useCategorias, useGuardarCategoria } from "./hooks";
import { FaEdit, FaCheck, FaPlusCircle } from "react-icons/fa";

const CategoriaList = () => {
  const { data: categories = [], isError } = useCategorias();
  const guardar = useGuardarCategoria();

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editedValue, setEditedValue] = useState<string>("");
  const [newCategory, setNewCategory] = useState<string>("");

  // ✅ Editar categoría
  const handleEdit = (id: number, nombre: string) => {
    setEditingId(id);
    setEditedValue(nombre);
  };

  // ✅ Guardar cambios
  const handleSave = () => {
    if (editingId === null) return;
    if (!editedValue.trim()) return notificar("El nombre no puede estar vacío", "error");

    guardar.mutate({ id: editingId, nombre: editedValue.trim() }, {
      onSuccess: () => {
        notificar("Categoría actualizada correctamente");
        setEditingId(null);
      },
      onError: (error) => notificar(mensajeError(error, "Error al actualizar la categoría"), "error"),
    });
  };

  const handleAddCategory = () => {
    if (!newCategory.trim()) return notificar("El nombre no puede estar vacío", "error");

    guardar.mutate({ nombre: newCategory.trim() }, {
      onSuccess: () => {
        notificar("Categoría añadida correctamente");
        setNewCategory("");
      },
      onError: (error) => notificar(mensajeError(error, "Error al añadir la categoría"), "error"),
    });
  };

  return (
    <div className="p-6 bg-white shadow-md rounded-lg">
      <h2 className="text-xl font-bold mb-4">Gestión de Categorías</h2>
      {isError && <p className="text-red-500 mb-4">No se pudieron cargar las categorías.</p>}

      {/* ✅ Formulario para agregar nueva categoría */}
      <div className="mb-4 flex space-x-2">
        <input
          type="text"
          placeholder="Nueva categoría"
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
          className="border rounded px-2 py-1 w-full"
        />
        <button
          onClick={handleAddCategory}
          className="bg-orange-500 text-white px-4 py-2 rounded flex items-center"
        >
          <FaPlusCircle className="mr-2" />
          Añadir
        </button>
      </div>

      {/* ✅ Tabla de Categorías */}
      <table className="w-full border-collapse border border-gray-300">
        <thead>
          <tr className="bg-gray-200">
            <th className="px-4 py-2">Nombre</th>
            <th className="px-4 py-2">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {categories.map((cat) => (
            <tr key={cat.id} className="border-t">
              <td className="px-4 py-2">
                {editingId === cat.id ? (
                  <input
                    type="text"
                    value={editedValue}
                    onChange={(e) => setEditedValue(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSave()}
                    className="border rounded px-2 py-1 w-full"
                  />
                ) : (
                  cat.nombre
                )}
              </td>
              <td className="px-4 py-2">
                {editingId === cat.id ? (
                  <button onClick={handleSave} className="bg-green-500 text-white px-2 py-1 rounded">
                    <FaCheck /> Guardar
                  </button>
                ) : (
                  <button onClick={() => handleEdit(cat.id, cat.nombre)} className="bg-orange-500 text-white px-2 py-1 rounded">
                    <FaEdit /> Editar
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default CategoriaList;
