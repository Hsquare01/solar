import { useEffect, useState } from "react";
import api from "../../lib/api";
import Toast, { useToast } from "../../components/Toast";
import AppPagination from "../../components/Pagination";

type Query = {
  _id: string;
  name: string;
  phone: string;
  email: string;
  projectType: string;
  message: string;
  status: "New" | "Contacted" | "Resolved" | "Closed";
  createdAt: string;
};

type Meta = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
};

const STATUS_STYLES: Record<string, string> = {
  New:       "bg-yellow-100 text-yellow-700",
  Contacted: "bg-blue-100 text-blue-700",
  Resolved:  "bg-green-100 text-green-700",
  Closed:    "bg-slate-100 text-slate-500",
};

const STATUS_OPTIONS = ["New", "Contacted", "Resolved", "Closed"] as const;
const DEFAULT_LIMIT = 10;

function QueryModal({ query, onClose }: { query: Query; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
          <div>
            <h2 className="text-base font-bold text-slate-800">{query.name}</h2>
            <p className="text-xs text-slate-400 mt-0.5">Query Details</p>
          </div>
          <button onClick={onClose} className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-200 hover:bg-red-100 text-slate-500 hover:text-red-500 transition-colors text-lg font-bold">✕</button>
        </div>
        <div className="px-6 py-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Phone"><a href={`tel:${query.phone}`} className="text-blue-600 hover:underline font-medium">{query.phone}</a></Field>
            <Field label="Email"><a href={`mailto:${query.email}`} className="text-blue-600 hover:underline font-medium break-all">{query.email}</a></Field>
            <Field label="Project Type"><span className="inline-block px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md text-xs font-medium">{query.projectType}</span></Field>
            <Field label="Date">{new Date(query.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</Field>
            <Field label="Status"><span className={`inline-block px-2 py-0.5 rounded-md text-xs font-semibold ${STATUS_STYLES[query.status] ?? "bg-slate-100 text-slate-500"}`}>{query.status}</span></Field>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1.5">Message</p>
            <div className="bg-amber-50 border border-amber-100 rounded-xl px-4 py-3 text-sm text-slate-700 leading-relaxed min-h-[60px]">
              {query.message || <span className="text-slate-400 italic">No message provided.</span>}
            </div>
          </div>
        </div>
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100 bg-slate-50">
          <a href={`tel:${query.phone}`} className="px-4 py-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors text-sm font-medium">📞 Call</a>
          <a href={`mailto:${query.email}`} className="px-4 py-2 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors text-sm font-medium">✉️ Email</a>
          <button onClick={onClose} className="px-5 py-2 rounded-lg bg-green-500 hover:bg-green-600 text-white text-sm font-semibold transition-colors shadow-sm">OK</button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1">{label}</p>
      <div className="text-sm text-slate-700">{children}</div>
    </div>
  );
}

export default function AdminQueries() {
  const [queries, setQueries] = useState<Query[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterProject, setFilterProject] = useState("all");
  const [selectedQuery, setSelectedQuery] = useState<Query | null>(null);
  const [actionLoading, setActionLoading] = useState<Record<string, boolean>>({});
  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_LIMIT);
  const [meta, setMeta] = useState<Meta>({
    total: 0, page: 1, limit: DEFAULT_LIMIT,
    totalPages: 1, hasNextPage: false, hasPrevPage: false,
  });

  const { toast, showToast } = useToast();

  // ── Single fetch function — page & limit always explicit ─
  const fetchQueries = async (page: number, perPage: number) => {
    setLoading(true);
    try {
      const res = await api.get("/queries", { params: { page, limit: perPage } });
      setQueries(res.data.data);
      // Override meta.page with our local value so they never drift apart
      setMeta({ ...res.data.meta, page });
    } catch {
      showToast("Failed to load queries");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueries(currentPage, limit);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, limit]);

  // ── Previous / Next / numbered page clicks ────────────
  const handlePageChange = (page: number) => {
    if (page < 1 || page > meta.totalPages || page === currentPage) return;
    setSelectedQuery(null);
    setCurrentPage(page);                   // triggers useEffect → fetchQueries
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLimitChange = (newLimit: number) => {
    if (newLimit === limit) return;
    setSelectedQuery(null);
    setCurrentPage(1);                      // back to page 1
    setLimit(newLimit);                     // triggers useEffect → fetchQueries
  };

  const updateStatus = async (id: string, newStatus: string) => {
    const original = queries.find((q) => q._id === id);
    if (!original) return;
    setQueries((prev) => prev.map((q) => q._id === id ? { ...q, status: newStatus as Query["status"] } : q));
    setActionLoading((prev) => ({ ...prev, [id]: true }));
    try {
      await api.patch(`/queries/${id}`, { status: newStatus });
      showToast(`Status updated to "${newStatus}"`);
    } catch (err: any) {
      setQueries((prev) => prev.map((q) => q._id === id ? { ...q, status: original.status } : q));
      showToast(err.response?.data?.message || "Failed to update status");
    } finally {
      setActionLoading((prev) => ({ ...prev, [id]: false }));
    }
  };

  const deleteQuery = async (id: string) => {
    if (!window.confirm("Delete this query? This cannot be undone.")) return;
    const originalQueries = queries;
    const originalMeta = meta;
    setQueries((prev) => prev.filter((q) => q._id !== id));
    setMeta((prev) => ({ ...prev, total: Math.max(prev.total - 1, 0) }));
    if (selectedQuery?._id === id) setSelectedQuery(null);
    setActionLoading((prev) => ({ ...prev, [id]: true }));
    try {
      await api.delete(`/queries/${id}`);
      showToast("Query deleted successfully");
      if (queries.length === 1 && currentPage > 1) {
        setCurrentPage((p) => p - 1);      // triggers useEffect
      } else {
        await fetchQueries(currentPage, limit);
      }
    } catch (err: any) {
      setQueries(originalQueries);
      setMeta(originalMeta);
      showToast(err.response?.data?.message || "Failed to delete query");
    } finally {
      setActionLoading((prev) => ({ ...prev, [id]: false }));
    }
  };

  const projectTypes = [
    "all",
    ...Array.from(new Set(queries.map((q) => q.projectType).filter(Boolean))),
  ];

  const filtered = queries.filter((q) => {
    const matchSearch =
      q.name.toLowerCase().includes(search.toLowerCase()) ||
      q.email.toLowerCase().includes(search.toLowerCase()) ||
      q.phone.includes(search);
    const matchStatus  = filterStatus  === "all" || q.status      === filterStatus;
    const matchProject = filterProject === "all" || q.projectType === filterProject;
    return matchSearch && matchStatus && matchProject;
  });

  return (
    <>
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {/* Filters */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100 flex-wrap">
          <input
            type="text"
            placeholder="Search name, email, phone…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 min-w-[200px] px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-amber-400 transition-colors"
          />
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="text-sm px-3 py-2 border border-slate-200 rounded-lg outline-none text-slate-600 bg-white">
            <option value="all">All Status</option>
            {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <select value={filterProject} onChange={(e) => setFilterProject(e.target.value)} className="text-sm px-3 py-2 border border-slate-200 rounded-lg outline-none text-slate-600 bg-white">
            {projectTypes.map((p) => <option key={p} value={p}>{p === "all" ? "All Projects" : p}</option>)}
          </select>
          <span className="text-xs text-slate-400 ml-auto whitespace-nowrap">{meta.total} total · {filtered.length} shown</span>
        </div>

        {/* Table */}
        {loading ? (
          <div className="flex items-center justify-center py-20 text-slate-400 text-sm gap-2">
            <div className="w-5 h-5 border-2 border-slate-300 border-t-amber-400 rounded-full animate-spin" />
            Loading queries…
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex items-center justify-center py-20 text-slate-400 text-sm">No queries found</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-xs text-slate-400 uppercase tracking-wide border-b border-slate-100">
                  <th className="px-4 py-3 text-left font-medium w-10">#</th>
                  <th className="px-4 py-3 text-left font-medium w-36">Name</th>
                  <th className="px-4 py-3 text-left font-medium w-36">Phone</th>
                  <th className="px-4 py-3 text-left font-medium">Email</th>
                  <th className="px-4 py-3 text-left font-medium w-32">Project</th>
                  <th className="px-4 py-3 text-left font-medium w-32">Status</th>
                  <th className="px-4 py-3 text-left font-medium w-24">Date</th>
                  <th className="px-4 py-3 text-left font-medium w-36">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((q, index) => {
                  const busy = actionLoading[q._id] || false;
                  const globalIndex = (currentPage - 1) * limit + index + 1;
                  return (
                    <tr key={q._id} className={`hover:bg-slate-50 transition-colors cursor-pointer ${busy ? "opacity-60 pointer-events-none" : ""}`} onClick={() => setSelectedQuery(q)}>
                      <td className="px-4 py-3 text-slate-400 text-xs font-medium">{globalIndex}</td>
                      <td className="px-4 py-3 font-medium text-slate-800 whitespace-nowrap">{q.name}</td>
                      <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{q.phone}</td>
                      <td className="px-4 py-3 text-slate-500 max-w-[200px] truncate">{q.email}</td>
                      <td className="px-4 py-3"><span className="text-xs px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md font-medium whitespace-nowrap">{q.projectType}</span></td>
                      <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                        <select value={q.status} disabled={busy} onChange={(e) => updateStatus(q._id, e.target.value)} className={`text-xs font-semibold px-2 py-1 rounded-md border-0 outline-none cursor-pointer disabled:opacity-50 ${STATUS_STYLES[q.status] ?? "bg-slate-100 text-slate-500"}`}>
                          {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </td>
                      <td className="px-4 py-3 text-slate-400 text-xs whitespace-nowrap">{new Date(q.createdAt).toLocaleDateString("en-IN")}</td>
                      <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center gap-1.5 whitespace-nowrap">
                          <a href={`tel:${q.phone}`} className="text-xs px-2.5 py-1 rounded-md bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors font-medium">Call</a>
                          <a href={`mailto:${q.email}`} className="text-xs px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors font-medium">Email</a>
                          <button onClick={() => deleteQuery(q._id)} disabled={busy} className="text-xs px-2.5 py-1 rounded-md bg-red-50 text-red-500 hover:bg-red-100 transition-colors font-medium disabled:opacity-50">{busy ? "…" : "Delete"}</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Always show pagination so user can navigate even on empty filtered results */}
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

      {selectedQuery && <QueryModal query={selectedQuery} onClose={() => setSelectedQuery(null)} />}
      <Toast message={toast} />
    </>
  );
}