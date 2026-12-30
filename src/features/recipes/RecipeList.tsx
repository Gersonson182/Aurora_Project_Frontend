import { useState } from "react";
import { FaCheck, FaEdit, FaPlusCircle, FaTimes, FaTrash } from "react-icons/fa";
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import ConfirmDialog from "../../components/ConfirmDialog";
import { mensajeError } from "../../lib/errores";
import { notificar } from "../../stores/useNotificationStore";
import type { Recipe } from "../../types";
import { calcularTotales, superaMaximo } from "../../utils/recetas";
import {
  useActualizarReceta,
  useEliminarReceta,
  useEtapas,
  useExportarRecetas,
  useRecetas,
} from "./hooks";
import ModalKilogramos from "./ModalAdicional";
import ModalRecetaProducto from "./ModalRecetaProducto";

const COLORS = [
  "#FFBB28", "#FF8042", "#0088FE", "#00C49F", "#FF4560", "#775DD0",
  "#00E396", "#FEB019", "#FF6699", "#663399", "#FFC75F", "#F9A825",
];

/** Se puede editar el porcentaje o los kilos; el otro valor se calcula. */
interface Edicion {
  id: number;
  campo: "porcentaje" | "kilos";
  texto: string;
}

type Confirmacion =
  | { tipo: "guardar"; id: number; porcentaje: number }
  | { tipo: "eliminar"; id: number };

const porcentajeDe = ({ campo, texto }: Edicion) =>
  texto.trim() === "" ? NaN : campo === "kilos" ? Number(texto) / 10 : Number(texto);

const valorCampo = (edicion: Edicion, campo: Edicion["campo"]) => {
  if (edicion.campo === campo) return edicion.texto;
  const porcentaje = porcentajeDe(edicion);
  if (Number.isNaN(porcentaje)) return "";
  return Number((campo === "kilos" ? porcentaje * 10 : porcentaje).toFixed(4)).toString();
};

