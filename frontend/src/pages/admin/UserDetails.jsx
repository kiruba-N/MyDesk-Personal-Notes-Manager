import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Mail,
  CalendarDays,
  FileText,
  UserRound,
} from "lucide-react";

import api from "../../services/api";
import StatusBadge from "../../components/common/StatusBadge";
import { formatDate } from "../../utils/date";

function UserDetails() {
  const { id } = useParams();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    api
      .get(`/admin/users/${id}`)
      .then((response) => {
        if (!active) return;
        setUser(response.data.user);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        console.error("Fetch User Details Error:", err);
        setError(
          err.response?.data?.message ||
          "Failed to load user details."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const fetchUser = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/admin/users/${id}`);
      setUser(response.data.user);
    } catch (err) {
      console.error("Fetch User Details Error:", err);

      setError(
        err.response?.data?.message ||
        "Failed to load user details."
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  const formatUserDate = (date) =>
    formatDate(date, {
      fallback: "Not available",
      locale: "en-IN",
      month: "long",
    });

  // Loading state
  if (loading) {
    return (
      <div className="page-transition py-10 text-center text-sm text-[#64748B]">
        Loading user details...
      </div>
    );
  }

  // Error state
  if (error || !user) {
    return (
      <div className="page-transition">
        <Link
          to="/admin/users"
          className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800"
        >
          <ArrowLeft size={17} />
          Back to Users
        </Link>

        <div className="mt-5 rounded-xl border border-[#E2E8F0] bg-white p-8 text-center">
          <h2 className="font-semibold text-[#0F172A]">
            {error ? "Unable to Load User" : "User Not Found"}
          </h2>

          <p className="mt-2 text-sm text-[#64748B]">
            {error || "The requested user account could not be found."}
          </p>

          {error && (
            <button
              onClick={fetchUser}
              className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Try Again
            </button>
          )}
        </div>
      </div>
    );
  }

  const notesCount = user.notesCount ?? 0;

  return (
    <div className="page-transition space-y-5">
      {/* Heading */}
      <div>
        <Link
          to="/admin/users"
          className="mb-3 inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800"
        >
          <ArrowLeft size={17} />
          Back to Users
        </Link>

        <h1 className="text-xl font-bold text-[#0F172A] sm:text-2xl">
          User Details
        </h1>
      </div>

      {/* User Information */}
      <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
        {/* Profile Header */}
        <div className="flex flex-col gap-3 border-b border-[#E2E8F0] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border border-[#E2E8F0] bg-blue-50">
              {user.profilePicture ? (
                <img
                  src={user.profilePicture}
                  alt={user.fullName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-lg font-semibold text-blue-600">
                  {user.fullName?.charAt(0)?.toUpperCase() || "U"}
                </div>
              )}
            </div>

            <div>
              <h2 className="font-semibold text-[#0F172A]">
                {user.fullName}
              </h2>

              <p className="text-sm text-[#64748B]">
                {user.email}
              </p>
            </div>
          </div>

          <StatusBadge status="Registered" />
        </div>

        {/* Account Details */}
        <div className="p-5">
          <h3 className="mb-4 text-sm font-semibold text-[#0F172A]">
            Account Information
          </h3>

          <div className="space-y-5">
            <div className="flex items-start gap-3">
              <UserRound size={18} className="mt-0.5 text-[#94A3B8]" />

              <div>
                <p className="text-xs text-[#64748B]">Full Name</p>
                <p className="mt-1 text-sm font-medium text-[#0F172A]">
                  {user.fullName}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail size={18} className="mt-0.5 text-[#94A3B8]" />

              <div>
                <p className="text-xs text-[#64748B]">Email Address</p>
                <p className="mt-1 break-all text-sm font-medium text-[#0F172A]">
                  {user.email}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CalendarDays size={18} className="mt-0.5 text-[#94A3B8]" />

              <div>
                <p className="text-xs text-[#64748B]">Registered Date</p>
                <p className="mt-1 text-sm font-medium text-[#0F172A]">
                  {formatUserDate(user.accountCreated)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <FileText size={18} className="mt-0.5 text-[#94A3B8]" />

              <div>
                <p className="text-xs text-[#64748B]">Total Notes Created</p>
                <p className="mt-1 text-sm font-medium text-[#0F172A]">
                  {notesCount}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>


    </div>
  );
}

export default UserDetails;
