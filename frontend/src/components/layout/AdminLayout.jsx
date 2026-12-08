import { useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import DashboardLayout from "./DashboardLayout";

const PAGE_TITLES = {
  "/admin/dashboard": "Dashboard",
  "/admin/users": "Users",
};

const NAVIGATION = [
  {
    name: "Dashboard",
    path: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Users",
    path: "/admin/users",
    icon: Users,
  },
];

function AdminLayout() {
  const location = useLocation();

  const pageTitle =
    PAGE_TITLES[location.pathname] ||
    (location.pathname.startsWith("/admin/users/")
      ? "User Details"
      : "Admin Panel");

  return (
    <DashboardLayout
      allowedRole="admin"
      redirectPath="/dashboard"
      brandPath="/admin/dashboard"
      brandSubtitle="Admin Panel"
      navigation={NAVIGATION}
      pageTitle={pageTitle}
      headerTitleClassName="text-base font-semibold text-[#0F172A] sm:text-lg"
      mainClassName="p-4 sm:p-6 lg:p-8"
      AvatarIcon={ShieldCheck}
      profileSublabel="Admin"
      renderDropdownHeader={(user) => (
        <div className="flex items-center gap-3 px-4 py-3 text-sm text-gray-600">
          <UserRound size={17} />
          {user.email}
        </div>
      )}
    />
  );
}

export default AdminLayout;