const RecipeList = () => {
  const { data: etapas = [] } = useEtapas();
  const { data: recetas = [], isPending, isError } = useRecetas();
  const actualizar = useActualizarReceta();
  const eliminar = useEliminarReceta();
  const exportar = useExportarRecetas();

  const [etapaId, setEtapaId] = useState<number | null>(null);
  const [edicion, setEdicion] = useState<Edicion | null>(null);
  const [confirmacion, setConfirmacion] = useState<Confirmacion | null>(null);
  const [modal, setModal] = useState<"productos" | "kilogramos" | null>(null);

  const etapa = etapas.find((e) => e.id === etapaId);
  const ingredientes = recetas.filter((r) => r.etapa_id === etapaId);
  const totales = calcularTotales(ingredientes);

  const pedirGuardado = (receta: Recipe) => {
    if (!edicion) return;
    const porcentaje = porcentajeDe(edicion);
    if (Number.isNaN(porcentaje) || porcentaje < 0) return notificar("Valor inválido", "error");
    if (superaMaximo(totales.porcentaje - receta.porcentaje_tonelada + porcentaje)) {
      return notificar("El total no puede superar el 100%", "error");
    }
    setConfirmacion({ tipo: "guardar", id: receta.id, porcentaje });
  };

  const handleConfirm = () => {
    if (!confirmacion) return;
    if (confirmacion.tipo === "guardar") {
      actualizar.mutate(confirmacion, {
        onSuccess: () => {
          notificar("Receta actualizada correctamente.");
          setEdicion(null);
        },
        onError: (error) => notificar(mensajeError(error, "Error al actualizar la receta."), "error"),
      });
    } else {
      eliminar.mutate(confirmacion.id, {
        onSuccess: () => notificar("Receta eliminada correctamente."),
        onError: (error) => notificar(mensajeError(error, "Error al eliminar la receta."), "error"),
      });
    }
    setConfirmacion(null);
  };

  const campoEditable = (campo: Edicion["campo"], etiqueta: string) =>
    edicion && (
      <input
        type="number"
        step="any"
        aria-label={etiqueta}
        autoFocus={campo === "porcentaje"}
        value={valorCampo(edicion, campo)}
        onChange={(e) => setEdicion({ ...edicion, campo, texto: e.target.value })}
      />
    );

  if (isPending) return <p>Cargando...</p>;
  if (isError) return <p className="text-red-500">No se pudieron cargar las recetas.</p>;

  return (
    <div>
      <div className="flex flex-wrap gap-4 mb-4">
        {etapas.map(({ id, nombre }) => (
          <button
            key={id}
            onClick={() => {
              setEtapaId(id);
              setEdicion(null);
            }}
            className={`px-4 py-2 rounded ${
              etapaId === id ? "bg-orange-500 text-white" : "bg-gray-200 text-gray-700"
            }`}
          >
            {nombre}
          </button>
        ))}
      </div>

      <div className="flex">
        <div className="w-2/3">
          <h3 className="text-lg font-semibold mb-4">DIETAS - {etapa?.nombre ?? "Selecciona una etapa"}</h3>

          {!etapa ? (
            <p className="text-gray-600">Por favor, selecciona una etapa para ver las recetas.</p>
          ) : (
            <>
              <table className="w-full border-collapse border border-gray-300">
                <thead>
                  <tr className="bg-gray-200">
                    <th>Producto</th>
                    <th>% Tonelada</th>
                    <th>Kilogramos</th>
                    <th>Costo Sin IVA</th>
                    <th>Costo IVA</th>
                    <th>Kg(Per.)</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {ingredientes.map((receta) => {
                    const editando = edicion?.id === receta.id;
                    return (
                      <tr key={receta.id}>
                        <td>{receta.producto}</td>
                        <td className="text-orange-500 font-bold">
                          {editando
                            ? campoEditable("porcentaje", "Porcentaje por tonelada")
                            : receta.porcentaje_tonelada.toFixed(2)}
                        </td>
                        <td className="text-orange-500 font-bold">
                          {editando
                            ? campoEditable("kilos", "Kilogramos por tonelada")
                            : `${(receta.porcentaje_tonelada * 10).toFixed(2)} kg`}
                        </td>
                        <td>${receta.costo_sin_iva.toFixed(2)}</td>
                        <td>${receta.costo_con_iva.toFixed(2)}</td>
                        <td className="text-blue-500 font-bold">
                          {receta.kilogramos_personalizados.toFixed(2)} kg
                        </td>
                        <td className="space-x-2">
                          {editando ? (
                            <>
                              <button aria-label="Guardar" onClick={() => pedirGuardado(receta)}>
                                <FaCheck />
                              </button>
                              <button aria-label="Cancelar edición" onClick={() => setEdicion(null)}>
                                <FaTimes />
                              </button>
                            </>
                          ) : (
                            <button
                              aria-label={`Editar ${receta.producto}`}
                              onClick={() =>
                                setEdicion({
                                  id: receta.id,
                                  campo: "porcentaje",
                                  texto: receta.porcentaje_tonelada.toString(),
                                })
                              }
                            >
                              <FaEdit />
                            </button>
                          )}
                          <button
                            aria-label={`Eliminar ${receta.producto}`}
                            onClick={() => setConfirmacion({ tipo: "eliminar", id: receta.id })}
                          >
                            <FaTrash />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  <tr className="font-bold bg-gray-100">
                    <td>Totales</td>
                    <td>{totales.porcentaje.toFixed(2)}%</td>
                    <td>{totales.kilogramos.toFixed(2)} kg</td>
                    <td>${totales.costoSinIva.toFixed(2)}</td>
                    <td>${totales.costoConIva.toFixed(2)}</td>
                    <td>{totales.kilogramosPersonalizados.toFixed(2)} kg</td>
                    <td></td>
                  </tr>
                </tbody>
              </table>

              <div className="mt-6 flex space-x-4">
                <button
                  className="bg-orange-500 text-white px-4 py-2 rounded flex items-center"
                  onClick={() => setModal("productos")}
                >
                  <FaPlusCircle className="mr-2" />
                  Añadir Producto
                </button>
                <button
                  className="bg-blue-500 text-white px-4 py-2 rounded flex items-center"
                  onClick={() => setModal("kilogramos")}
                >
                  <FaPlusCircle className="mr-2" />
                  Personalizar Kg Dieta
                </button>
                <button
                  className="bg-green-500 text-white px-4 py-2 rounded"
                  disabled={exportar.isPending}
                  onClick={() =>
                    exportar.mutate(undefined, {
                      onError: () => notificar("Error al exportar las recetas.", "error"),
                    })
                  }
                >
                  Exportar a Excel
                </button>
              </div>
            </>
          )}
        </div>

        <div className="w-1/3 flex items-center justify-center">
          <ResponsiveContainer width="100%" height={400}>
            <PieChart>
              <Pie
                data={ingredientes.map((r) => ({ name: r.producto, value: r.porcentaje_tonelada }))}
                innerRadius={50}
                outerRadius={100}
                dataKey="value"
              >
                {ingredientes.map((receta, i) => (
                  <Cell key={receta.id} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {etapa && modal === "productos" && (
        <ModalRecetaProducto etapaId={etapa.id} ingredientes={ingredientes} onClose={() => setModal(null)} />
      )}
      {etapa && modal === "kilogramos" && (
        <ModalKilogramos etapa={etapa} onClose={() => setModal(null)} />
      )}
      {confirmacion && (
        <ConfirmDialog
          message={
            confirmacion.tipo === "guardar"
              ? "¿Deseas guardar los cambios?"
              : "¿Estás seguro de eliminar este producto de la receta?"
          }
          onConfirm={handleConfirm}
          onCancel={() => setConfirmacion(null)}
        />
      )}
    </div>
  );
};

export default RecipeList;
