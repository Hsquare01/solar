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

const STATUS_STYLES: Record<string, string> = {
  New:       "bg-amber-100 text-amber-700 border border-amber-200",
  Contacted: "bg-sky-100 text-sky-700 border border-sky-200",
  Resolved:  "bg-emerald-100 text-emerald-700 border border-emerald-200",
  Closed:    "bg-slate-100 text-slate-500 border border-slate-200",
};

const STATUS_DOT: Record<string, string> = {
  New:       "bg-amber-400",
  Contacted: "bg-sky-400",
  Resolved:  "bg-emerald-500",
  Closed:    "bg-slate-400",
};

// ── Modal ──────────────────────────────────────────────
function QueryModal({ query, onClose }: { query: Query; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200">
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-slate-900 to-slate-800">
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-widest font-semibold mb-0.5">Query Detail</p>
            <h2 className="text-white font-bold text-lg">{query.name}</h2>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-white/10 hover:bg-red-500 text-white transition-colors flex items-center justify-center text-sm font-bold">✕</button>
        </div>
        <div className="px-6 py-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Phone</p>
              <a href={`tel:${query.phone}`} className="text-sm font-semibold text-sky-600 hover:underline">{query.phone}</a>
            </div>
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Project</p>
              <p className="text-sm font-semibold text-slate-700">{query.projectType}</p>
            </div>
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 col-span-2">
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Email</p>
              <a href={`mailto:${query.email}`} className="text-sm font-semibold text-sky-600 hover:underline break-all">{query.email}</a>
            </div>
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Status</p>
              <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-2 py-0.5 rounded-full ${STATUS_STYLES[query.status] ?? "bg-slate-100 text-slate-500"}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT[query.status] ?? "bg-slate-400"}`} />
                {query.status}
              </span>
            </div>
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Date</p>
              <p className="text-sm font-semibold text-slate-700">{new Date(query.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
            </div>
          </div>
          <div className="bg-amber-50 border border-amber-100 rounded-xl p-4">
            <p className="text-[10px] font-bold uppercase tracking-widest text-amber-500 mb-2">Message</p>
            <p className="text-sm text-slate-700 leading-relaxed">{query.message || <span className="italic text-slate-400">No message provided.</span>}</p>
          </div>
        </div>
        <div className="flex gap-3 px-6 pb-5">
          <a href={`tel:${query.phone}`} className="flex-1 text-center py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-sm font-bold transition-colors">📞 Call</a>
          <a href={`mailto:${query.email}`} className="flex-1 text-center py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold transition-colors">✉️ Email</a>
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-bold transition-colors">OK</button>
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [queries, setQueries] = useState<Query[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedQuery, setSelectedQuery] = useState<Query | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => { fetchQueries(); }, []);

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
      setQueries((prev) => prev.map((q) => (q._id === id ? { ...q, status } : q)));
      showToast(`Status updated to "${status}"`);
    } catch {
      showToast("Failed to update status");
    } finally {
      setUpdatingId(null);
    }
  };

  const deleteQuery = async (id: string) => {
    if (!window.confirm("Delete this query?")) return;
    try {
      await api.delete(`/queries/${id}`);
      setQueries((prev) => prev.filter((q) => q._id !== id));
      if (selectedQuery?._id === id) setSelectedQuery(null);
      showToast("Query deleted");
    } catch {
      showToast("Failed to delete query");
    }
  };

  const stats = {
    total:     queries.length,
    new:       queries.filter((q) => q.status === "New").length,
    contacted: queries.filter((q) => q.status === "Contacted").length,
    resolved:  queries.filter((q) => q.status === "Resolved").length,
    closed:    queries.filter((q) => q.status === "Closed").length,
  };

  const conversionRate = stats.total > 0 ? Math.round((stats.resolved / stats.total) * 100) : 0;

  const projectBreakdown = Array.from(new Set(queries.map((q) => q.projectType).filter(Boolean))).map((p) => ({
    name: p,
    count: queries.filter((q) => q.projectType === p).length,
  })).sort((a, b) => b.count - a.count);

  const recentQueries = [...queries].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 6);

  const STATUS_OPTIONS = ["New", "Contacted", "Resolved", "Closed"];

  return (
    <div className="min-h-screen bg-[#f1f5f9] font-sans">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap');
        .dash-root { font-family: 'DM Sans', sans-serif; }
        .mono { font-family: 'DM Mono', monospace; }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; } to { opacity: 1; }
        }
        .card-anim { animation: slideUp 0.4s ease both; }
        .card-anim:nth-child(1) { animation-delay: 0.05s; }
        .card-anim:nth-child(2) { animation-delay: 0.10s; }
        .card-anim:nth-child(3) { animation-delay: 0.15s; }
        .card-anim:nth-child(4) { animation-delay: 0.20s; }
        .shimmer {
          background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
        }
        @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
      `}</style>

      <div className="dash-root p-6 max-w-[1400px] mx-auto space-y-6">

        {/* ── PAGE HEADER ── */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400 mb-1">Ratandeep Solar · Admin</p>
            <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-xs text-slate-400">Today</p>
              <p className="text-sm font-semibold text-slate-700 mono">{new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-amber-200">A</div>
          </div>
        </div>

        {/* ── KPI CARDS ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: "Total Queries", value: stats.total, sub: "All time",
              icon: "📋", grad: "from-slate-800 to-slate-700", text: "text-white", subtext: "text-slate-400",
              valtext: "text-white",
            },
            {
              label: "New Leads", value: stats.new, sub: `${stats.total > 0 ? Math.round((stats.new / stats.total) * 100) : 0}% of total`,
              icon: "⚡", grad: "from-amber-500 to-yellow-400", text: "text-white", subtext: "text-amber-100",
              valtext: "text-white",
            },
            {
              label: "Contacted", value: stats.contacted, sub: `${stats.total > 0 ? Math.round((stats.contacted / stats.total) * 100) : 0}% of total`,
              icon: "📞", grad: "from-sky-600 to-blue-500", text: "text-white", subtext: "text-sky-100",
              valtext: "text-white",
            },
            {
              label: "Resolved", value: stats.resolved, sub: `${conversionRate}% conversion`,
              icon: "✅", grad: "from-emerald-600 to-green-500", text: "text-white", subtext: "text-emerald-100",
              valtext: "text-white",
            },
          ].map((s, i) => (
            <div key={s.label} className={`card-anim bg-gradient-to-br ${s.grad} rounded-2xl p-5 shadow-sm relative overflow-hidden`}
              style={{ animationDelay: `${i * 0.07}s` }}>
              {/* Decorative circle */}
              <div className="absolute -right-4 -top-4 w-20 h-20 rounded-full bg-white/10" />
              <div className="absolute -right-1 -bottom-6 w-14 h-14 rounded-full bg-white/5" />
              <div className="relative">
                <div className="flex items-center justify-between mb-3">
                  <span className={`text-xs font-bold uppercase tracking-widest ${s.subtext}`}>{s.label}</span>
                  <span className="text-xl">{s.icon}</span>
                </div>
                <div className={`text-4xl font-bold mono ${s.valtext} mb-1`}>{s.value}</div>
                <div className={`text-xs ${s.subtext}`}>{s.sub}</div>
              </div>
            </div>
          ))}
        </div>

        {/* ── MAIN GRID ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Recent Queries — takes 2 cols */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <div>
                <h2 className="font-bold text-slate-800">Recent Queries</h2>
                <p className="text-xs text-slate-400 mt-0.5">Latest {recentQueries.length} enquiries received</p>
              </div>
              <span className="text-xs font-bold text-amber-600 bg-amber-50 px-3 py-1.5 rounded-full border border-amber-100">
                View all →
              </span>
            </div>

            {loading ? (
              <div className="p-6 space-y-3">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-12 rounded-xl shimmer" />
                ))}
              </div>
            ) : recentQueries.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-slate-300">
                <span className="text-4xl mb-3">📭</span>
                <p className="text-sm font-medium">No queries yet</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-50">
                {recentQueries.map((q) => (
                  <div
                    key={q._id}
                    className="flex items-center gap-4 px-6 py-3.5 hover:bg-slate-50 transition-colors cursor-pointer group"
                    onClick={() => setSelectedQuery(q)}
                  >
                    {/* Avatar */}
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-slate-700 to-slate-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                      {q.name.charAt(0).toUpperCase()}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-slate-800 truncate">{q.name}</p>
                        <span className="text-[10px] px-1.5 py-0.5 bg-slate-100 text-slate-500 rounded font-medium shrink-0">{q.projectType}</span>
                      </div>
                      <p className="text-xs text-slate-400 truncate">{q.phone} · {q.email}</p>
                    </div>

                    {/* Status */}
                    <span className={`shrink-0 inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full ${STATUS_STYLES[q.status] ?? "bg-slate-100 text-slate-500"}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT[q.status] ?? "bg-slate-400"}`} />
                      {q.status}
                    </span>

                    {/* Date */}
                    <p className="shrink-0 text-xs text-slate-400 mono w-20 text-right">
                      {new Date(q.createdAt).toLocaleDateString("en-IN")}
                    </p>

                    {/* Actions — appear on hover */}
                    <div className="shrink-0 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
                      <select
                        value={q.status}
                        disabled={updatingId === q._id}
                        onChange={(e) => updateStatus(q._id, e.target.value)}
                        className="text-[11px] border border-slate-200 rounded-lg px-1.5 py-1 outline-none bg-white text-slate-600 cursor-pointer"
                      >
                        {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <button
                        onClick={() => deleteQuery(q._id)}
                        className="text-[11px] px-2 py-1 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors font-medium"
                      >
                        Del
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right column */}
          <div className="space-y-5">

            {/* Conversion Rate */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4">Conversion Rate</p>
              <div className="flex items-center justify-between mb-3">
                <span className="text-4xl font-bold mono text-slate-900">{conversionRate}%</span>
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${conversionRate >= 50 ? "bg-emerald-100 text-emerald-700" : conversionRate >= 25 ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-600"}`}>
                  {conversionRate >= 50 ? "🔥 Strong" : conversionRate >= 25 ? "📈 Growing" : "🌱 Early"}
                </span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                <div
                  className="h-3 rounded-full bg-gradient-to-r from-emerald-400 to-emerald-600 transition-all duration-700"
                  style={{ width: `${conversionRate}%` }}
                />
              </div>
              <p className="text-xs text-slate-400 mt-2">{stats.resolved} resolved of {stats.total} total</p>
            </div>

            {/* Status Breakdown */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4">Pipeline Status</p>
              <div className="space-y-3">
                {[
                  { label: "New",       count: stats.new,       color: "bg-amber-400",   track: "bg-amber-100" },
                  { label: "Contacted", count: stats.contacted, color: "bg-sky-500",     track: "bg-sky-100" },
                  { label: "Resolved",  count: stats.resolved,  color: "bg-emerald-500", track: "bg-emerald-100" },
                  { label: "Closed",    count: stats.closed,    color: "bg-slate-400",   track: "bg-slate-100" },
                ].map((item) => (
                  <div key={item.label}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${item.color}`} />
                        <span className="text-xs font-semibold text-slate-600">{item.label}</span>
                      </div>
                      <span className="text-xs font-bold mono text-slate-700">{item.count}</span>
                    </div>
                    <div className={`w-full ${item.track} rounded-full h-1.5 overflow-hidden`}>
                      <div
                        className={`${item.color} h-1.5 rounded-full transition-all duration-700`}
                        style={{ width: stats.total > 0 ? `${(item.count / stats.total) * 100}%` : "0%" }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Project Breakdown */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4">By Project Type</p>
              {projectBreakdown.length === 0 ? (
                <p className="text-xs text-slate-300 text-center py-4">No data yet</p>
              ) : (
                <div className="space-y-2.5">
                  {projectBreakdown.map((p, i) => {
                    const pct = stats.total > 0 ? Math.round((p.count / stats.total) * 100) : 0;
                    const colors = ["bg-amber-500", "bg-sky-500", "bg-violet-500", "bg-rose-500", "bg-teal-500"];
                    return (
                      <div key={p.name} className="flex items-center gap-3">
                        <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${colors[i % colors.length]}`} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-semibold text-slate-600 truncate">{p.name}</span>
                            <span className="text-xs mono text-slate-400 ml-2">{p.count}</span>
                          </div>
                          <div className="w-full bg-slate-100 rounded-full h-1 overflow-hidden">
                            <div className={`${colors[i % colors.length]} h-1 rounded-full`} style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                        <span className="text-[10px] font-bold text-slate-400 mono shrink-0 w-8 text-right">{pct}%</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal */}
      {selectedQuery && <QueryModal query={selectedQuery} onClose={() => setSelectedQuery(null)} />}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 bg-slate-900 text-white text-sm font-semibold px-5 py-3 rounded-xl shadow-2xl flex items-center gap-2.5 z-50" style={{ animation: "slideUp 0.3s ease" }}>
          <span className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center text-[11px]">✓</span>
          {toast}
        </div>
      )}
    </div>
  );
}