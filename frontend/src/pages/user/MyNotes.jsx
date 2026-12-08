import { useState, useMemo } from "react";
import {
  FileText,
  Search,
  Plus,
  LayoutGrid,
  List,
  Calendar,
  Pencil,
  Trash2,
  ChevronDown,
} from "lucide-react";

import NoteModal from "../../components/notes/NoteModal";
import ConfirmModal from "../../components/common/ConfirmModal";
import SearchInput from "../../components/common/SearchInput";
import Pagination from "../../components/common/Pagination";
import useDebounce from "../../hooks/useDebounce";
import useNotes from "../../hooks/useNotes";
import usePagination from "../../hooks/usePagination";
import { formatDate, formatRelativeOrExact } from "../../utils/date";

const NOTES_PER_PAGE = 10;

function NoteActionButtons({ note, onEdit, onDelete }) {
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={() => onEdit(note)}
        title="Edit note"
        aria-label={`Edit ${note.title}`}
        className="p-1.5 text-[#94A3B8] hover:text-[#2563EB] hover:bg-[#EFF6FF] rounded-md transition-colors"
      >
        <Pencil size={16} />
      </button>

      <button
        type="button"
        onClick={() => onDelete(note)}
        title="Delete note"
        aria-label={`Delete ${note.title}`}
        className="p-1.5 text-[#94A3B8] hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
}

