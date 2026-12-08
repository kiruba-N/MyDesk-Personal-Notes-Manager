import { useState } from "react";
import { X } from "lucide-react";
import { formatDate } from "../../utils/date";

const MAX_DESCRIPTION_LENGTH = 1000;

function NoteModalContent({ note, isSaving, onSave, onClose }) {
  const [title, setTitle] = useState(note?.title || "");
  const [description, setDescription] = useState(
    (note?.description || "").slice(0, MAX_DESCRIPTION_LENGTH)
  );

  const handleClose = () => {
    if (!isSaving) onClose();
  };

  const handleDescriptionChange = (e) => {
    setDescription(e.target.value.slice(0, MAX_DESCRIPTION_LENGTH));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isSaving) return;

    const trimmedTitle = title.trim();
    const trimmedDescription = description
      .slice(0, MAX_DESCRIPTION_LENGTH)
      .trim();

    if (!trimmedTitle || !trimmedDescription) {
      return;
    }

    onSave(trimmedTitle, trimmedDescription);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="animate-modal-in w-full max-w-lg rounded-xl bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-[#0F172A]">
              {note ? "Edit Note" : "Create New Note"}
            </h2>

            <p className="mt-1 text-xs text-[#64748B]">
              {note
                ? `Created on ${formatDate(note.createdAt, { day: "numeric" })}`
                : "Capture an idea, task or reminder. You can edit it anytime."}
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={isSaving}
            aria-label="Close modal"
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div>
            <label className="mb-2 block text-sm font-medium text-[#334155]">
              Note Title
            </label>

            <input
              type="text"
              name="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter note title"
              required
              disabled={isSaving}
              className="w-full rounded-lg border border-[#CBD5E1] px-4 py-3 text-sm outline-none focus:border-[#2563EB] disabled:bg-gray-50 disabled:text-gray-500"
            />
          </div>


          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-sm font-medium text-[#334155]">
                Description
              </label>

              <p
                className={`text-xs ${description.length >= MAX_DESCRIPTION_LENGTH
                    ? "font-medium text-amber-600"
                    : "text-[#64748B]"
                  }`}
              >
                {description.length}/{MAX_DESCRIPTION_LENGTH}
              </p>
            </div>

            <textarea
              name="description"
              value={description}
              onChange={handleDescriptionChange}
              maxLength={MAX_DESCRIPTION_LENGTH}
              placeholder="Write your note here..."
              rows={6}
              required
              disabled={isSaving}
              className="w-full resize-none rounded-lg border border-[#CBD5E1] px-4 py-3 text-sm outline-none focus:border-[#2563EB] disabled:bg-gray-50 disabled:text-gray-500"
            />
          </div>


          {/* Buttons */}
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={handleClose}
              disabled={isSaving}
              className="rounded-lg border border-[#CBD5E1] px-5 py-2.5 text-sm font-medium text-[#475569] hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving
                ? "Saving..."
                : note
                  ? "Save Changes"
                  : "Save Note"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function NoteModal({ isOpen, note, isSaving = false, onSave, onClose }) {
  if (!isOpen) return null;

  return (
    <NoteModalContent
      key={note?.id || "create"}
      note={note}
      isSaving={isSaving}
      onSave={onSave}
      onClose={onClose}
    />
  );
}

export default NoteModal;
