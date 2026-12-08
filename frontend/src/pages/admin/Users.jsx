import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users as UsersIcon,
  Eye,
  Plus,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";

import api from "../../services/api";
import ConfirmModal from "../../components/common/ConfirmModal";
import SearchInput from "../../components/common/SearchInput";
import Pagination from "../../components/common/Pagination";
import StatusBadge from "../../components/common/StatusBadge";
import useDebounce from "../../hooks/useDebounce";
import usePagination from "../../hooks/usePagination";
import useSubmitLock from "../../hooks/useSubmitLock";
import { formatDate } from "../../utils/date";
import { isValidEmail, isValidPassword } from "../../utils/validation";

const USERS_PER_PAGE = 10;

function Users() {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  // Form states
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const { isSubmitting: saving, run: runSave } = useSubmitLock();
  const { isSubmitting: deleting, run: runDelete } = useSubmitLock();

  useEffect(() => {
    let active = true;

    api
      .get("/admin/users")
      .then((response) => {
        if (!active) return;
        setUsers(response.data.users);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        console.error("Fetch Users Error:", err);
        setError(
          err.response?.data?.message || "Failed to load users."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/users");
      setUsers(response.data.users);
    } catch (err) {
      console.error("Fetch Users Error:", err);

      setError(
        err.response?.data?.message || "Failed to load users."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Search users by name or email
  const filteredUsers = useMemo(() => {
    const search = debouncedSearchTerm.toLowerCase().trim();

    return users.filter(
      (user) =>
        user.fullName.toLowerCase().includes(search) ||
        user.email.toLowerCase().includes(search)
    );
  }, [users, debouncedSearchTerm]);

  const {
    currentPage,
    setCurrentPage,
    resetPage,
    totalPages,
    paginatedItems: paginatedUsers,
    startItem: startUser,
    endItem: endUser,
  } = usePagination(filteredUsers, USERS_PER_PAGE);

  const handleSearchChange = (value) => {
    setSearchTerm(value);
    resetPage();
  };

  const resetFormFields = () => {
    setFullName("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");
  };

  const openAddModal = () => {
    setEditingUser(null);
    resetFormFields();
    setShowModal(true);
  };

  const openEditModal = (user) => {
    setEditingUser(user);
    setFullName(user.fullName);
    setEmail(user.email);
    setPassword("");
    setConfirmPassword("");
    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingUser(null);
    resetFormFields();
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    runSave(async () => {
      if (!fullName.trim() || !email.trim()) {
        toast.error("Please fill in all fields.");
        return;
      }

      if (fullName.trim().length < 2) {
        toast.error("Name must contain at least 2 characters.");
        return;
      }

      if (!isValidEmail(email)) {
        toast.error("Please enter a valid email address.");
        return;
      }

      try {
        if (editingUser) {
          const response = await api.put(
            `/admin/users/${editingUser.id}`,
            {
              fullName: fullName.trim(),
              email: email.trim(),
            }
          );

          const updatedUser = response.data.user;

          setUsers((previousUsers) =>
            previousUsers.map((user) =>
              user.id === editingUser.id ? updatedUser : user
            )
          );

          toast.success("User updated successfully.");
        } else {
          if (!password || !confirmPassword) {
            toast.error("Please fill in all password fields.");
            return;
          }

          if (!isValidPassword(password)) {
            toast.error(
              "Password must be at least 8 characters and contain a number."
            );
            return;
          }

          if (password !== confirmPassword) {
            toast.error("Passwords do not match.");
            return;
          }

          const response = await api.post("/admin/users", {
            fullName: fullName.trim(),
            email: email.trim(),
            password,
            confirmPassword,
          });

          const newUser = response.data.user;

          setUsers((previousUsers) => [newUser, ...previousUsers]);
          resetPage();

          toast.success("User created successfully.");
        }

        setShowModal(false);
        setEditingUser(null);
        resetFormFields();
      } catch (err) {
        console.error("Save User Error:", err);

        toast.error(
          err.response?.data?.message ||
            "Something went wrong. Please try again."
        );
      }
    });
  };

  const openDeleteModal = (user) => {
    setSelectedUser(user);
    setShowDeleteModal(true);
  };

  const closeDeleteModal = () => {
    if (deleting) return;
    setShowDeleteModal(false);
    setSelectedUser(null);
  };

  const confirmDelete = () => {
    if (!selectedUser) return;

    runDelete(async () => {
      try {
        await api.delete(`/admin/users/${selectedUser.id}`);

        setUsers((previousUsers) =>
          previousUsers.filter((item) => item.id !== selectedUser.id)
        );

        setShowDeleteModal(false);
        setSelectedUser(null);
        toast.success("User deleted successfully.");
      } catch (err) {
        console.error("Delete User Error:", err);

        toast.error(
          err.response?.data?.message || "Failed to delete user."
        );
      }
    });
  };

  return (
    <div className="page-transition space-y-5 sm:space-y-6">
      {/* Page Heading */}
      <div>
        <h1 className="text-xl font-bold text-[#0F172A] sm:text-2xl">
          User Management
        </h1>

        <p className="mt-1 text-xs text-[#64748B] sm:text-sm">
          View and manage registered MyDesk users.
        </p>
      </div>

      {/* User Count and Search */}
      <div className="flex flex-col gap-4 rounded-xl border border-[#E2E8F0] bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
            <UsersIcon size={22} />
          </div>

          <div>
            <p className="text-sm font-medium text-[#64748B]">
              Total Users
            </p>

            <h2 className="text-xl font-bold text-[#0F172A]">
              {users.length}
            </h2>
          </div>
        </div>

        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <SearchInput
            value={searchTerm}
            onChange={handleSearchChange}
            placeholder="Search by name or email..."
            className="w-full sm:max-w-sm"
          />

          <button
            onClick={openAddModal}
            className="flex shrink-0 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            <Plus size={17} />
            Add User
          </button>
        </div>
      </div>

      {/* Users Table */}
      <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
        <div className="border-b border-[#E2E8F0] px-4 py-4 sm:px-5">
          <h2 className="font-semibold text-[#0F172A]">
            All Users
          </h2>

          <p className="mt-1 text-xs text-[#64748B]">
            {filteredUsers.length} user(s) found
          </p>
        </div>

        {loading ? (
          <div className="px-4 py-12 text-center text-sm text-[#64748B]">
            Loading users...
          </div>
        ) : error ? (
          <div className="flex flex-col items-center gap-3 px-4 py-12 text-center">
            <p className="text-sm text-red-600">{error}</p>

            <button
              onClick={fetchUsers}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
            >
              Try Again
            </button>
          </div>
        ) : filteredUsers.length > 0 ? (
          <>
            {/* Desktop and Tablet Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-[#F8FAFC]">
                  <tr className="text-xs text-[#64748B]">
                    <th className="px-5 py-3 font-medium">User</th>
                    <th className="px-5 py-3 font-medium">Email</th>
                    <th className="px-5 py-3 font-medium">Registered Date</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 text-center font-medium">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {paginatedUsers.map((user) => (
                    <tr
                      key={user.id}
                      className="border-t border-[#F1F5F9] hover:bg-[#FAFBFC]"
                    >
                      <td className="px-5 py-4 text-sm font-medium text-[#0F172A]">
                        {user.fullName}
                      </td>

                      <td className="px-5 py-4 text-sm text-[#64748B]">
                        {user.email}
                      </td>

                      <td className="px-5 py-4 text-sm text-[#64748B]">
                        {formatDate(user.accountCreated)}
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status="Registered" />
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-center gap-1">
                          <Link
                            to={`/admin/users/${user.id}`}
                            title="View Details"
                            className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                          >
                            <Eye size={17} />
                          </Link>

                          <button
                            onClick={() => openEditModal(user)}
                            title="Edit User"
                            className="rounded-lg p-2 text-amber-600 transition hover:bg-amber-50"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            onClick={() => openDeleteModal(user)}
                            title="Delete User"
                            className="rounded-lg p-2 text-red-600 transition hover:bg-red-50"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile User Cards */}
            <div className="divide-y divide-[#F1F5F9] md:hidden">
              {paginatedUsers.map((user) => (
                <div
                  key={user.id}
                  className="space-y-3 p-4"
                >
                  <div>
                    <h3 className="text-sm font-semibold text-[#0F172A]">
                      {user.fullName}
                    </h3>

                    <p className="mt-1 break-all text-xs text-[#64748B]">
                      {user.email}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1">
                      <p className="text-xs text-[#94A3B8]">
                        Registered: {formatDate(user.accountCreated)}
                      </p>

                      <StatusBadge status="Registered" />
                    </div>

                    <div className="flex items-center gap-1">
                      <Link
                        to={`/admin/users/${user.id}`}
                        title="View Details"
                        className="rounded-lg bg-blue-50 p-2 text-blue-600"
                      >
                        <Eye size={16} />
                      </Link>

                      <button
                        onClick={() => openEditModal(user)}
                        title="Edit User"
                        className="rounded-lg bg-amber-50 p-2 text-amber-600"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        onClick={() => openDeleteModal(user)}
                        title="Delete User"
                        className="rounded-lg bg-red-50 p-2 text-red-600"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="px-4 py-12 text-center">
            <UsersIcon
              size={32}
              className="mx-auto text-[#CBD5E1]"
            />

            <h3 className="mt-3 text-sm font-semibold text-[#0F172A]">
              No users found
            </h3>

            <p className="mt-1 text-xs text-[#64748B]">
              Try searching with another name or email.
            </p>
          </div>
        )}
      </div>

      {/* Reusable Pagination */}
      {!loading && !error && filteredUsers.length > 0 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          startItem={startUser}
          endItem={endUser}
          totalItems={filteredUsers.length}
          itemLabel="users"
        />
      )}

      {/* Add / Edit User Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4">
              <div>
                <h2 className="text-lg font-semibold text-[#0F172A]">
                  {editingUser ? "Edit User" : "Add New User"}
                </h2>

                <p className="mt-1 text-xs text-[#64748B]">
                  {editingUser
                    ? "Update the user's account information."
                    : "Create a new MyDesk user account."}
                </p>
              </div>

              <button
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 text-[#64748B] transition hover:bg-gray-100"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-5">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#334155]">
                  Full Name
                </label>

                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter full name"
                  required
                  className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2.5 text-sm outline-none transition focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#334155]">
                  Email Address
                </label>

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter email address"
                  required
                  className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2.5 text-sm outline-none transition focus:border-blue-500"
                />
              </div>

              {!editingUser && (
                <>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-[#334155]">
                      Password
                    </label>

                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                      required
                      className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2.5 text-sm outline-none transition focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-[#334155]">
                      Confirm Password
                    </label>

                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm password"
                      required
                      className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2.5 text-sm outline-none transition focus:border-blue-500"
                    />
                  </div>

                  <p className="text-xs text-[#94A3B8]">
                    Password must contain at least 8 characters and one number.
                  </p>
                </>
              )}

              <div className="flex justify-end gap-3 border-t border-[#E2E8F0] pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-lg border border-[#CBD5E1] px-4 py-2.5 text-sm font-medium text-[#475569] transition hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving
                    ? "Please wait..."
                    : editingUser
                      ? "Save Changes"
                      : "Create User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete User Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        title="Delete User?"
        isLoading={deleting}
        message={
          <>
            Are you sure you want to delete{" "}
            <span className="font-semibold text-[#334155]">
              "{selectedUser?.fullName}"
            </span>
            ? Their account and all associated notes will be permanently
            deleted.
          </>
        }
        onConfirm={confirmDelete}
        onClose={closeDeleteModal}
      />
    </div>
  );
}

export default Users;
