import { useEffect, useState } from "react";
import api from "../../lib/api";
import Toast, { useToast } from "../../components/Toast";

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
  new: "bg-yellow-100 text-yellow-700",
  contacted: "bg-blue-100 text-blue-700",
  converted: "bg-green-100 text-green-700",
  closed: "bg-slate-100 text-slate-500",
};

const STATUS_OPTIONS = ["new", "contacted", "converted", "closed"];

export default function AdminQueries() {
  const [queries, setQueries] = useState<Query[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterProject, setFilterProject] = useState("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const { toast, showToast } = useToast();

  useEffect(() => {
    api
      .get("/queries")
      .then((res) => setQueries(res.data.data))
      .catch(() => showToast("Failed to load queries"))
      .finally(() => setLoading(false));
  }, []);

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
                      <span className="text-xs px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md font-medium">
                        {q.projectType}
                      </span>
                    </td>
                    <td className="px-5 py-3" onClick={(e) => e.stopPropagation()}>
                      <select
                        value={q.status}
                        disabled={updatingId === q._id}
                        onChange={(e) => updateStatus(q._id, e.target.value)}
                        className={`text-xs font-semibold px-2 py-1 rounded-md border-0 outline-none cursor-pointer ${
                          STATUS_STYLES[q.status] ?? "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-5 py-3 text-slate-400 text-xs">
                      {new Date(q.createdAt).toLocaleDateString("en-IN")}
                    </td>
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

                  {expandedId === q._id && (
                    <tr key={`${q._id}-exp`} className="bg-amber-50">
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

      <Toast message={toast} />
    </>
  );
}