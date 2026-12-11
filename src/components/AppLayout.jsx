import { useState } from "react";
import { NavLink, Navigate, Outlet } from "react-router-dom";
import clsx from "clsx";
import { Cloud, LayoutDashboard, FileText, Image as ImageIcon, Film, Folder, Users, LogOut, Menu, X } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import Loader from "@/components/Loader";
import SearchBar from "@/components/SearchBar";
import FileUploader from "@/components/FileUploader";

const navItems = [
  { label: "Dashboard", to: "/", icon: LayoutDashboard, end: true },
  { label: "Documents", to: "/documents", icon: FileText },
  { label: "Images", to: "/images", icon: ImageIcon },
  { label: "Media", to: "/media", icon: Film },
  { label: "Others", to: "/others", icon: Folder },
  { label: "Shared with me", to: "/shared", icon: Users },
];

export default function AppLayout() {
  const { user, loading, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  if (loading) return <Loader />;
  if (!user) return <Navigate to="/sign-in" replace />;

  const closeMenu = () => setMenuOpen(false);

  return (
    // the whole app is exactly as tall as the screen; only <main> scrolls
    <div className="flex h-dvh overflow-hidden bg-slate-100">
      {/* dark overlay behind the menu (phones only) */}
      {menuOpen && <div className="fixed inset-0 z-30 bg-black/40 md:hidden" onClick={closeMenu} />}

      {/* Sidebar: slides in on phones, always visible and fixed on larger screens */}
      <aside className={clsx("fixed inset-y-0 left-0 z-40 flex w-60 flex-col overflow-y-auto border-r border-slate-200 bg-white p-4 transition-transform md:static md:translate-x-0", menuOpen ? "translate-x-0" : "-translate-x-full")}>
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xl font-bold text-slate-800">
            <Cloud className="text-red-500" size={28} />
            Drive Clone
          </div>
          <button onClick={closeMenu} className="text-slate-500 hover:text-slate-800 md:hidden" title="Close menu">
            <X size={22} />
          </button>
        </div>

        <nav className="flex flex-col gap-1">
          {navItems.map(({ label, to, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={closeMenu} className={({ isActive }) => clsx("flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition", isActive ? "bg-red-500 text-white" : "text-slate-600 hover:bg-slate-100")}>
              <Icon size={20} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* User box (stays at the bottom of the sidebar) */}
        <div className="mt-auto flex items-center gap-3 rounded-lg bg-slate-100 p-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-500 font-bold text-white">{user.name?.charAt(0).toUpperCase()}</div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-800">{user.name}</p>
            <p className="truncate text-xs text-slate-500">{user.email}</p>
          </div>
          <button onClick={logout} title="Log out" className="text-slate-500 hover:text-red-500">
            <LogOut size={20} />
          </button>
        </div>
      </aside>

      {/* Main area: header stays, content scrolls */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-4 sm:px-6">
          <button onClick={() => setMenuOpen(true)} className="text-slate-600 hover:text-slate-900 md:hidden" title="Open menu">
            <Menu size={24} />
          </button>
          <div className="min-w-0 flex-1">
            <SearchBar />
          </div>
          <FileUploader />
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
