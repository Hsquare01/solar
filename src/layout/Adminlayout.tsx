import { useState } from "react";
import { Outlet, useNavigate, useLocation, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NAV_ITEMS = [
  { path: "/admin",           label: "Dashboard",   icon: "⊞",  exact: true },
  { path: "/admin/queries",   label: "All Queries", icon: "📋" },
  { path: "/admin/analytics", label: "Analytics",   icon: "📊" },
  { path: "/admin/payments",  label: "Payments",    icon: "💳" },  // ← NEW
  { path: "/admin/users",     label: "Users",       icon: "👥" },
  { path: "/admin/settings",  label: "Settings",    icon: "⚙️" },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isActive = (path: string, exact?: boolean) => {
    if (exact) return location.pathname === path;
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen flex font-sans bg-slate-100 text-slate-800">
      {/* SIDEBAR */}
      <aside
        className={`${
          collapsed ? "w-16" : "w-56"
        } bg-slate-900 flex flex-col shrink-0 min-h-screen transition-all duration-200`}
      >
        {/* Brand */}
        <div className="px-4 py-5 border-b border-white/10 flex items-center gap-3">
          <div className="w-9 h-9 bg-amber-400 rounded-lg flex items-center justify-center text-slate-900 text-lg font-bold shrink-0">
            ☀
          </div>
          {!collapsed && (
            <div>
              <div className="text-white text-sm font-bold leading-tight">Ratandeep</div>
              <div className="text-amber-400 text-[10px] tracking-widest font-semibold">ADMIN PANEL</div>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              title={collapsed ? item.label : undefined}
              className={`flex items-center gap-3 w-full px-4 py-3 text-sm transition-all border-l-2 ${
                isActive(item.path, item.exact)
                  ? "text-white bg-amber-400/10 border-amber-400"
                  : "text-white/50 border-transparent hover:text-white hover:bg-white/5"
              }`}
            >
              <span className="text-base shrink-0">{item.icon}</span>
              {!collapsed && item.label}
            </Link>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-4 py-4 border-t border-white/10 space-y-3">
          {!collapsed && (
            <div>
              <div className="text-xs text-white/30 mb-0.5">Signed in as</div>
              <div className="text-xs text-white/60 font-medium truncate">{user?.name ?? "Admin"}</div>
            </div>
          )}
          <button
            onClick={handleLogout}
            title="Sign out"
            className="w-full py-2 rounded-lg text-xs font-semibold bg-red-500/15 text-red-300 border border-red-500/30 hover:bg-red-500/25 transition-all"
          >
            {collapsed ? "⇐" : "Sign out"}
          </button>
        </div>

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed((p) => !p)}
          className="absolute bottom-24 -right-3 w-6 h-6 rounded-full bg-slate-700 text-white text-xs flex items-center justify-center hover:bg-slate-600 transition-colors shadow-lg"
          style={{ position: "relative", margin: "0 auto 8px" }}
        >
          {collapsed ? "›" : "‹"}
        </button>
      </aside>

      {/* MAIN CONTENT */}
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        {/* Top bar */}
        <header className="bg-white border-b border-slate-200 px-7 h-14 flex items-center justify-between shrink-0">
          <h1 className="font-bold text-base text-slate-800">
            {NAV_ITEMS.find((n) =>
              n.exact ? location.pathname === n.path : location.pathname.startsWith(n.path)
            )?.label ?? "Admin Panel"}
          </h1>
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold bg-red-100 text-red-600 px-3 py-1 rounded-full">
              Admin
            </span>
            <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-white text-xs font-bold">
              A
            </div>
          </div>
        </header>

        {/* Page content */}
        <div className="flex-1 p-7 overflow-y-auto">
          <Outlet />
        </div>
      </div>
    </div>
  );
}