function MyNotes() {
  const {
    notes,
    loading: isLoading,
    loadError,
    isSaving,
    isDeleting,
    refetchNotes: fetchNotes,
    saveNote,
    deleteNote,
  } = useNotes({
    loadErrorMessage: "Failed to load notes.",
    createSuccessMessage: "New note created successfully.",
    updateSuccessMessage: "Note updated successfully.",
    deleteSuccessMessage: "Note deleted successfully.",
    saveErrorMessage: "Failed to save note.",
    deleteErrorMessage: "Failed to delete note.",
  });

  // Toolbar states
  const [viewMode, setViewMode] = useState("grid");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");

  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [deletingNote, setDeletingNote] = useState(null);

  // Search and sort notes
  const filteredNotes = useMemo(() => {
    const query = debouncedSearchQuery.trim().toLowerCase();

    const searchedNotes = query
      ? notes.filter(
          (note) =>
            note.title.toLowerCase().includes(query) ||
            note.description.toLowerCase().includes(query)
        )
      : notes;

    return [...searchedNotes].sort((a, b) => {
      if (sortOrder === "newest") {
        return new Date(b.createdAt) - new Date(a.createdAt);
      }

      if (sortOrder === "oldest") {
        return new Date(a.createdAt) - new Date(b.createdAt);
      }

      return a.title.localeCompare(b.title);
    });
  }, [notes, debouncedSearchQuery, sortOrder]);

  const {
    currentPage,
    setCurrentPage,
    resetPage,
    totalPages,
    paginatedItems: paginatedNotes,
    startItem: startNote,
    endItem: endNote,
  } = usePagination(filteredNotes, NOTES_PER_PAGE);

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    resetPage();
  };

  const handleSortChange = (value) => {
    setSortOrder(value);
    resetPage();
  };

  const openCreateModal = () => {
    setEditingNote(null);
    setIsModalOpen(true);
  };

  const openEditModal = (note) => {
    setEditingNote(note);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (isSaving) return;
    setIsModalOpen(false);
    setEditingNote(null);
  };

  const handleSaveNote = async (title, description) => {
    const result = await saveNote(title, description, editingNote);
    if (result.ok) {
      if (result.isNew) resetPage();
      closeModal();
    }
  };

  const confirmDelete = async () => {
    if (!deletingNote) return;

    const deleted = await deleteNote(deletingNote.id);
    if (deleted) {
      setDeletingNote(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-4 sm:p-6 lg:p-8">
      {/* Page Title and Create Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
            My Notes
          </h1>

          <p className="text-sm text-[#64748B] mt-1">
            {notes.length} {notes.length === 1 ? "note" : "notes"} in your
            workspace
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors"
        >
          <Plus size={17} />
          Create new note
        </button>
      </div>

      {/* Search, Sort and View Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <SearchInput
          value={searchQuery}
          onChange={handleSearchChange}
          placeholder="Search by title or description"
          className="w-full max-w-md"
        />

        {/* Sort and View Toggle */}
        <div className="flex items-center gap-2.5 self-end sm:self-auto">
          <div className="relative">
            <select
              value={sortOrder}
              onChange={(e) => handleSortChange(e.target.value)}
              className="appearance-none bg-white border border-[#E2E8F0] rounded-lg pl-3.5 pr-9 py-2.5 text-sm text-[#475569] font-medium outline-none focus:border-[#2563EB] cursor-pointer"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="title">Title (A–Z)</option>
            </select>

            <ChevronDown
              size={16}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] pointer-events-none"
            />
          </div>

          <div className="inline-flex bg-white border border-[#E2E8F0] rounded-lg p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              title="Grid view"
              aria-label="Grid view"
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === "grid"
                  ? "bg-[#EFF6FF] text-[#2563EB]"
                  : "text-[#94A3B8] hover:text-[#475569]"
              }`}
            >
              <LayoutGrid size={17} />
            </button>

            <button
              type="button"
              onClick={() => setViewMode("list")}
              title="List view"
              aria-label="List view"
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === "list"
                  ? "bg-[#EFF6FF] text-[#2563EB]"
                  : "text-[#94A3B8] hover:text-[#475569]"
              }`}
            >
              <List size={17} />
            </button>
          </div>
        </div>
      </div>

      {/* Search Result Information */}
      {debouncedSearchQuery.trim() !== "" && notes.length > 0 && (
        <p className="text-xs text-[#64748B] mb-4">
          {filteredNotes.length}{" "}
          {filteredNotes.length === 1 ? "result" : "results"} for "
          {debouncedSearchQuery}"
        </p>
      )}

      {/* Loading State */}
      {isLoading ? (
        <div className="bg-white border border-[#E2E8F0] rounded-xl py-20 text-center">
          <p className="text-sm text-[#64748B]">
            Loading your notes...
          </p>
        </div>
      ) : loadError ? (
        /* Loading Error */
        <div className="bg-white border border-[#E2E8F0] rounded-xl py-20 px-6 flex flex-col items-center justify-center text-center">
          <h3 className="text-base font-semibold text-[#0F172A]">
            Unable to load notes
          </h3>

          <p className="text-sm text-[#64748B] mt-1 mb-5">
            Please check your connection and try again.
          </p>

          <button
            type="button"
            onClick={fetchNotes}
            className="px-4 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium rounded-lg transition-colors"
          >
            Try again
          </button>
        </div>
      ) : notes.length === 0 ? (
        /* Empty Workspace */
        <div className="bg-white border border-[#E2E8F0] rounded-xl py-20 px-6 flex flex-col items-center justify-center text-center">
          <div className="w-12 h-12 rounded-xl bg-[#F1F5F9] text-[#64748B] flex items-center justify-center mb-4">
            <FileText size={22} />
          </div>

          <h3 className="text-base font-semibold text-[#0F172A]">
            Your workspace is empty
          </h3>

          <p className="text-sm text-[#64748B] max-w-sm mt-1 mb-6">
            Notes you create will live here. Jot down a meeting takeaway, a
            reading list or tomorrow's to-dos.
          </p>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors"
          >
            <Plus size={17} />
            Create new note
          </button>
        </div>
      ) : filteredNotes.length === 0 ? (
        /* No Search Results */
        <div className="bg-white border border-[#E2E8F0] rounded-xl py-20 px-6 flex flex-col items-center justify-center text-center">
          <div className="w-12 h-12 rounded-xl bg-[#F1F5F9] text-[#64748B] flex items-center justify-center mb-4">
            <Search size={22} />
          </div>

          <h3 className="text-base font-semibold text-[#0F172A]">
            No matching notes
          </h3>

          <p className="text-sm text-[#64748B] max-w-sm mt-1 mb-5">
            Nothing matched "{debouncedSearchQuery}". Try a different keyword
            or clear the search.
          </p>

          <button
            type="button"
            onClick={() => handleSearchChange("")}
            className="px-4 py-2 bg-white border border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#475569] text-sm font-medium rounded-lg transition-colors"
          >
            Clear search
          </button>
        </div>
      ) : viewMode === "grid" ? (
        /* Grid View */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {paginatedNotes.map((note) => (
            <article
              key={note.id}
              className="bg-white border border-[#E2E8F0] hover:border-[#CBD5E1] rounded-xl p-5 flex flex-col justify-between transition-all shadow-sm hover:shadow-md"
            >
              <div>
                <h2 className="text-[15px] font-semibold text-[#0F172A] mb-2 line-clamp-1">
                  {note.title}
                </h2>

                <p className="text-sm text-[#64748B] leading-relaxed line-clamp-3">
                  {note.description}
                </p>
              </div>

              <div className="flex items-center justify-between pt-4 mt-4 border-t border-[#F1F5F9]">
                <span className="inline-flex items-center gap-1.5 text-xs text-[#94A3B8]">
                  <Calendar size={14} />
                  {formatDate(note.updatedAt || note.createdAt, { day: "numeric" })}
                </span>

                <NoteActionButtons
                  note={note}
                  onEdit={openEditModal}
                  onDelete={setDeletingNote}
                />
              </div>
            </article>
          ))}
        </div>
      ) : (
        /* List View */
        <div className="bg-white border border-[#E2E8F0] rounded-xl divide-y divide-[#F1F5F9] overflow-hidden">
          {paginatedNotes.map((note) => (
            <article
              key={note.id}
              className="p-5 hover:bg-[#F8FAFC] transition-colors flex flex-col sm:flex-row sm:items-start justify-between gap-4"
            >
              <div className="min-w-0 flex-1">
                <h2 className="text-[15px] font-semibold text-[#0F172A] mb-1">
                  {note.title}
                </h2>

                <p className="text-sm text-[#64748B] leading-relaxed line-clamp-2">
                  {note.description}
                </p>
              </div>

              <div className="flex items-center gap-4 shrink-0 self-end sm:self-start">
                <span className="text-xs text-[#94A3B8] whitespace-nowrap">
                  {formatRelativeOrExact(note.updatedAt || note.createdAt)}
                </span>

                <NoteActionButtons
                  note={note}
                  onEdit={openEditModal}
                  onDelete={setDeletingNote}
                />
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Reusable Pagination */}
      {!isLoading && !loadError && filteredNotes.length > 0 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          startItem={startNote}
          endItem={endNote}
          totalItems={filteredNotes.length}
          itemLabel="notes"
        />
      )}

      {/* Reusable Create / Edit Modal */}
      <NoteModal
        isOpen={isModalOpen}
        note={editingNote}
        isSaving={isSaving}
        onSave={handleSaveNote}
        onClose={closeModal}
      />

      {/* Reusable Delete Confirmation Modal */}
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
        onConfirm={confirmDelete}
        onClose={() => {
          if (!isDeleting) setDeletingNote(null);
        }}
      />
    </div>
  );
}

export default MyNotes;
