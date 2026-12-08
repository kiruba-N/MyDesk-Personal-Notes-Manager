import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import api from "../services/api";
import NotesContext from "./notesContextInstance";
import useSubmitLock from "../hooks/useSubmitLock";

function formatNote(note) {
  return {
    ...note,
    id: note._id,
  };
}

export function NotesProvider({ children }) {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const { isSubmitting: isSaving, run: runSave } = useSubmitLock();
  const { isSubmitting: isDeleting, run: runDelete } = useSubmitLock();

  const loadNotes = useCallback(async () => {
    const response = await api.get("/notes");
    return response.data.notes.map(formatNote);
  }, []);

  useEffect(() => {
    let active = true;

    loadNotes()
      .then((fetchedNotes) => {
        if (!active) return;
        setNotes(fetchedNotes);
        setLoadError(false);
      })
      .catch((error) => {
        if (!active) return;
        console.error("Failed to fetch notes:", error);
        setLoadError(true);
        toast.error(
          error.response?.data?.message || "Failed to load notes."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [loadNotes]);

  const refetchNotes = useCallback(
    async (loadErrorMessage = "Failed to load notes.") => {
      try {
        setLoading(true);
        setLoadError(false);
        const fetchedNotes = await loadNotes();
        setNotes(fetchedNotes);
      } catch (error) {
        console.error("Failed to fetch notes:", error);
        setLoadError(true);
        toast.error(
          error.response?.data?.message || loadErrorMessage
        );
      } finally {
        setLoading(false);
      }
    },
    [loadNotes]
  );

  const saveNote = useCallback(
    async (
      title,
      description,
      editingNote = null,
      {
        createSuccessMessage = "Note created successfully!",
        updateSuccessMessage = "Note updated successfully!",
        saveErrorMessage = "Unable to save note.",
      } = {}
    ) => {
      const result = await runSave(async () => {
        const trimmedTitle = title.trim();
        const trimmedDescription = description.trim();

        if (!trimmedTitle || !trimmedDescription) {
          toast.error("Please enter both title and description.");
          return { ok: false, isNew: false };
        }

        try {
          if (editingNote) {
            const response = await api.put(`/notes/${editingNote.id}`, {
              title: trimmedTitle,
              description: trimmedDescription,
            });

            const updatedNote = formatNote(response.data.note);

            setNotes((currentNotes) =>
              currentNotes.map((note) =>
                note.id === updatedNote.id ? updatedNote : note
              )
            );

            toast.success(updateSuccessMessage);
            return { ok: true, isNew: false };
          }

          const response = await api.post("/notes", {
            title: trimmedTitle,
            description: trimmedDescription,
          });

          const newNote = formatNote(response.data.note);
          setNotes((currentNotes) => [newNote, ...currentNotes]);
          toast.success(createSuccessMessage);
          return { ok: true, isNew: true };
        } catch (error) {
          console.error("Failed to save note:", error);
          toast.error(error.response?.data?.message || saveErrorMessage);
          return { ok: false, isNew: false };
        }
      });

      return result ?? { ok: false, isNew: false };
    },
    [runSave]
  );

  const deleteNote = useCallback(
    async (
      noteId,
      {
        deleteSuccessMessage = "Note deleted successfully!",
        deleteErrorMessage = "Unable to delete note.",
      } = {}
    ) => {
      if (!noteId) return false;

      const result = await runDelete(async () => {
        try {
          await api.delete(`/notes/${noteId}`);
          setNotes((currentNotes) =>
            currentNotes.filter((note) => note.id !== noteId)
          );
          toast.success(deleteSuccessMessage);
          return true;
        } catch (error) {
          console.error("Failed to delete note:", error);
          toast.error(error.response?.data?.message || deleteErrorMessage);
          return false;
        }
      });

      return result ?? false;
    },
    [runDelete]
  );

  return (
    <NotesContext.Provider
      value={{
        notes,
        loading,
        loadError,
        isSaving,
        isDeleting,
        refetchNotes,
        saveNote,
        deleteNote,
      }}
    >
      {children}
    </NotesContext.Provider>
  );
}
