import { FormEvent, useState } from "react";
import ConfirmDialog from "../../components/ConfirmDialog";
import { mensajeError } from "../../lib/errores";
import { notificar } from "../../stores/useNotificationStore";
import type { FiltroHistorial } from "../../types";
import { useDetalleHistorial, useEtapas, useHistorial, useRestaurarReceta } from "./hooks";

// La API envía solo el día. Sin la hora, el navegador lo leería en UTC y mostraría el día anterior.
const formatearDia = (dia: string) =>
  new Date(`${dia}T00:00:00`).toLocaleDateString("es-CL", { dateStyle: "long" });

const HistoricoDietas = () => {
  const { data: etapas = [] } = useEtapas();
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [etapaId, setEtapaId] = useState("");
  const [filtro, setFiltro] = useState<FiltroHistorial | null>(null);
  const [historicoId, setHistoricoId] = useState<number | null>(null);
  const [confirmando, setConfirmando] = useState(false);

  const historial = useHistorial(filtro);
  const { data: detalle } = useDetalleHistorial(historicoId);
  const restaurar = useRestaurarReceta();

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    if (!fechaInicio || !fechaFin) return notificar("Debes seleccionar ambas fechas.", "error");
    if (!etapaId) return notificar("Debes seleccionar una etapa.", "error");
    setHistoricoId(null);
    setFiltro({ fechaInicio, fechaFin, etapaId: Number(etapaId) });
  };

  const handleRestore = () => {
    if (historicoId === null) return;
    restaurar.mutate(historicoId, {
      onSuccess: () => notificar("Receta restaurada correctamente"),
      onError: (error) => notificar(mensajeError(error, "Error al restaurar receta"), "error"),
    });
    setConfirmando(false);
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Histórico de Dietas</h1>

      <form onSubmit={handleSearch} className="flex space-x-4 mb-6">
        <input type="date" aria-label="Desde" value={fechaInicio} className="border rounded p-2"
          onChange={(e) => setFechaInicio(e.target.value)}
        />
        <input type="date" aria-label="Hasta" value={fechaFin} className="border rounded p-2"
          onChange={(e) => setFechaFin(e.target.value)}
        />
        <select aria-label="Etapa" value={etapaId} className="border rounded p-2"
          onChange={(e) => setEtapaId(e.target.value)}
        >
          <option value="">Seleccionar Etapa</option>
          {etapas.map(({ id, nombre }) => <option key={id} value={id}>{nombre}</option>)}
        </select>
        <button className="bg-blue-500 text-white px-4 py-2 rounded">Buscar</button>
      </form>

      {historial.isLoading && <p>Cargando...</p>}
      {historial.isError && <p className="text-red-500">No se pudo cargar el historial.</p>}
      {historial.data?.length === 0 && <p>No se encontraron cambios de ingredientes.</p>}

      {!!historial.data?.length && (
        <div>
          <h2 className="text-lg font-bold mb-2">Cambios de Ingredientes</h2>
          {historial.data.map((cambio) => (
            <div key={cambio.id} className="mb-4">
              <h3 className="font-semibold">{new Date(cambio.fecha_creacion).toLocaleString("es-CL")}</h3>
              <p>
                {cambio.producto_modificado.producto_nombre} - Antes:{" "}
                {cambio.porcentaje_total_anterior?.toFixed(2) ?? "N/A"}% → Ahora:{" "}
                {cambio.porcentaje_total_actual.toFixed(2)}%
              </p>
              <button className="bg-gray-300 px-3 py-1 rounded" onClick={() => setHistoricoId(cambio.id)}>
                Ver Receta Completa
              </button>
            </div>
          ))}
        </div>
      )}

      {detalle && (
        <div className="mt-6">
          <h2 className="text-lg font-bold mb-2">Dieta Histórica</h2>
          <p className="text-sm">
            <strong>Fecha de actualización:</strong> {formatearDia(detalle.fecha_actualizacion)}
          </p>
          <p className="text-sm"><strong>Etapa:</strong> {detalle.etapa}</p>

          <table className="w-full border-collapse border border-gray-300 mt-4">
            <thead>
              <tr className="bg-gray-200">
                <th className="border p-2">Producto</th>
                <th className="border p-2">% Tonelada</th>
                <th className="border p-2">Kilogramos Personalizado</th>
                <th className="border p-2">Costo Sin IVA</th>
                <th className="border p-2">Costo Con IVA</th>
              </tr>
            </thead>
            <tbody>
              {detalle.ingredientes.map((ing) => (
                <tr key={ing.producto_id} className="text-center">
                  <td className="border p-2">{ing.producto_nombre}</td>
                  <td className="border p-2">{ing.porcentaje_tonelada.toFixed(2)}%</td>
                  <td className="border p-2">{ing.kilogramos ? `${ing.kilogramos.toFixed(2)} kg` : "N/A"}</td>
                  <td className="border p-2">${(ing.costo_sin_iva ?? 0).toFixed(2)}</td>
                  <td className="border p-2">${(ing.costo_con_iva ?? 0).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <button
            className="bg-orange-400 text-white px-4 py-2 rounded mt-4"
            disabled={restaurar.isPending}
            onClick={() => setConfirmando(true)}
          >
            Restablecer Dieta
          </button>
        </div>
      )}

      {confirmando && (
        <ConfirmDialog
          message="¿Estás seguro de que quieres restablecer esta dieta?"
          onConfirm={handleRestore}
          onCancel={() => setConfirmando(false)}
        />
      )}
    </div>
  );
};

export default HistoricoDietas;
