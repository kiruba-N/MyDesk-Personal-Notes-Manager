import { useCallback, useContext } from "react";
import NotesContext from "../context/notesContextInstance";

export default function useNotes({
  loadErrorMessage = "Failed to load notes.",
  createSuccessMessage = "Note created successfully!",
  updateSuccessMessage = "Note updated successfully!",
  deleteSuccessMessage = "Note deleted successfully!",
  saveErrorMessage = "Unable to save note.",
  deleteErrorMessage = "Unable to delete note.",
} = {}) {
  const context = useContext(NotesContext);

  if (!context) {
    throw new Error("useNotes must be used within a NotesProvider");
  }

  const {
    notes,
    loading,
    loadError,
    isSaving,
    isDeleting,
    refetchNotes: contextRefetch,
    saveNote: contextSave,
    deleteNote: contextDelete,
  } = context;

  const refetchNotes = useCallback(
    () => contextRefetch(loadErrorMessage),
    [contextRefetch, loadErrorMessage]
  );

  const saveNote = useCallback(
    (title, description, editingNote = null) =>
      contextSave(title, description, editingNote, {
        createSuccessMessage,
        updateSuccessMessage,
        saveErrorMessage,
      }),
    [
      contextSave,
      createSuccessMessage,
      updateSuccessMessage,
      saveErrorMessage,
    ]
  );

  const deleteNote = useCallback(
    (noteId) =>
      contextDelete(noteId, {
        deleteSuccessMessage,
        deleteErrorMessage,
      }),
    [contextDelete, deleteSuccessMessage, deleteErrorMessage]
  );

  return {
    notes,
    loading,
    loadError,
    isSaving,
    isDeleting,
    refetchNotes,
    saveNote,
    deleteNote,
  };
}
