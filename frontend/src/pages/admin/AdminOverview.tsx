import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../lib/api";

type Query = {
  _id: string;
  name: string;
  projectType: string;
  status: string;
  createdAt: string;
};

const STATUS_STYLES: Record<string, string> = {
  new: "bg-yellow-100 text-yellow-700",
  contacted: "bg-blue-100 text-blue-700",
  converted: "bg-green-100 text-green-700",
  closed: "bg-slate-100 text-slate-500",
};

export default function AdminOverview() {
  const [queries, setQueries] = useState<Query[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get("/queries")
      .then((res) => setQueries(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const stats = {
    total: queries.length,
    new: queries.filter((q) => q.status === "new").length,
    contacted: queries.filter((q) => q.status === "contacted").length,
    converted: queries.filter((q) => q.status === "converted").length,
  };

  return (
    <div>
      {/* Stat cards */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: "Total Queries", value: stats.total, accent: "bg-slate-400", icon: "📋", bg: "bg-slate-50", link: "/admin/queries" },
          { label: "New Leads", value: stats.new, accent: "bg-yellow-400", icon: "🆕", bg: "bg-yellow-50", link: "/admin/queries" },
          { label: "Contacted", value: stats.contacted, accent: "bg-blue-400", icon: "📞", bg: "bg-blue-50", link: "/admin/queries" },
          { label: "Converted", value: stats.converted, accent: "bg-green-500", icon: "✅", bg: "bg-green-50", link: "/admin/analytics" },
        ].map((s) => (
          <div
            key={s.label}
            onClick={() => navigate(s.link)}
            className="bg-white rounded-xl border border-slate-200 p-5 relative overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
          >
            <div className={`absolute top-0 left-0 right-0 h-0.5 ${s.accent}`} />
            <div className={`absolute right-4 top-4 w-8 h-8 rounded-lg ${s.bg} flex items-center justify-center text-sm`}>
              {s.icon}
            </div>
            <div className="text-xs text-slate-400 font-medium uppercase tracking-wide mb-2">{s.label}</div>
            <div className="text-3xl font-bold text-slate-800">{s.value}</div>
          </div>
        ))}
      </div>

      {/* Recent queries */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div className="text-xs text-slate-400 uppercase tracking-wide font-medium">Recent Queries</div>
          <button
            onClick={() => navigate("/admin/queries")}
            className="text-xs text-amber-600 hover:text-amber-700 font-medium"
          >
            View all →
          </button>
        </div>
        {loading ? (
          <div className="flex items-center justify-center py-16 text-slate-400 text-sm">Loading…</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-xs text-slate-400 uppercase tracking-wide">
                <th className="px-5 py-3 text-left font-medium">Name</th>
                <th className="px-5 py-3 text-left font-medium">Project</th>
                <th className="px-5 py-3 text-left font-medium">Status</th>
                <th className="px-5 py-3 text-left font-medium">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {queries.slice(0, 8).map((q) => (
                <tr key={q._id} className="hover:bg-slate-50">
                  <td className="px-5 py-3 font-medium">{q.name}</td>
                  <td className="px-5 py-3">
                    <span className="text-xs px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md font-medium">
                      {q.projectType}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${STATUS_STYLES[q.status] ?? "bg-slate-100 text-slate-500"}`}>
                      {q.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-slate-400 text-xs">
                    {new Date(q.createdAt).toLocaleDateString("en-IN")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}