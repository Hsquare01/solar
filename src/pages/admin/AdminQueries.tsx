import { Fragment, useEffect, useState } from "react";
import api from "../../lib/api";
import Toast, { useToast } from "../../components/Toast";
import AppPagination from "../../components/Pagination";

// ── Types ──────────────────────────────────────────────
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

// ── Constants ──────────────────────────────────────────
const STATUS_STYLES: Record<string, string> = {
  New: "bg-yellow-100 text-yellow-700",
  Contacted: "bg-blue-100 text-blue-700",
  Resolved: "bg-green-100 text-green-700",
  Closed: "bg-slate-100 text-slate-500",
};

const STATUS_OPTIONS = ["New", "Contacted", "Resolved", "Closed"] as const;
const DEFAULT_LIMIT = 10;

export default function AdminQueries() {
  const [queries, setQueries] = useState<Query[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterProject, setFilterProject] = useState("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<Record<string, boolean>>(
    {}
  );

  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_LIMIT);

  const [meta, setMeta] = useState<Meta>({
    total: 0,
    page: 1,
    limit: DEFAULT_LIMIT,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  });

  const { toast, showToast } = useToast();

  // ── Fetch queries with pagination ────────────────────
  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      try {
        const res = await api.get("/queries", {
          params: {
            page: currentPage,
            limit,
          },
        });

        if (!cancelled) {
          setQueries(res.data.data);
          setMeta(res.data.meta);
        }
      } catch {
        if (!cancelled) {
          showToast("Failed to load queries");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, limit]);

  // ── Page change handler ──────────────────────────────
  const handlePageChange = (page: number) => {
    if (page < 1 || page === currentPage) return;

    setCurrentPage(page);
    setExpandedId(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ── Limit change handler ─────────────────────────────
  const handleLimitChange = (newLimit: number) => {
    if (newLimit === limit) return;

    setExpandedId(null);
    setCurrentPage(1);
    setLimit(newLimit);
  };

  // ── Update status ────────────────────────────────────
  const updateStatus = async (id: string, newStatus: string) => {
    const original = queries.find((q) => q._id === id);
    if (!original) return;

    setQueries((prev) =>
      prev.map((q) =>
        q._id === id ? { ...q, status: newStatus as Query["status"] } : q
      )
    );
    setActionLoading((prev) => ({ ...prev, [id]: true }));

    try {
      await api.patch(`/queries/${id}`, { status: newStatus });
      showToast(`Status updated to "${newStatus}"`);
    } catch (err: any) {
      setQueries((prev) =>
        prev.map((q) => (q._id === id ? { ...q, status: original.status } : q))
      );
      showToast(err.response?.data?.message || "Failed to update status");
    } finally {
      setActionLoading((prev) => ({ ...prev, [id]: false }));
    }
  };

  // ── Delete query ─────────────────────────────────────
  const deleteQuery = async (id: string) => {
    if (!window.confirm("Delete this query? This cannot be undone.")) return;

    const original = queries;
    const originalExpanded = expandedId;
    const originalMeta = meta;

    setQueries((prev) => prev.filter((q) => q._id !== id));
    setMeta((prev) => ({
      ...prev,
      total: Math.max(prev.total - 1, 0),
    }));

    if (expandedId === id) setExpandedId(null);
    setActionLoading((prev) => ({ ...prev, [id]: true }));

    try {
      await api.delete(`/queries/${id}`);
      showToast("Query deleted successfully");

      if (queries.length === 1 && currentPage > 1) {
        setCurrentPage((prev) => prev - 1);
      } else {
        const res = await api.get("/queries", {
          params: { page: currentPage, limit },
        });
        setQueries(res.data.data);
        setMeta(res.data.meta);
      }
    } catch (err: any) {
      setQueries(original);
      setExpandedId(originalExpanded);
      setMeta(originalMeta);
      showToast(err.response?.data?.message || "Failed to delete query");
    } finally {
      setActionLoading((prev) => ({ ...prev, [id]: false }));
    }
  };

  // ── Derived data ─────────────────────────────────────
  const projectTypes = [
    "all",
    ...Array.from(new Set(queries.map((q) => q.projectType).filter(Boolean))),
  ];

  const filtered = queries.filter((q) => {
    const matchSearch =
      q.name.toLowerCase().includes(search.toLowerCase()) ||
      q.email.toLowerCase().includes(search.toLowerCase()) ||
      q.phone.includes(search);

    const matchStatus = filterStatus === "all" || q.status === filterStatus;
    const matchProject =
      filterProject === "all" || q.projectType === filterProject;

    return matchSearch && matchStatus && matchProject;
  });

  // ── Render ───────────────────────────────────────────
  return (
    <>
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {/* ── Filters ─────────────────────────────────── */}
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
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={filterProject}
            onChange={(e) => setFilterProject(e.target.value)}
            className="text-sm px-3 py-2 border border-slate-200 rounded-lg outline-none text-slate-600"
          >
            {projectTypes.map((p) => (
              <option key={p} value={p}>
                {p === "all" ? "All Projects" : p}
              </option>
            ))}
          </select>

          <span className="text-xs text-slate-400 ml-auto">
            {meta.total} total · {filtered.length} shown
          </span>
        </div>

        {/* ── Loading / Empty / Table ─────────────────── */}
        {loading ? (
          <div className="flex items-center justify-center py-20 text-slate-400 text-sm">
            <div className="w-5 h-5 border-2 border-slate-300 border-t-amber-400 rounded-full animate-spin mr-2" />
            Loading queries…
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex items-center justify-center py-20 text-slate-400 text-sm">
            No queries found
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-xs text-slate-400 uppercase tracking-wide">
                  <th className="px-4 py-3 text-left font-medium w-12">#</th>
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
                {filtered.map((q, index) => {
                  const busy = actionLoading[q._id] || false;

                  const globalIndex = (currentPage - 1) * limit + index + 1;

                  return (
                    <Fragment key={q._id}>
                      <tr
                        className={`hover:bg-slate-50 transition-colors cursor-pointer ${
                          busy ? "opacity-60 pointer-events-none" : ""
                        }`}
                        onClick={() =>
                          setExpandedId(expandedId === q._id ? null : q._id)
                        }
                      >
                        <td className="px-4 py-3 text-slate-400 font-medium text-xs">
                          {globalIndex}
                        </td>

                        <td className="px-5 py-3 font-medium whitespace-nowrap">
                          {q.name}
                        </td>

                        <td className="px-5 py-3 text-slate-500 whitespace-nowrap">
                          {q.phone}
                        </td>

                        <td className="px-5 py-3 text-slate-500 whitespace-nowrap">
                          {q.email}
                        </td>

                        <td className="px-5 py-3 whitespace-nowrap">
                          <span className="text-xs px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md font-medium">
                            {q.projectType}
                          </span>
                        </td>

                        <td
                          className="px-5 py-3"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <select
                            value={q.status}
                            disabled={busy}
                            onChange={(e) =>
                              updateStatus(q._id, e.target.value)
                            }
                            className={`text-xs font-semibold px-2 py-1 rounded-md border-0 outline-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                              STATUS_STYLES[q.status] ??
                              "bg-slate-100 text-slate-500"
                            }`}
                          >
                            {STATUS_OPTIONS.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </td>

                        <td className="px-5 py-3 text-slate-400 text-xs whitespace-nowrap">
                          {new Date(q.createdAt).toLocaleDateString("en-IN")}
                        </td>

                        <td
                          className="px-5 py-3"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex items-center gap-2 whitespace-nowrap">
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
                              disabled={busy}
                              className="text-xs px-2.5 py-1 rounded-md bg-red-50 text-red-500 hover:bg-red-100 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {busy ? "…" : "Delete"}
                            </button>
                          </div>
                        </td>
                      </tr>

                      {expandedId === q._id && (
                        <tr className="bg-amber-50">
                          <td colSpan={8} className="px-5 py-3">
                            <p className="text-xs text-slate-500 font-medium uppercase tracking-wide mb-1">
                              Message
                            </p>
                            <p className="text-sm text-slate-700">
                              {q.message || "No message provided."}
                            </p>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* ── Pagination ──────────────────────────────── */}
        {!loading && (
          <AppPagination
            page={meta.page}
            totalPages={meta.totalPages}
            limit={limit}
            onPageChange={handlePageChange}
            onLimitChange={handleLimitChange}
          />
        )}
      </div>

      <Toast message={toast} />
    </>
  );
}