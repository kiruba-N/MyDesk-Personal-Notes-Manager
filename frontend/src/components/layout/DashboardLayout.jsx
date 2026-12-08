import { useState } from "react";
import {
  NavLink,
  Outlet,
  Link,
  useLocation,
  Navigate,
  useNavigate,
} from "react-router-dom";
import {
  NotebookPen,
  LogOut,
  Menu,
  X,
  ChevronDown,
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth";

function DashboardLayout({
  allowedRole,
  redirectPath,
  brandPath,
  brandSubtitle,
  navigation,
  pageTitle,
  headerTitleClassName = "text-lg font-semibold text-[#0F172A]",
  mainClassName = "",
  AvatarIcon,
  profileSublabel,
  renderDropdownHeader,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  const { user, loading, logout } = useAuth();

  const closeMobileMenu = () => setMobileOpen(false);
  const closeProfileMenu = () => setProfileOpen(false);

  // Logout
  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  // Wait until authentication check is complete
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Loading...
      </div>
    );
  }

  // Redirect unauthenticated users
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Enforce role access
  if (user.role !== allowedRole) {
    return <Navigate to={redirectPath} replace />;
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Mobile Backdrop */}
      <div
        onClick={closeMobileMenu}
        className={`fixed inset-0 z-40 bg-black/40 transition-opacity duration-300 lg:hidden ${
          mobileOpen
            ? "visible opacity-100"
            : "invisible opacity-0"
        }`}
      />

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-60 flex-col border-r border-gray-200 bg-white transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="flex h-20 items-center justify-between border-b border-gray-100 px-6">
          <Link
            to={brandPath}
            onClick={closeMobileMenu}
            className="flex items-center gap-3"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#2563EB] text-white">
              <NotebookPen size={21} />
            </div>

            <div>
              <span className="text-xl font-bold text-[#0F172A]">
                MyDesk
              </span>
              {brandSubtitle && (
                <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400">
                  {brandSubtitle}
                </p>
              )}
            </div>
          </Link>

          <button
            onClick={closeMobileMenu}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-2 px-4 py-6">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end
                onClick={closeMobileMenu}
                className={({ isActive }) =>
                  `flex items-center justify-between gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-blue-50 text-[#2563EB]"
                      : "text-gray-600 hover:bg-gray-50 hover:text-[#2563EB]"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-3">
                      <Icon size={19} />
                      {item.name}
                    </span>

                    {item.badge !== undefined && item.badge !== null && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${
                          isActive
                            ? "bg-[#2563EB] text-white"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Sidebar Profile */}
        <div className="border-t border-gray-100 p-4">
          <div className="flex items-center gap-3 rounded-lg p-2">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-100 text-[#2563EB]">
              {user.profilePicture ? (
                <img
                  src={user.profilePicture}
                  alt={user.fullName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <AvatarIcon size={20} />
              )}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[#0F172A]">
                {user.fullName}
              </p>
              <p className="truncate text-xs text-gray-500">
                {user.email}
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="mt-2 flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-gray-500 transition-colors hover:bg-red-50 hover:text-red-600"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Area */}
      <div className="min-h-screen lg:ml-60">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-gray-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-gray-600 transition-colors hover:bg-gray-100 lg:hidden"
            >
              <Menu size={22} />
            </button>

            <h2 className={headerTitleClassName}>
              {pageTitle}
            </h2>
          </div>

          {/* Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              className="flex items-center gap-2 rounded-lg p-1.5 transition-colors hover:bg-gray-50 sm:gap-3"
            >
              <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-blue-100 text-[#2563EB]">
                {user.profilePicture ? (
                  <img
                    src={user.profilePicture}
                    alt={user.fullName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <AvatarIcon size={19} />
                )}
              </div>

              <div className="hidden text-left sm:block">
                <p className="text-sm font-semibold text-[#0F172A]">
                  {user.fullName}
                </p>
                <p className="text-xs text-gray-500">
                  {profileSublabel}
                </p>
              </div>

              <ChevronDown
                size={16}
                className={`hidden text-gray-400 transition-transform duration-200 sm:block ${
                  profileOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {profileOpen && (
              <div className="absolute right-0 top-14 z-50 w-48 overflow-hidden rounded-xl border border-gray-200 bg-white py-2 shadow-lg animate-dropdown-in">
                {renderDropdownHeader(user, closeProfileMenu)}

                <div className="my-1 border-t border-gray-100" />

                <button
                  onClick={() => {
                    closeProfileMenu();
                    handleLogout();
                  }}
                  className="flex w-full items-center gap-3 px-4 py-3 text-sm text-gray-600 transition-colors hover:bg-red-50 hover:text-red-600"
                >
                  <LogOut size={17} />
                  Logout
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Page Content */}
        <main
          key={location.pathname}
          className={`page-transition ${mainClassName}`.trim()}
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;

