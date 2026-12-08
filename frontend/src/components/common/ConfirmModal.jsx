import { X } from "lucide-react";

function ConfirmModal({
  isOpen,
  title,
  message,
  confirmLabel = "Delete",
  loadingLabel = "Deleting...",
  cancelLabel = "Cancel",
  showCloseButton = false,
  isLoading = false,
  onConfirm,
  onClose,
}) {
  if (!isOpen) return null;

  const handleClose = () => {
    if (!isLoading) onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="animate-modal-in w-full max-w-sm rounded-xl bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#0F172A]">
            {title}
          </h2>

          {showCloseButton && (
            <button
              type="button"
              onClick={handleClose}
              disabled={isLoading}
              aria-label="Close"
              className="rounded-lg p-1 text-[#64748B] hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <X size={20} />
            </button>
          )}
        </div>

        <p className="mt-2 text-sm text-[#64748B]">
          {message}
        </p>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={handleClose}
            disabled={isLoading}
            className="rounded-lg border border-[#CBD5E1] px-4 py-2 text-sm font-medium text-[#475569] hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {cancelLabel}
          </button>

          <button
            type="button"
            onClick={() => {
              if (!isLoading) onConfirm();
            }}
            disabled={isLoading}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? loadingLabel : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmModal;
