import { Outlet, useNavigate, useLocation, Link } from "react-router-dom";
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
      <aside className="w-56 bg-slate-900 flex flex-col shrink-0 min-h-screen">
        {/* Brand */}
        <div className="px-5 py-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-amber-400 rounded-lg flex items-center justify-center text-slate-900 text-lg font-bold">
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
              className={`flex items-center gap-3 w-full px-5 py-3 text-sm transition-all border-l-2 ${
                isActive(item.path, item.exact)
                  ? "text-white bg-amber-400/10 border-amber-400"
                  : "text-white/50 border-transparent hover:text-white hover:bg-white/5"
              }`}
            >
              <span className="text-base">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-white/10 space-y-2">
          <div className="text-xs text-white/30 mb-0.5">Signed in as</div>
          <div className="text-xs text-white/60 font-medium truncate">{user?.name ?? "User"}</div>
          <button
            onClick={handleLogout}
            className="w-full py-2.5 rounded-lg text-sm font-semibold bg-red-500/15 text-red-300 border border-red-500/30 hover:bg-red-500/25 transition-all"
          >
            Sign out
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        {/* Top bar */}
        <header className="bg-white border-b border-slate-200 px-7 h-14 flex items-center justify-between shrink-0">
          <h1 className="font-bold text-base text-slate-800">
            {NAV_ITEMS.find((n) =>
              n.exact ? location.pathname === n.path : location.pathname.startsWith(n.path)
            )?.label ?? "Dashboard"}
          </h1>
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold bg-amber-100 text-amber-700 px-3 py-1 rounded-full">
              Active Affiliate
            </span>
            <div className="w-8 h-8 rounded-full bg-amber-400 flex items-center justify-center text-slate-900 text-xs font-bold">
              {user?.name?.slice(0, 2).toUpperCase() ?? "RT"}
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