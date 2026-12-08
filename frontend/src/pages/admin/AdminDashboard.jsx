import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  FileText,
  UserPlus,
  UserCheck,
  UserMinus,
  BarChart3,
  CalendarClock,
  ArrowRight,
} from "lucide-react";

import api from "../../services/api";
import StatusBadge from "../../components/common/StatusBadge";
import { formatDate } from "../../utils/date";

function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalNotes: 0,
    newUsers: 0,
    newUsersLast7Days: 0,
    usersWithNotes: 0,
    usersWithoutNotes: 0,
    avgNotesPerUser: 0,
  });

  const [recentUsers, setRecentUsers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    api
      .get("/admin/dashboard")
      .then((response) => {
        if (!active) return;
        const data = response.data;
        setStats(data.stats);
        setRecentUsers(data.recentUsers || []);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        console.error("Dashboard error:", err);
        setError(
          err.response?.data?.message ||
            "Failed to load dashboard data."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/dashboard");
      const data = response.data;

      setStats(data.stats);
      setRecentUsers(data.recentUsers || []);
    } catch (err) {
      console.error("Dashboard error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Top summary cards (counts only)
  const statCards = [
    {
      title: "Total Users",
      value: stats.totalUsers,
      description: "Registered accounts",
      icon: Users,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Total Notes",
      value: stats.totalNotes,
      description: "Total notes count across workspaces",
      icon: FileText,
      color: "bg-purple-50 text-purple-600",
    },
    {
      title: "New Users",
      value: stats.newUsers,
      description: "Registered this month",
      icon: UserPlus,
      color: "bg-green-50 text-green-600",
    },
  ];

  // User account statistics for User Activity & Overview
  const accountStats = [
    {
      label: "Active Note Creators",
      value: stats.usersWithNotes,
      hint: "Users with at least 1 note",
      icon: UserCheck,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Users Without Notes",
      value: stats.usersWithoutNotes,
      hint: "Registered accounts with 0 notes",
      icon: UserMinus,
      color: "bg-slate-100 text-slate-600",
    },
    {
      label: "Avg. Notes / User",
      value: stats.avgNotesPerUser,
      hint: "Average notes per account",
      icon: BarChart3,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Last 7 Days Signups",
      value: stats.newUsersLast7Days,
      hint: "Recent weekly registrations",
      icon: CalendarClock,
      color: "bg-amber-50 text-amber-600",
    },
  ];

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <p className="text-sm text-[#64748B]">
          Loading dashboard...
        </p>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex min-h-[300px] flex-col items-center justify-center gap-4">
        <p className="text-sm text-red-600">{error}</p>

        <button
          onClick={fetchDashboard}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="page-transition space-y-5 sm:space-y-6">
      {/* Page Heading */}
      <div>
        <h1 className="text-xl font-bold text-[#0F172A] sm:text-2xl">
          Admin Dashboard
        </h1>

        <p className="mt-1 text-xs text-[#64748B] sm:text-sm">
          User activity, account statistics, and workspace overview.
        </p>
      </div>

      {/* Primary Statistics */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
        {statCards.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-sm sm:p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-[#64748B] sm:text-sm">
                    {item.title}
                  </p>

                  <h2 className="mt-2 text-xl font-bold text-[#0F172A] sm:text-2xl">
                    {item.value}
                  </h2>
                </div>

                <div className={`shrink-0 rounded-xl p-2.5 sm:p-3 ${item.color}`}>
                  <Icon size={20} />
                </div>
              </div>

              <p className="mt-3 text-xs text-[#94A3B8]">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* User Activity & Overview */}
      <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] px-4 py-4 sm:px-5">
          <div>
            <h2 className="text-sm font-semibold text-[#0F172A] sm:text-base">
              User Activity & Overview
            </h2>

            <p className="mt-1 text-xs text-[#64748B]">
              User account statistics and engagement summary (private note contents remain hidden)
            </p>
          </div>

          <Link
            to="/admin/users"
            className="flex shrink-0 items-center gap-1 text-xs font-medium text-blue-600 transition hover:text-blue-800 sm:text-sm"
          >
            Manage Users
            <ArrowRight size={15} />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 sm:gap-4 sm:p-5 xl:grid-cols-4">
          {accountStats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-[#64748B]">
                    {stat.label}
                  </span>

                  <div className={`rounded-lg p-2 ${stat.color}`}>
                    <Icon size={16} />
                  </div>
                </div>

                <p className="mt-2 text-2xl font-bold text-[#0F172A]">
                  {stat.value}
                </p>

                <p className="mt-1 text-xs text-[#94A3B8]">
                  {stat.hint}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent User Registrations */}
      <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] px-4 py-4 sm:px-5">
          <div>
            <h2 className="text-sm font-semibold text-[#0F172A] sm:text-base">
              Recent User Registrations
            </h2>

            <p className="mt-1 text-xs text-[#64748B]">
              Recently registered accounts and note counts
            </p>
          </div>

          <Link
            to="/admin/users"
            className="flex shrink-0 items-center gap-1 text-xs font-medium text-blue-600 transition hover:text-blue-800 sm:text-sm"
          >
            View All Users
            <ArrowRight size={15} />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left">
            <thead className="bg-[#F8FAFC]">
              <tr className="text-xs text-[#64748B]">
                <th className="px-5 py-3 font-medium">User</th>
                <th className="px-5 py-3 font-medium">Email</th>
                <th className="px-5 py-3 font-medium">Notes Count</th>
                <th className="px-5 py-3 font-medium">Registered Date</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>

            <tbody>
              {recentUsers.length > 0 ? (
                recentUsers.map((user) => (
                  <tr
                    key={user._id}
                    className="border-t border-[#F1F5F9]"
                  >
                    <td className="px-5 py-4 text-sm font-medium text-[#0F172A]">
                      <Link
                        to={`/admin/users/${user._id}`}
                        className="hover:text-[#2563EB] hover:underline"
                      >
                        {user.fullName}
                      </Link>
                    </td>

                    <td className="px-5 py-4 text-sm text-[#64748B]">
                      {user.email}
                    </td>

                    <td className="px-5 py-4 text-sm text-[#64748B]">
                      {user.notesCount ?? 0}
                    </td>

                    <td className="px-5 py-4 text-sm text-[#64748B]">
                      {formatDate(user.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status="Registered" />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="5"
                    className="px-5 py-8 text-center text-sm text-[#94A3B8]"
                  >
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
