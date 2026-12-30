import { FormEvent, useState } from "react";
import { mensajeError } from "../../lib/errores";
import { notificar } from "../../stores/useNotificationStore";
import type { EtapaCrecimiento } from "../../types";
import { useRepartirKilogramos } from "./hooks";

const ModalKilogramos = ({ etapa, onClose }: { etapa: EtapaCrecimiento; onClose: () => void }) => {
  const [valor, setValor] = useState("");
  const repartir = useRepartirKilogramos();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const kilos = Number(valor);
    if (!(kilos > 0)) return notificar("Ingresa un valor mayor a 0.", "error");

    repartir.mutate({ etapaId: etapa.id, kilos }, {
      onSuccess: () => {
        notificar("Kilogramos personalizados guardados.");
        onClose();
      },
      onError: (error) => notificar(mensajeError(error, "Error al guardar los kilogramos."), "error"),
    });
  };

  return (
    <div className="fixed inset-0 backdrop-blur-md bg-black/30 flex items-center justify-center">
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow-lg w-1/3">
        <h2 className="text-lg font-bold mb-4">Configurar Kilogramos Personalizados</h2>
        <p className="text-gray-600 mb-2">Etapa: <strong>{etapa.nombre}</strong></p>
        <input
          type="number"
          step="any"
          autoFocus
          className="border rounded px-2 py-1 w-full mb-4"
          placeholder="Ejemplo: 350"
          value={valor}
          onChange={(e) => setValor(e.target.value)}
        />
        <div className="flex justify-end space-x-4">
          <button type="button" className="bg-gray-500 text-white px-4 py-2 rounded" onClick={onClose}>
            Cancelar
          </button>
          <button className="bg-orange-500 text-white px-4 py-2 rounded" disabled={repartir.isPending}>
            Guardar
          </button>
        </div>
      </form>
    </div>
  );
};

export default ModalKilogramos;
