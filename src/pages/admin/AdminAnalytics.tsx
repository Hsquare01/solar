import { useEffect, useState } from "react";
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

export default function AdminAnalytics() {
  const [queries, setQueries] = useState<Query[]>([]);

  useEffect(() => {
    api.get("/queries").then((res) => setQueries(res.data.data)).catch(() => {});
  }, []);

  const stats = {
    total: queries.length,
    new: queries.filter((q) => q.status === "new").length,
    contacted: queries.filter((q) => q.status === "contacted").length,
    converted: queries.filter((q) => q.status === "converted").length,
    closed: queries.filter((q) => q.status === "closed").length,
  };

  const conversionRate = stats.total > 0 ? Math.round((stats.converted / stats.total) * 100) : 0;

  const projectTypes = Array.from(new Set(queries.map((q) => q.projectType).filter(Boolean)));
  const projectBreakdown = projectTypes.map((p) => ({
    name: p,
    count: queries.filter((q) => q.projectType === p).length,
  }));

  return (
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
            { label: "Closed", count: stats.closed, color: "bg-slate-300" },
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
          {projectBreakdown.length === 0 ? (
            <div className="text-sm text-slate-400">No data available</div>
          ) : (
            projectBreakdown.map((p) => (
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
            ))
          )}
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
                <td className="px-5 py-3 text-slate-400 text-xs">
                  {new Date(q.createdAt).toLocaleDateString("en-IN")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}