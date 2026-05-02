import { useEffect, useState } from "react";
import api from "../../lib/api";

type Query = {
  _id: string;
  name: string;
  phone: string;
  email: string;
  projectType: string;
  message: string;
  status: string;
  createdAt: string;
};

type Panel = "queries" | "analytics";

const STATUS_STYLES: Record<string, string> = {
  new: "bg-yellow-100 text-yellow-700",
  contacted: "bg-blue-100 text-blue-700",
  converted: "bg-green-100 text-green-700",
  closed: "bg-slate-100 text-slate-500",
};

const STATUS_OPTIONS = ["new", "contacted", "converted", "closed"];

export default function AdminDashboard() {
  const [queries, setQueries] = useState<Query[]>([]);
  const [loading, setLoading] = useState(true);
  const [panel, setPanel] = useState<Panel>("queries");
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterProject, setFilterProject] = useState("all");
  const [toast, setToast] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    fetchQueries();
  }, []);

  const fetchQueries = async () => {
    try {
      const res = await api.get("/queries");
      setQueries(res.data.data);
    } catch {
      showToast("Failed to load queries");
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const updateStatus = async (id: string, status: string) => {
    setUpdatingId(id);
    try {
      await api.patch(`/queries/${id}`, { status });
      setQueries((prev) =>
        prev.map((q) => (q._id === id ? { ...q, status } : q))
      );
      showToast(`Status updated to "${status}"`);
    } catch {
      showToast("Failed to update status");
    } finally {
      setUpdatingId(null);
    }
  };

  const deleteQuery = async (id: string) => {
    if (!window.confirm("Delete this query? This cannot be undone.")) return;
    try {
      await api.delete(`/queries/${id}`);
      setQueries((prev) => prev.filter((q) => q._id !== id));
      showToast("Query deleted");
    } catch {
      showToast("Failed to delete query");
    }
  };

  const projectTypes = ["all", ...Array.from(new Set(queries.map((q) => q.projectType).filter(Boolean)))];

  const filtered = queries.filter((q) => {
    const matchSearch =
      q.name.toLowerCase().includes(search.toLowerCase()) ||
      q.email.toLowerCase().includes(search.toLowerCase()) ||
      q.phone.includes(search);
    const matchStatus = filterStatus === "all" || q.status === filterStatus;
    const matchProject = filterProject === "all" || q.projectType === filterProject;
    return matchSearch && matchStatus && matchProject;
  });

  const stats = {
    total: queries.length,
    new: queries.filter((q) => q.status === "new").length,
    contacted: queries.filter((q) => q.status === "contacted").length,
    converted: queries.filter((q) => q.status === "converted").length,
  };

  const conversionRate = stats.total > 0 ? Math.round((stats.converted / stats.total) * 100) : 0;

  const projectBreakdown = projectTypes
    .filter((p) => p !== "all")
    .map((p) => ({
      name: p,
      count: queries.filter((q) => q.projectType === p).length,
    }));

  return (
    <div className="min-h-screen flex font-sans bg-slate-100 text-slate-800">

      {/* ── SIDEBAR ── */}
      <aside className="w-56 bg-slate-900 flex flex-col shrink-0 min-h-screen">
        <div className="px-5 py-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-amber-400 rounded-lg flex items-center justify-center text-slate-900 text-lg font-bold">☀</div>
            <div>
              <div className="text-white text-sm font-bold leading-tight">Ratandeep</div>
              <div className="text-amber-400 text-[10px] tracking-widest font-semibold">ADMIN PANEL</div>
            </div>
          </div>
        </div>

        <nav className="flex-1 py-4">
          {([
            { id: "queries", label: "All Queries", icon: "📋" },
            { id: "analytics", label: "Analytics", icon: "📊" },
          ] as { id: Panel; label: string; icon: string }[]).map((item) => (
            <button
              key={item.id}
              onClick={() => setPanel(item.id)}
              className={`flex items-center gap-3 w-full px-5 py-3 text-sm transition-all border-l-2 ${
                panel === item.id
                  ? "text-white bg-amber-400/10 border-amber-400"
                  : "text-white/50 border-transparent hover:text-white hover:bg-white/5"
              }`}
            >
              <span>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="px-5 py-4 border-t border-white/10">
          <div className="text-xs text-white/30 mb-1">Signed in as</div>
          <div className="text-xs text-white/60 font-medium">Admin</div>
        </div>
      </aside>

      {/* ── MAIN ── */}
      <div className="flex-1 flex flex-col">

        {/* Top bar */}
        <header className="bg-white border-b border-slate-200 px-7 h-14 flex items-center justify-between shrink-0">
          <h1 className="font-bold text-base text-slate-800">
            {panel === "queries" ? "All Queries" : "Analytics"}
          </h1>
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold bg-red-100 text-red-600 px-3 py-1 rounded-full">Admin</span>
            <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-white text-xs font-bold">A</div>
          </div>
        </header>

        <div className="flex-1 p-7 overflow-y-auto">

          {/* ── STATS (always visible) ── */}
          <div className="grid grid-cols-4 gap-4 mb-6">
            {[
              { label: "Total Queries", value: stats.total, accent: "bg-slate-400", icon: "📋", bg: "bg-slate-50" },
              { label: "New Leads", value: stats.new, accent: "bg-yellow-400", icon: "🆕", bg: "bg-yellow-50" },
              { label: "Contacted", value: stats.contacted, accent: "bg-blue-400", icon: "📞", bg: "bg-blue-50" },
              { label: "Converted", value: stats.converted, accent: "bg-green-500", icon: "✅", bg: "bg-green-50" },
            ].map((s) => (
              <div key={s.label} className="bg-white rounded-xl border border-slate-200 p-5 relative overflow-hidden">
                <div className={`absolute top-0 left-0 right-0 h-0.5 ${s.accent}`} />
                <div className={`absolute right-4 top-4 w-8 h-8 rounded-lg ${s.bg} flex items-center justify-center text-sm`}>{s.icon}</div>
                <div className="text-xs text-slate-400 font-medium uppercase tracking-wide mb-2">{s.label}</div>
                <div className="text-3xl font-bold text-slate-800">{s.value}</div>
              </div>
            ))}
          </div>

          {/* ══ QUERIES PANEL ══ */}
          {panel === "queries" && (
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">

              {/* Filters bar */}
              <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100 flex-wrap">
                <input
                  type="text"
                  placeholder="Search name, email, phone…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="flex-1 min-w-[180px] px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-amber-400 transition-colors"
                />
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="text-sm px-3 py-2 border border-slate-200 rounded-lg outline-none text-slate-600"
                >
                  <option value="all">All Status</option>
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                  ))}
                </select>
                <select
                  value={filterProject}
                  onChange={(e) => setFilterProject(e.target.value)}
                  className="text-sm px-3 py-2 border border-slate-200 rounded-lg outline-none text-slate-600"
                >
                  {projectTypes.map((p) => (
                    <option key={p} value={p}>{p === "all" ? "All Projects" : p}</option>
                  ))}
                </select>
                <span className="text-xs text-slate-400 ml-auto">{filtered.length} results</span>
              </div>

              {/* Table */}
              {loading ? (
                <div className="flex items-center justify-center py-20 text-slate-400 text-sm">Loading queries…</div>
              ) : filtered.length === 0 ? (
                <div className="flex items-center justify-center py-20 text-slate-400 text-sm">No queries found</div>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 text-xs text-slate-400 uppercase tracking-wide">
                      <th className="px-5 py-3 text-left font-medium">Name</th>
                      <th className="px-5 py-3 text-left font-medium">Phone</th>
                      <th className="px-5 py-3 text-left font-medium">Email</th>
                      <th className="px-5 py-3 text-left font-medium">Project</th>
                      <th className="px-5 py-3 text-left font-medium">Status</th>
                      <th className="px-5 py-3 text-left font-medium">Date</th>
                      <th className="px-5 py-3 text-left font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filtered.map((q) => (
                      <>
                        <tr
                          key={q._id}
                          className="hover:bg-slate-50 transition-colors cursor-pointer"
                          onClick={() => setExpandedId(expandedId === q._id ? null : q._id)}
                        >
                          <td className="px-5 py-3 font-medium">{q.name}</td>
                          <td className="px-5 py-3 text-slate-500">{q.phone}</td>
                          <td className="px-5 py-3 text-slate-500">{q.email}</td>
                          <td className="px-5 py-3">
                            <span className="text-xs px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md font-medium">{q.projectType}</span>
                          </td>
                          <td className="px-5 py-3" onClick={(e) => e.stopPropagation()}>
                            <select
                              value={q.status}
                              disabled={updatingId === q._id}
                              onChange={(e) => updateStatus(q._id, e.target.value)}
                              className={`text-xs font-semibold px-2 py-1 rounded-md border-0 outline-none cursor-pointer ${STATUS_STYLES[q.status] ?? "bg-slate-100 text-slate-500"}`}
                            >
                              {STATUS_OPTIONS.map((s) => (
                                <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                              ))}
                            </select>
                          </td>
                          <td className="px-5 py-3 text-slate-400 text-xs">{new Date(q.createdAt).toLocaleDateString("en-IN")}</td>
                          <td className="px-5 py-3" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center gap-2">
                              <a
                                href={`tel:${q.phone}`}
                                className="text-xs px-2.5 py-1 rounded-md bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors font-medium"
                              >
                                Call
                              </a>
                              <a
                                href={`mailto:${q.email}`}
                                className="text-xs px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors font-medium"
                              >
                                Email
                              </a>
                              <button
                                onClick={() => deleteQuery(q._id)}
                                className="text-xs px-2.5 py-1 rounded-md bg-red-50 text-red-500 hover:bg-red-100 transition-colors font-medium"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>

                        {/* Expanded message row */}
                        {expandedId === q._id && (
                          <tr key={`${q._id}-expanded`} className="bg-amber-50">
                            <td colSpan={7} className="px-5 py-3">
                              <div className="text-xs text-slate-500 font-medium uppercase tracking-wide mb-1">Message</div>
                              <div className="text-sm text-slate-700">{q.message || "No message provided."}</div>
                            </td>
                          </tr>
                        )}
                      </>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* ══ ANALYTICS PANEL ══ */}
          {panel === "analytics" && (
            <div className="space-y-5">
              {/* Conversion rate */}
              <div className="bg-white rounded-xl border border-slate-200 p-6">
                <div className="text-xs text-slate-400 uppercase tracking-wide font-medium mb-3">Conversion Rate</div>
                <div className="flex items-end gap-3 mb-3">
                  <div className="text-4xl font-bold text-slate-800">{conversionRate}%</div>
                  <div className="text-sm text-slate-400 mb-1">{stats.converted} of {stats.total} queries converted</div>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div
                    className="bg-green-500 h-2 rounded-full transition-all"
                    style={{ width: `${conversionRate}%` }}
                  />
                </div>
              </div>

              {/* Status breakdown */}
              <div className="bg-white rounded-xl border border-slate-200 p-6">
                <div className="text-xs text-slate-400 uppercase tracking-wide font-medium mb-4">Status Breakdown</div>
                <div className="space-y-3">
                  {[
                    { label: "New", count: stats.new, color: "bg-yellow-400" },
                    { label: "Contacted", count: stats.contacted, color: "bg-blue-400" },
                    { label: "Converted", count: stats.converted, color: "bg-green-500" },
                    { label: "Closed", count: queries.filter((q) => q.status === "closed").length, color: "bg-slate-300" },
                  ].map((item) => (
                    <div key={item.label}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-slate-600 font-medium">{item.label}</span>
                        <span className="text-slate-400">{item.count}</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-1.5">
                        <div
                          className={`${item.color} h-1.5 rounded-full transition-all`}
                          style={{ width: stats.total > 0 ? `${(item.count / stats.total) * 100}%` : "0%" }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Project type breakdown */}
              <div className="bg-white rounded-xl border border-slate-200 p-6">
                <div className="text-xs text-slate-400 uppercase tracking-wide font-medium mb-4">Queries by Project Type</div>
                <div className="space-y-3">
                  {projectBreakdown.map((p) => (
                    <div key={p.name}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-slate-600 font-medium">{p.name}</span>
                        <span className="text-slate-400">{p.count}</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-1.5">
                        <div
                          className="bg-amber-400 h-1.5 rounded-full transition-all"
                          style={{ width: stats.total > 0 ? `${(p.count / stats.total) * 100}%` : "0%" }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent 5 queries */}
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100">
                  <div className="text-xs text-slate-400 uppercase tracking-wide font-medium">Most Recent Queries</div>
                </div>
                <table className="w-full text-sm">
                  <tbody className="divide-y divide-slate-100">
                    {queries.slice(0, 5).map((q) => (
                      <tr key={q._id} className="hover:bg-slate-50">
                        <td className="px-5 py-3 font-medium">{q.name}</td>
                        <td className="px-5 py-3 text-slate-400 text-xs">{q.projectType}</td>
                        <td className="px-5 py-3">
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${STATUS_STYLES[q.status] ?? "bg-slate-100 text-slate-500"}`}>
                            {q.status}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-slate-400 text-xs">{new Date(q.createdAt).toLocaleDateString("en-IN")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── TOAST ── */}
      {toast && (
        <div className="fixed bottom-6 right-6 bg-slate-900 text-white text-sm font-medium px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 z-50">
          <span className="text-green-400">✓</span> {toast}
        </div>
      )}
    </div>
  );
}