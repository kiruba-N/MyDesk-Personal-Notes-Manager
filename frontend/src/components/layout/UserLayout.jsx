import { useContext } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  NotebookPen,
  UserRound,
} from "lucide-react";

import DashboardLayout from "./DashboardLayout";
import { NotesProvider } from "../../context/NotesContext";
import NotesContext from "../../context/notesContextInstance";
import { useAuth } from "../../hooks/useAuth";

const PAGE_TITLES = {
  "/dashboard": "Dashboard",
  "/my-notes": "My Notes",
  "/my-account": "My Account",
};

const BASE_NAVIGATION = [
  {
    name: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "My Notes",
    path: "/my-notes",
    icon: NotebookPen,
  },
  {
    name: "My Account",
    path: "/my-account",
    icon: UserRound,
  },
];

function UserLayoutShell() {
  const location = useLocation();
  const pageTitle = PAGE_TITLES[location.pathname] || "MyDesk";
  const notesState = useContext(NotesContext);

  const notesBadge =
    notesState && !notesState.loading && !notesState.loadError
      ? notesState.notes.length
      : null;

  const navigation = BASE_NAVIGATION.map((item) =>
    item.path === "/my-notes" ? { ...item, badge: notesBadge } : item
  );

  return (
    <DashboardLayout
      allowedRole="user"
      redirectPath="/admin/dashboard"
      brandPath="/dashboard"
      navigation={navigation}
      pageTitle={pageTitle}
      AvatarIcon={UserRound}
      profileSublabel="My Account"
      renderDropdownHeader={(_user, closeProfileMenu) => (
        <Link
          to="/my-account"
          onClick={closeProfileMenu}
          className="flex items-center gap-3 px-4 py-3 text-sm text-gray-600 transition-colors hover:bg-gray-50 hover:text-[#2563EB]"
        >
          <UserRound size={17} />
          My Account
        </Link>
      )}
    />
  );
}

function UserLayout() {
  const { user } = useAuth();

  if (user?.role !== "user") {
    return <UserLayoutShell />;
  }

  return (
    <NotesProvider>
      <UserLayoutShell />
    </NotesProvider>
  );
}

export default UserLayout;
