import { useEffect, useState } from "react";
import api from "../../lib/api";
import Toast, { useToast } from "../../components/Toast";

type User = {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  createdAt: string;
  referredBy?: string;       // parent user _id
  referralCode?: string;
  referrals?: number;        // count (legacy / summary field)
  earnings?: number;
};

// Build a tree from a flat list
type UserNode = User & { children: UserNode[] };

function buildTree(users: User[]): UserNode[] {
  const map = new Map<string, UserNode>();
  users.forEach((u) => map.set(u._id, { ...u, children: [] }));

  const roots: UserNode[] = [];
  map.forEach((node) => {
    if (node.referredBy && map.has(node.referredBy)) {
      map.get(node.referredBy)!.children.push(node);
    } else {
      roots.push(node);
    }
  });
  return roots;
}

// ── Single tree row (recursive) ─────────────────────────
function UserRow({
  node,
  depth,
  onDelete,
}: {
  node: UserNode;
  depth: number;
  onDelete: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const hasChildren = node.children.length > 0;

  const ROLE_STYLE: Record<string, string> = {
    admin:  "bg-red-100 text-red-600 border border-red-200",
    user:   "bg-amber-100 text-amber-700 border border-amber-200",
    agent:  "bg-sky-100 text-sky-700 border border-sky-200",
  };

  return (
    <>
      <tr
        className={`transition-colors ${depth === 0 ? "hover:bg-slate-50" : depth === 1 ? "bg-slate-50/60 hover:bg-slate-100/60" : "bg-amber-50/40 hover:bg-amber-50/80"}`}
      >
        {/* Name + toggle + indent */}
        <td className="px-4 py-3">
          <div
            className="flex items-center gap-2"
            style={{ paddingLeft: depth * 20 }}
          >
            {/* Expand toggle */}
            {hasChildren ? (
              <button
                onClick={() => setOpen((o) => !o)}
                className="shrink-0 w-5 h-5 rounded-md bg-amber-100 hover:bg-amber-200 text-amber-700 flex items-center justify-center text-[10px] font-black transition-colors"
                title={open ? "Collapse referrals" : "Expand referrals"}
              >
                {open ? "−" : "+"}
              </button>
            ) : (
              <span
                className="shrink-0 w-5 h-5"
                style={{ visibility: depth > 0 ? "visible" : "hidden" }}
              >
                {depth > 0 && (
                  <span className="block w-3 h-3 border-l-2 border-b-2 border-slate-300 rounded-bl-sm ml-1 mt-1" />
                )}
              </span>
            )}

            {/* Avatar */}
            <div
              className={`shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-black ${
                depth === 0
                  ? "bg-gradient-to-br from-slate-700 to-slate-600"
                  : depth === 1
                  ? "bg-gradient-to-br from-amber-500 to-yellow-400"
                  : "bg-gradient-to-br from-sky-500 to-blue-400"
              }`}
            >
              {node.name.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-800 truncate">{node.name}</p>
              {node.phone && (
                <p className="text-[10px] text-slate-400">{node.phone}</p>
              )}
            </div>
          </div>
        </td>

        {/* Email */}
        <td className="px-4 py-3 text-sm text-slate-500 max-w-[180px] truncate">
          {node.email}
        </td>

        {/* Role */}
        <td className="px-4 py-3">
          <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full capitalize ${ROLE_STYLE[node.role] ?? "bg-slate-100 text-slate-500 border border-slate-200"}`}>
            {node.role}
          </span>
        </td>

        {/* Direct referrals count */}
        <td className="px-4 py-3">
          {hasChildren ? (
            <button
              onClick={() => setOpen((o) => !o)}
              className="inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 border border-amber-200 hover:bg-amber-200 transition-colors"
            >
              👥 {node.children.length}
              <span className="font-normal text-amber-600">{open ? "▲" : "▼"}</span>
            </button>
          ) : (
            <span className="text-xs text-slate-400">—</span>
          )}
        </td>

        {/* Earnings */}
        <td className="px-4 py-3 text-sm font-semibold text-slate-700">
          {node.earnings ? (
            <span className="text-emerald-600">₹{node.earnings.toLocaleString()}</span>
          ) : "—"}
        </td>

        {/* Joined */}
        <td className="px-4 py-3 text-xs text-slate-400 whitespace-nowrap">
          {new Date(node.createdAt).toLocaleDateString("en-IN", {
            day: "numeric", month: "short", year: "numeric",
          })}
        </td>

        {/* Actions */}
        <td className="px-4 py-3">
          <div className="flex items-center gap-1.5">
            {node.phone && (
              <a
                href={`tel:${node.phone}`}
                className="text-[11px] px-2 py-1 rounded-md bg-sky-50 text-sky-600 hover:bg-sky-100 transition-colors font-medium"
              >
                Call
              </a>
            )}
            <a
              href={`mailto:${node.email}`}
              className="text-[11px] px-2 py-1 rounded-md bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors font-medium"
            >
              Email
            </a>
            <button
              onClick={() => onDelete(node._id)}
              className="text-[11px] px-2 py-1 rounded-md bg-red-50 text-red-500 hover:bg-red-100 transition-colors font-medium"
            >
              Delete
            </button>
          </div>
        </td>
      </tr>

      {/* Recursive children */}
      {open &&
        node.children.map((child) => (
          <UserRow key={child._id} node={child} depth={depth + 1} onDelete={onDelete} />
        ))}
    </>
  );
}

// ── Main component ──────────────────────────────────────
export default function AdminUsers() {
  const [users, setUsers]   = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState("");
  const [viewMode, setViewMode] = useState<"tree" | "flat">("tree");
  const { toast, showToast }  = useToast();

  useEffect(() => {
    // ✅ Fixed: was "/user", now consistent
    api.get("/user/all")
      .then((res) => setUsers(res.data.data))
      .catch(() => showToast("Failed to load users"))
      .finally(() => setLoading(false));
  }, []);

  const deleteUser = async (id: string) => {
    if (!window.confirm("Delete this user? This cannot be undone.")) return;
    try {
      await api.delete(`/user/${id}`);
      setUsers((prev) => prev.filter((u) => u._id !== id));
      showToast("User deleted");
    } catch {
      showToast("Failed to delete user");
    }
  };

  // Filter (flat search regardless of view)
  const filtered = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  // Build tree only from filtered set
  const tree = buildTree(search ? filtered : users);

  const totalReferrals = users.filter((u) => u.referredBy).length;
  const totalEarnings  = users.reduce((sum, u) => sum + (u.earnings ?? 0), 0);

  return (
    <>
      <div className="space-y-4">

        {/* ── Summary strip ── */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Total Users",    value: users.length,    icon: "👥", color: "from-slate-800 to-slate-700" },
            { label: "Via Referrals",  value: totalReferrals,  icon: "🔗", color: "from-amber-500 to-yellow-400" },
            { label: "Total Earnings", value: `₹${totalEarnings.toLocaleString()}`, icon: "💰", color: "from-emerald-600 to-green-500" },
          ].map((s) => (
            <div key={s.label} className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${s.color} p-5 shadow-sm`}>
              <span className="pointer-events-none absolute -right-3 -top-3 w-16 h-16 rounded-full bg-white/10" />
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-white/60">{s.label}</span>
                <span className="text-lg">{s.icon}</span>
              </div>
              <div className="text-3xl font-black text-white tabular-nums">{s.value}</div>
            </div>
          ))}
        </div>

        {/* ── Table card ── */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">

          {/* Toolbar */}
          <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100 flex-wrap">
            <input
              type="text"
              placeholder="Search by name or email…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 min-w-[200px] px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-amber-400 transition-colors"
            />

            {/* Tree / Flat toggle */}
            <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
              {(["tree", "flat"] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setViewMode(mode)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${
                    viewMode === mode
                      ? "bg-white text-slate-800 shadow-sm"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  {mode === "tree" ? "🌳 Tree" : "📋 Flat"}
                </button>
              ))}
            </div>

            <span className="text-xs text-slate-400 whitespace-nowrap">
              {filtered.length} of {users.length} users
            </span>
          </div>

          {/* Table */}
          {loading ? (
            <div className="flex items-center justify-center py-20 gap-2 text-slate-400 text-sm">
              <div className="w-5 h-5 border-2 border-slate-200 border-t-amber-400 rounded-full animate-spin" />
              Loading users…
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 gap-2 text-slate-300">
              <span className="text-4xl">👤</span>
              <p className="text-sm font-medium">No users found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 text-xs text-slate-400 uppercase tracking-wide border-b border-slate-100">
                    <th className="px-4 py-3 text-left font-medium">Name</th>
                    <th className="px-4 py-3 text-left font-medium">Email</th>
                    <th className="px-4 py-3 text-left font-medium w-24">Role</th>
                    <th className="px-4 py-3 text-left font-medium w-28">Referrals</th>
                    <th className="px-4 py-3 text-left font-medium w-28">Earnings</th>
                    <th className="px-4 py-3 text-left font-medium w-28">Joined</th>
                    <th className="px-4 py-3 text-left font-medium w-36">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {viewMode === "tree" ? (
                    // Tree view — recursive rows
                    tree.map((node) => (
                      <UserRow key={node._id} node={node} depth={0} onDelete={deleteUser} />
                    ))
                  ) : (
                    // Flat view — simple rows
                    filtered.map((u) => (
                      <tr key={u._id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="shrink-0 w-8 h-8 rounded-lg bg-gradient-to-br from-slate-700 to-slate-600 flex items-center justify-center text-white text-xs font-black">
                              {u.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-slate-800">{u.name}</p>
                              {u.phone && <p className="text-[10px] text-slate-400">{u.phone}</p>}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-slate-500 max-w-[180px] truncate">{u.email}</td>
                        <td className="px-4 py-3">
                          <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full capitalize ${
                            u.role === "admin" ? "bg-red-100 text-red-600 border border-red-200"
                            : u.role === "agent" ? "bg-sky-100 text-sky-700 border border-sky-200"
                            : "bg-amber-100 text-amber-700 border border-amber-200"
                          }`}>{u.role}</span>
                        </td>
                        <td className="px-4 py-3 text-slate-600 text-xs">{u.referrals ?? "—"}</td>
                        <td className="px-4 py-3 text-sm font-semibold">
                          {u.earnings ? <span className="text-emerald-600">₹{u.earnings.toLocaleString()}</span> : "—"}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-400 whitespace-nowrap">
                          {new Date(u.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            {u.phone && (
                              <a href={`tel:${u.phone}`} className="text-[11px] px-2 py-1 rounded-md bg-sky-50 text-sky-600 hover:bg-sky-100 transition-colors font-medium">Call</a>
                            )}
                            <a href={`mailto:${u.email}`} className="text-[11px] px-2 py-1 rounded-md bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors font-medium">Email</a>
                            <button onClick={() => deleteUser(u._id)} className="text-[11px] px-2 py-1 rounded-md bg-red-50 text-red-500 hover:bg-red-100 transition-colors font-medium">Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <Toast message={toast} />
    </>
  );
}