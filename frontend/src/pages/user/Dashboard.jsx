import { useState } from "react";
import { Link } from "react-router-dom";
import {
  FileText,
  Clock,
  Plus,
  ArrowRight,
  Pencil,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "../../hooks/useAuth";
import useNotes from "../../hooks/useNotes";
import { formatRelativeTime } from "../../utils/date";
import NoteModal from "../../components/notes/NoteModal";
import ConfirmModal from "../../components/common/ConfirmModal";

// Greeting based on current time
function getGreeting() {
  const hour = new Date().getHours();

  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";

  return "Good evening";
}

function Dashboard() {
  const { user } = useAuth();
  const {
    notes,
    loading,
    loadError,
    isSaving,
    isDeleting,
    refetchNotes,
    saveNote,
    deleteNote,
  } = useNotes({
    loadErrorMessage: "Unable to load your notes.",
    createSuccessMessage: "Note created successfully!",
    updateSuccessMessage: "Note updated successfully!",
    deleteSuccessMessage: "Note deleted successfully!",
    saveErrorMessage: "Unable to save note.",
    deleteErrorMessage: "Unable to delete note.",
  });

  const [now] = useState(() => Date.now());
  const [editingNote, setEditingNote] = useState(null);
  const [deletingNote, setDeletingNote] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const formattedDate = new Date(now).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  // Latest five notes, newest first
  const recentNotes = [...notes]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )
    .slice(0, 5);

  // Notes created in the last seven days
  const recent7DaysCount = notes.filter((note) => {
    const difference = now - new Date(note.createdAt).getTime();
    return difference >= 0 && difference <= 7 * 24 * 60 * 60 * 1000;
  }).length;

  const latestNote = recentNotes[0] || null;

  function openCreateModal() {
    setEditingNote(null);
    setIsModalOpen(true);
  }

  function openEditModal(note) {
    setEditingNote(note);
    setIsModalOpen(true);
  }

  function closeModal() {
    if (isSaving) return;
    setIsModalOpen(false);
    setEditingNote(null);
  }

  async function handleSaveNote(title, description) {
    const result = await saveNote(title, description, editingNote);
    if (result.ok) {
      closeModal();
    }
  }

  async function handleDeleteNote() {
    if (!deletingNote) {
      toast.error("Unable to find the selected note.");
      return;
    }

    const deleted = await deleteNote(deletingNote.id);
    if (deleted) {
      setDeletingNote(null);
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-[1200px]">
        {/* Welcome section */}
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-sm font-medium text-[#64748B]">
              {formattedDate}
            </p>

            <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
              {getGreeting()}, {user?.fullName || "User"}
            </h1>

            <p className="mt-2 text-sm text-[#64748B] sm:text-base">
              Here's what you've been working on lately.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex w-fit items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-[#1D4ED8]"
          >
            <Plus size={16} />
            Create New Note
          </button>
        </div>

        {/* Dashboard overview */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Summary column */}
          <div className="order-1 grid grid-cols-2 gap-4 lg:order-2 lg:col-span-4 lg:grid-cols-1 lg:gap-5">
            {/* Total notes */}
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-sm sm:p-5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="text-[13px] font-medium text-[#64748B]">
                  Total notes
                </span>

                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
                  <FileText size={16} />
                </div>
              </div>

              <div className="mb-1.5 text-[28px] font-bold leading-none text-[#0F172A]">
                {loading ? "..." : notes.length}
              </div>

              <p className="mb-4 text-[12.5px] text-[#64748B]">
                Saved in your workspace
              </p>

              <Link
                to="/my-notes"
                className="group inline-flex items-center gap-1 text-[13px] font-medium text-[#2563EB] hover:text-[#1D4ED8]"
              >
                <span>View all notes</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>

            {/* Recently created */}
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-sm sm:p-5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="text-[13px] font-medium text-[#64748B]">
                  Recently created
                </span>

                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#ECFDF5] text-[#10B981]">
                  <Clock size={16} />
                </div>
              </div>

              <div className="mb-1.5 text-[28px] font-bold leading-none text-[#0F172A]">
                {loading ? "..." : recent7DaysCount}
              </div>

              <p className="mb-4 text-[12.5px] text-[#64748B]">
                In the last 7 days
              </p>

              <div className="flex items-center justify-between gap-2 border-t border-[#F1F5F9] pt-3 text-[12px]">
                {latestNote ? (
                  <>
                    <span className="truncate text-[#64748B]">
                      Latest:{" "}
                      <strong className="font-medium text-[#0F172A]">
                        {latestNote.title}
                      </strong>
                    </span>

                    <span className="shrink-0 text-[#94A3B8]">
                      {formatRelativeTime(latestNote.createdAt)}
                    </span>
                  </>
                ) : (
                  <span className="text-[#94A3B8]">
                    {loading ? "Loading notes..." : "No notes yet"}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Recent notes */}
          <div className="order-2 lg:order-1 lg:col-span-8">
            <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-sm">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-[#F1F5F9] px-5 py-4 sm:px-6">
                <div>
                  <h3 className="text-[15px] font-semibold text-[#0F172A]">
                    Recent notes
                  </h3>

                  <p className="mt-0.5 text-[12px] text-[#64748B]">
                    Your latest 5 notes, newest first
                  </p>
                </div>

                {notes.length > 0 && (
                  <Link
                    to="/my-notes"
                    className="text-[13px] font-medium text-[#2563EB] hover:text-[#1D4ED8]"
                  >
                    View all
                  </Link>
                )}
              </div>

              {/* Loading state */}
              {loading ? (
                <div className="px-6 py-16 text-center text-[13px] text-[#64748B]">
                  Loading your notes...
                </div>
              ) : loadError ? (
                /* Error state */
                <div className="flex flex-col items-center px-6 py-16 text-center">
                  <p className="mb-4 text-[13px] text-[#64748B]">
                    Unable to load your notes. Please try again.
                  </p>

                  <button
                    type="button"
                    onClick={refetchNotes}
                    className="rounded-lg bg-[#2563EB] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#1D4ED8]"
                  >
                    Try again
                  </button>
                </div>
              ) : recentNotes.length > 0 ? (
                <div className="divide-y divide-[#F1F5F9]">
                  {recentNotes.map((note) => (
                    <div
                      key={note.id}
                      className="group px-5 py-4 transition-colors hover:bg-[#F8FAFC] sm:px-6"
                    >
                      <div className="mb-1 flex items-center justify-between gap-3">
                        <h4 className="min-w-0 truncate text-[14px] font-semibold text-[#0F172A] transition-colors group-hover:text-[#2563EB]">
                          {note.title}
                        </h4>

                        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
                          <span className="hidden text-[12px] text-[#94A3B8] sm:inline">
                            {formatRelativeTime(note.createdAt)}
                          </span>

                          {/* Edit and Delete */}
                          <div className="flex items-center gap-1 text-[#94A3B8]">
                            <button
                              type="button"
                              onClick={() => openEditModal(note)}
                              title="Edit note"
                              className="rounded-md p-1.5 transition-colors hover:bg-[#EFF6FF] hover:text-[#2563EB]"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => setDeletingNote(note)}
                              title="Delete note"
                              className="rounded-md p-1.5 transition-colors hover:bg-[#FEF2F2] hover:text-[#EF4444]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>

                      <p className="line-clamp-1 text-[13px] text-[#64748B]">
                        {note.description}
                      </p>

                      <span className="mt-1 block text-[11px] text-[#94A3B8] sm:hidden">
                        {formatRelativeTime(note.createdAt)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                /* Empty state */
                <div className="flex flex-col items-center px-6 py-16 text-center">
                  <div className="mb-3.5 flex h-11 w-11 items-center justify-center rounded-xl bg-[#F1F5F9] text-[#64748B]">
                    <FileText size={20} />
                  </div>

                  <h4 className="text-[14.5px] font-semibold text-[#0F172A]">
                    No notes yet
                  </h4>

                  <p className="mt-1 mb-5 max-w-[300px] text-[13px] text-[#64748B]">
                    Your recent notes will show up here. Start with a
                    quick idea, a to-do or something you want to remember.
                  </p>

                  <button
                    type="button"
                    onClick={openCreateModal}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#1D4ED8]"
                  >
                    <Plus size={16} />
                    Create your first note
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Reusable Create/Edit Modal */}
      <NoteModal
        isOpen={isModalOpen}
        note={editingNote}
        isSaving={isSaving}
        onSave={handleSaveNote}
        onClose={closeModal}
      />

      {/* Reusable Delete Modal */}
      <ConfirmModal
        isOpen={Boolean(deletingNote)}
        title="Delete Note?"
        isLoading={isDeleting}
        message={
          <>
            Are you sure you want to delete{" "}
            <span className="font-semibold text-[#334155]">
              "{deletingNote?.title}"
            </span>
            ? This action cannot be undone.
          </>
        }
        onConfirm={handleDeleteNote}
        onClose={() => {
          if (!isDeleting) setDeletingNote(null);
        }}
      />
    </div>
  );
}

export default Dashboard;
