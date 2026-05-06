import { useEffect, useState } from "react";
import api from "../../lib/api";
import Toast, { useToast } from "../../components/Toast";
import AppPagination from "../../components/Pagination";

// ── Types ──────────────────────────────────────────────
type User = {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  createdAt: string;
  referralCode?: string;
  referredBy?: string;
  totalLeads?: number;
  totalEarnings?: number;
  pendingEarnings?: number;
  isActive?: boolean;
};

type Meta = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

// Build parent→child referral tree
type UserNode = User & { children: UserNode[] };

function buildTree(users: User[]): UserNode[] {
  const map = new Map<string, UserNode>();
  users.forEach((u) => map.set(u._id, { ...u, children: [] }));
  const roots: UserNode[] = [];
  map.forEach((node) => {
    if (node.referredBy) {
      const parent = [...map.values()].find((p) => p.referralCode === node.referredBy);
      if (parent) { parent.children.push(node); return; }
    }
    roots.push(node);
  });
  return roots;
}

// ── View User Modal ────────────────────────────────────
function ViewUserModal({ user, onClose }: { user: User; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
        <div className="bg-gradient-to-br from-slate-800 to-slate-700 px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center text-white text-lg font-black">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">{user.name}</h2>
              <p className="text-sm text-white/60">User Details</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors">✕</button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-100px)]">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2"><h3 className="text-xs font-bold uppercase tracking-wide text-slate-400 mb-3">Basic Information</h3></div>
            <Field label="Full Name" value={user.name} />
            <Field label="Email Address" value={user.email} />
            <Field label="Phone Number" value={user.phone || "—"} />
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-400">Role</p>
              <span className={`inline-block text-xs font-bold px-3 py-1 rounded-full capitalize ${user.role === "admin" ? "bg-red-100 text-red-600 border border-red-200" : "bg-amber-100 text-amber-700 border border-amber-200"}`}>{user.role}</span>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-400">Account Status</p>
              <span className={`inline-block text-xs font-bold px-3 py-1 rounded-full ${user.isActive ? "bg-emerald-100 text-emerald-600 border border-emerald-200" : "bg-slate-100 text-slate-600 border border-slate-200"}`}>{user.isActive ? "Active" : "Inactive"}</span>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-400">User ID</p>
              <p className="text-xs font-mono font-semibold text-slate-600 bg-slate-50 px-2 py-1 rounded border border-slate-200">{user._id}</p>
            </div>

            <div className="col-span-2 mt-4"><h3 className="text-xs font-bold uppercase tracking-wide text-slate-400 mb-3">Referral Information</h3></div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-400">Referral Code</p>
              {user.referralCode
                ? <p className="text-sm font-mono font-bold text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg inline-block">{user.referralCode}</p>
                : <p className="text-sm text-slate-300">—</p>}
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-400">Referred By</p>
              {user.referredBy
                ? <p className="text-sm font-mono font-semibold text-slate-600 bg-slate-50 px-3 py-1.5 rounded-lg inline-block border border-slate-200">{user.referredBy}</p>
                : <p className="text-sm text-slate-300">Direct Signup</p>}
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-400">Total Referrals</p>
              <p className="text-sm font-bold text-slate-800">
                {user.totalLeads
                  ? <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 px-3 py-1 rounded-lg border border-amber-200">👥 {user.totalLeads ?? (user as any).referrals ?? 0}</span>
                  : "0"}
              </p>
            </div>

            <div className="col-span-2 mt-4"><h3 className="text-xs font-bold uppercase tracking-wide text-slate-400 mb-3">Earnings</h3></div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-400">Total Earnings</p>
              <p className="text-lg font-black text-emerald-600">{user.totalEarnings ? `₹${user.totalEarnings.toLocaleString("en-IN")}` : "₹0"}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-400">Pending Earnings</p>
              <p className="text-lg font-black text-amber-600">{user.pendingEarnings ? `₹${user.pendingEarnings.toLocaleString("en-IN")}` : "₹0"}</p>
            </div>

            <div className="col-span-2 mt-4"><h3 className="text-xs font-bold uppercase tracking-wide text-slate-400 mb-3">Account Details</h3></div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-400">Created At</p>
              <p className="text-sm font-semibold text-slate-800">
                {new Date(user.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
              </p>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
          {user.phone && <a href={`tel:${user.phone}`} className="px-4 py-2 text-sm font-semibold rounded-lg bg-sky-500 text-white hover:bg-sky-600 transition-colors">📞 Call</a>}
          <a href={`mailto:${user.email}`} className="px-4 py-2 text-sm font-semibold rounded-lg bg-slate-600 text-white hover:bg-slate-700 transition-colors">✉️ Email</a>
          <button onClick={onClose} className="px-4 py-2 text-sm font-semibold rounded-lg bg-slate-200 text-slate-700 hover:bg-slate-300 transition-colors">Close</button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1">
      <p className="text-xs font-medium text-slate-400">{label}</p>
      <p className="text-sm font-semibold text-slate-800">{value}</p>
    </div>
  );
}

// ── Recursive tree row ─────────────────────────────────
function UserRow({
  node, depth, index, onView, onDelete,
}: {
  node: UserNode;
  depth: number;
  index: number;
  onView: (user: User) => void;
  onDelete: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const hasChildren = node.children.length > 0;

  const ROLE_STYLE: Record<string, string> = {
    admin: "bg-red-100 text-red-600 border border-red-200",
    user: "bg-amber-100 text-amber-700 border border-amber-200",
  };

  return (
    <>
      <tr className={`transition-colors ${depth === 0 ? "hover:bg-slate-50" : depth === 1 ? "bg-slate-50/60 hover:bg-slate-100/60" : "bg-amber-50/40 hover:bg-amber-50/80"}`}>

        {/* Index */}
        <td className="px-4 py-3 text-slate-400 text-xs font-medium w-10">
          {depth === 0 ? index : ""}
        </td>

        {/* Name + indent + toggle */}
        <td className="px-4 py-3">
          <div className="flex items-center gap-2" style={{ paddingLeft: depth * 20 }}>
            {hasChildren ? (
              <button onClick={() => setOpen((o) => !o)} className="shrink-0 w-5 h-5 rounded-md bg-amber-100 hover:bg-amber-200 text-amber-700 flex items-center justify-center text-[10px] font-black transition-colors">
                {open ? "−" : "+"}
              </button>
            ) : (
              <span className="shrink-0 w-5 h-5 flex items-center justify-center">
                {depth > 0 && <span className="block w-3 h-3 border-l-2 border-b-2 border-slate-300 rounded-bl-sm ml-1 mt-1" />}
              </span>
            )}
            <div className={`shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-black ${depth === 0 ? "bg-gradient-to-br from-slate-700 to-slate-600" : depth === 1 ? "bg-gradient-to-br from-amber-500 to-yellow-400" : "bg-gradient-to-br from-sky-500 to-blue-400"}`}>
              {node.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-800 truncate">{node.name}</p>
              {node.phone && <p className="text-[10px] text-slate-400">{node.phone}</p>}
            </div>
          </div>
        </td>

        <td className="px-4 py-3 text-sm text-slate-500 max-w-[180px] truncate">{node.email}</td>
        <td className="px-4 py-3">
          <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full capitalize ${ROLE_STYLE[node.role] ?? "bg-slate-100 text-slate-500 border border-slate-200"}`}>{node.role}</span>
        </td>
        <td className="px-4 py-3">
          {node.referralCode
            ? <span className="text-xs font-mono font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">{node.referralCode}</span>
            : <span className="text-xs text-slate-300">—</span>}
        </td>
        <td className="px-4 py-3">
          {hasChildren
            ? <button onClick={() => setOpen((o) => !o)} className="inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 border border-amber-200 hover:bg-amber-200 transition-colors">👥 {node.children.length} {open ? "▲" : "▼"}</button>
            : <span className="text-xs text-slate-300">—</span>}
        </td>
        <td className="px-4 py-3 text-sm font-semibold">
          {node.totalEarnings ? <span className="text-emerald-600">₹{node.totalEarnings.toLocaleString("en-IN")}</span> : "—"}
        </td>
        <td className="px-4 py-3 text-xs text-slate-400 whitespace-nowrap">
          {new Date(node.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
        </td>
        <td className="px-4 py-3">
          <div className="flex items-center gap-1.5">
            <button onClick={() => onView(node)} className="text-[11px] px-2 py-1 rounded-md bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors font-medium">View</button>
            <button onClick={() => onDelete(node._id)} className="text-[11px] px-2 py-1 rounded-md bg-red-50 text-red-500 hover:bg-red-100 transition-colors font-medium">Delete</button>
          </div>
        </td>
      </tr>

      {open && node.children.map((child, i) => (
        <UserRow key={child._id} node={child} depth={depth + 1} index={i + 1} onView={onView} onDelete={onDelete} />
      ))}
    </>
  );
}

// ── Main component ─────────────────────────────────────
export default function AdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"tree" | "flat">("flat");
  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [meta, setMeta] = useState<Meta>({ total: 0, page: 1, limit: 10, totalPages: 1 });
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const { toast, showToast } = useToast();
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  const fetchUsers = async (page: number, perPage: number) => {
    setLoading(true);
    try {
      const res = await api.get("/user", { params: { page, limit: perPage } });
      if (Array.isArray(res.data)) {
        setUsers(res.data);
        setMeta({ total: res.data.length, page: 1, limit: res.data.length, totalPages: 1 });
      } else if (res.data.data) {
        setUsers(res.data.data);
        setMeta(res.data.meta ?? { total: res.data.data.length, page, limit: perPage, totalPages: 1 });
      }
    } catch {
      showToast("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(currentPage, limit); }, [currentPage, limit]);

  const handlePageChange = (page: number) => {
    if (page < 1 || page > meta.totalPages || page === currentPage) return;
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLimitChange = (newLimit: number) => {
    if (newLimit === limit) return;
    setCurrentPage(1);
    setLimit(newLimit);
  };

  const handleDeleteClick = (id: string) => {
    setSelectedUserId(id);
    setIsDeleteModalOpen(true);
  };


  const confirmDelete = async () => {
    if (!selectedUserId) return;

    try {
      await api.delete(`/user/${selectedUserId}`);
      setUsers((prev) => prev.filter((u) => u._id !== selectedUserId));
      setMeta((prev) => ({ ...prev, total: Math.max(prev.total - 1, 0) }));
      showToast("User deleted successfully");
    } catch {
      showToast("Failed to delete user");
    } finally {
      setIsDeleteModalOpen(false);
      setSelectedUserId(null);
    }
  };

  const filtered = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      (u.referralCode ?? "").toLowerCase().includes(search.toLowerCase())
  );

  const tree = buildTree(search ? filtered : users);

  const totalEarnings = users.reduce((s, u) => s + (u.totalEarnings ?? 0), 0);
  const totalReferrals = users.reduce((s, u) => s + (u.totalLeads ?? 0), 0);

  return (
    <>
      <div className="space-y-4">

        {/* Summary cards */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Total Users", value: meta.total, icon: "👥", color: "from-slate-800 to-slate-700" },
            { label: "Total Referrals", value: totalReferrals, icon: "🔗", color: "from-amber-500 to-yellow-400" },
            { label: "Total Earnings", value: `₹${totalEarnings.toLocaleString("en-IN")}`, icon: "💰", color: "from-emerald-600 to-green-500" },
          ].map((s) => (
            <div key={s.label} className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${s.color} p-5 shadow-sm`}>
              <span className="pointer-events-none absolute -right-3 -top-3 w-16 h-16 rounded-full bg-white/10" />
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-white/60">{s.label}</span>
                <span className="text-lg">{s.icon}</span>
              </div>
              <div className="text-3xl font-black text-white tabular-nums">{loading ? "…" : s.value}</div>
            </div>
          ))}
        </div>

        {/* Table card */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">

          {/* Toolbar */}
          <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100 flex-wrap">
            <input
              type="text"
              placeholder="Search name, email or referral code…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 min-w-[200px] px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-amber-400 transition-colors"
            />
            <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
              {(["flat", "tree"] as const).map((mode) => (
                <button key={mode} onClick={() => setViewMode(mode)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${viewMode === mode ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}>
                  {mode === "tree" ? "🌳 Tree" : "📋 Flat"}
                </button>
              ))}
            </div>
            <span className="text-xs text-slate-400 whitespace-nowrap">{filtered.length} of {meta.total} users</span>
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
                    {/* ✅ Index column */}
                    <th className="px-4 py-3 text-left font-medium w-10">#</th>
                    <th className="px-4 py-3 text-left font-medium">Name</th>
                    <th className="px-4 py-3 text-left font-medium">Email</th>
                    <th className="px-4 py-3 text-left font-medium w-20">Role</th>
                    <th className="px-4 py-3 text-left font-medium w-32">Referral Code</th>
                    <th className="px-4 py-3 text-left font-medium w-28">Referrals</th>
                    <th className="px-4 py-3 text-left font-medium w-28">Earnings</th>
                    <th className="px-4 py-3 text-left font-medium w-28">Joined</th>
                    <th className="px-4 py-3 text-left font-medium w-32">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {viewMode === "tree" ? (
                    tree.map((node, i) => (
                      <UserRow key={node._id} node={node} depth={0}
                        // ✅ Global index accounting for pagination
                        index={(currentPage - 1) * limit + i + 1}
                        onView={setSelectedUser} onDelete={handleDeleteClick}
                      />
                    ))
                  ) : (
                    filtered.map((u, i) => (
                      <tr key={u._id} className="hover:bg-slate-50 transition-colors">
                        {/* ✅ Index cell */}
                        <td className="px-4 py-3 text-slate-400 text-xs font-medium">
                          {(currentPage - 1) * limit + i + 1}
                        </td>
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
                          <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full capitalize ${u.role === "admin" ? "bg-red-100 text-red-600 border border-red-200" : "bg-amber-100 text-amber-700 border border-amber-200"}`}>{u.role}</span>
                        </td>
                        <td className="px-4 py-3">
                          {u.referralCode
                            ? <span className="text-xs font-mono font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">{u.referralCode}</span>
                            : <span className="text-xs text-slate-300">—</span>}
                        </td>
                        <td className="px-4 py-3">
                          {u.totalLeads
                            ? <span className="inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">👥 {u.totalLeads}</span>
                            : "—"}
                        </td>
                        <td className="px-4 py-3 text-sm font-semibold">
                          {u.totalEarnings ? <span className="text-emerald-600">₹{u.totalEarnings.toLocaleString("en-IN")}</span> : "—"}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-400 whitespace-nowrap">
                          {new Date(u.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            <button onClick={() => setSelectedUser(u)} className="text-[11px] px-2 py-1 rounded-md bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors font-medium">View</button>
                            <button onClick={() => handleDeleteClick(u._id)} className="text-[11px] px-2 py-1 rounded-md bg-red-50 text-red-500 hover:bg-red-100 transition-colors font-medium">Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}


          {isDeleteModalOpen && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <div className="bg-white rounded-xl p-6 w-[350px] shadow-lg">
                <h2 className="text-lg font-semibold mb-3">Confirm Delete</h2>
                <p className="text-sm text-gray-600 mb-5">
                  Are you sure you want to delete this user? This action cannot be undone.
                </p>

                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => setIsDeleteModalOpen(false)}
                    className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300"
                  >
                    Cancel
                  </button>

                  <button
                    onClick={confirmDelete}
                    className="px-4 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          )}
          {/* ✅ AppPagination component */}
          {!loading && (
            <AppPagination
              page={currentPage}
              totalPages={meta.totalPages}
              limit={limit}
              onPageChange={handlePageChange}
              onLimitChange={handleLimitChange}
            />
          )}
        </div>
      </div>

      {selectedUser && <ViewUserModal user={selectedUser} onClose={() => setSelectedUser(null)} />}
      <Toast message={toast} />
    </>
  );
}