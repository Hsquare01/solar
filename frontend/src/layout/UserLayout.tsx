import { Outlet, useNavigate, useLocation, Link } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

const NAV_ITEMS = [
  { path: "/user-portal", label: "Dashboard", icon: "⊞", exact: true },
  { path: "/user-portal/referrals", label: "My Referrals", icon: "👥" },
  { path: "/user-portal/earnings", label: "Earnings", icon: "₹" },
  { path: "/user-portal/profile", label: "Profile", icon: "👤" },
];

export default function UserLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isActive = (path: string, exact?: boolean) => {
    if (exact) return location.pathname === path;
    return location.pathname.startsWith(path);
  };

  const currentLabel =
    NAV_ITEMS.find((n) =>
      n.exact ? location.pathname === n.path : location.pathname.startsWith(n.path)
    )?.label ?? "Dashboard";

  const Sidebar = (
    <>
      {/* Brand */}
      <div className="px-5 py-5 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-amber-300 to-amber-500 rounded-xl flex items-center justify-center text-slate-900 text-lg font-bold shadow-lg shadow-amber-500/20">
            ☀
          </div>
          <div>
            <div className="text-white text-sm font-bold leading-tight">Ratandeep Traders</div>
            <div className="text-amber-400 text-[10px] tracking-widest font-semibold">SOLAR DIVISION</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4">
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            onClick={() => setOpen(false)}
            data-testid={`user-nav-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
            className={`flex items-center gap-3 w-full px-5 py-3 text-sm transition-all border-l-2 ${
              isActive(item.path, item.exact)
                ? "text-white bg-amber-400/10 border-amber-400 font-semibold"
                : "text-white/50 border-transparent hover:text-white hover:bg-white/5"
            }`}
          >
            <span className="text-base w-5 text-center">{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-white/10 space-y-2">
        <div className="text-[10px] text-white/30 uppercase tracking-widest font-bold">Signed in as</div>
        <div className="text-xs text-white/80 font-medium truncate">{user?.name ?? "User"}</div>
        <button
          onClick={handleLogout}
          data-testid="user-logout-btn"
          className="w-full py-2.5 rounded-lg text-sm font-semibold bg-red-500/15 text-red-300 border border-red-500/30 hover:bg-red-500/25 transition-all"
        >
          Sign out
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen flex font-sans bg-gradient-to-br from-slate-50 via-white to-amber-50 text-slate-800">
      {/* MOBILE OVERLAY */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* SIDEBAR — desktop = static; mobile = slide-in drawer */}
      <aside
        className={`fixed lg:static z-50 inset-y-0 left-0 w-64 bg-slate-900 flex flex-col shrink-0 min-h-screen transition-transform duration-300 ${
          open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {Sidebar}
      </aside>

      {/* MAIN */}
      <div className="flex-1 flex flex-col min-h-screen lg:overflow-hidden">
        {/* Top bar */}
        <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 px-4 sm:px-7 h-14 flex items-center justify-between shrink-0 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setOpen((p) => !p)}
              data-testid="user-menu-toggle"
              className="lg:hidden w-9 h-9 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 text-lg transition-colors"
              aria-label="Toggle menu"
            >
              ☰
            </button>
            <h1 className="font-bold text-base text-slate-800">{currentLabel}</h1>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden sm:inline-block text-[10px] sm:text-xs font-bold bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full border border-emerald-200">
              ● Active Affiliate
            </span>
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-300 to-amber-500 flex items-center justify-center text-slate-900 text-xs font-bold shadow-sm">
              {user?.name?.slice(0, 2).toUpperCase() ?? "U"}
            </div>
          </div>
        </header>

        {/* Page content */}
        <div className="flex-1 p-4 sm:p-6 lg:p-7 overflow-y-auto">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
