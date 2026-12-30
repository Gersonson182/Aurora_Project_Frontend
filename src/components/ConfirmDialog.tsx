interface ConfirmDialogProps {
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}

const ConfirmDialog = ({ message, onConfirm, onCancel }: ConfirmDialogProps) => (
  <div
    role="alertdialog"
    aria-modal="true"
    aria-label={message}
    className="fixed inset-0 flex items-center justify-center bg-gray-900/30 backdrop-blur-md"
  >
    <div className="bg-white p-6 rounded shadow-md">
      <p className="mb-4">{message}</p>
      <div className="flex justify-end space-x-4">
        <button onClick={onCancel} className="px-4 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400">
          Cancelar
        </button>
        <button onClick={onConfirm} className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600">
          Confirmar
        </button>
      </div>
    </div>
  </div>
);

export default ConfirmDialog;
