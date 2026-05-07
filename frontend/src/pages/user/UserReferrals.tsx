import { useEffect, useState } from "react";
import api from "../../lib/api";
import Toast, { useToast } from "../../components/Toast";

type Referral = {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  createdAt: string;
  isActive: boolean;
  totalLeads?: number;
};

type Meta = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export default function UserReferrals() {
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [meta, setMeta] = useState<Meta>({ total: 0, page: 1, limit: 20, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const { toast, showToast } = useToast();

  useEffect(() => {
    setLoading(true);
    const params: Record<string, any> = { page, limit: 20 };
    if (filterStatus !== "all") params.status = filterStatus;
    api.get("/referrals/my-referrals", { params })
      .then((res) => {
        setReferrals(res.data.data);
        setMeta(res.data.meta);
      })
      .catch(() => showToast("Failed to load referrals"))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterStatus, page]);

  const filtered = referrals.filter(
    (r) =>
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.email.toLowerCase().includes(search.toLowerCase()) ||
      (r.phone ?? "").includes(search)
  );

  const totalActive = referrals.filter((r) => r.isActive).length;
  const totalInactive = referrals.filter((r) => !r.isActive).length;

  return (
    <div className="space-y-5 max-w-6xl mx-auto" data-testid="user-referrals-page">
      {/* Summary strip */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {[
          { label: "Total", value: meta.total, color: "from-slate-800 to-slate-700" },
          { label: "Active", value: totalActive, color: "from-emerald-600 to-green-500" },
          { label: "Pending", value: totalInactive, color: "from-amber-500 to-yellow-400" },
        ].map((s) => (
          <div
            key={s.label}
            className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${s.color} p-4 sm:p-5 shadow-sm`}
          >
            <span className="pointer-events-none absolute -right-3 -top-3 w-14 h-14 rounded-full bg-white/10" />
            <div className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-widest text-white/70">
              {s.label}
            </div>
            <div className="text-2xl sm:text-3xl font-black text-white tabular-nums mt-1">
              {loading ? "…" : s.value}
            </div>
          </div>
        ))}
      </div>

      {/* Card */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        {/* Toolbar */}
        <div className="px-4 sm:px-5 py-4 border-b border-slate-100 space-y-3">
          <div>
            <h3 className="font-bold text-sm text-slate-800">
              My Referrals
              {!loading && (
                <span className="ml-2 text-xs font-normal text-slate-400">
                  ({meta.total} total)
                </span>
              )}
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">People who registered through your link</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <input
              type="text"
              placeholder="Search name, email, phone…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              data-testid="referrals-search"
              className="flex-1 min-w-[140px] px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-amber-400 transition-colors"
            />
            <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
              {(["all", "active", "inactive"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => {
                    setFilterStatus(f);
                    setPage(1);
                  }}
                  data-testid={`filter-${f}`}
                  className={`px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-bold rounded-md transition-all capitalize ${
                    filterStatus === f
                      ? "bg-white text-slate-800 shadow-sm"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Body */}
        {loading ? (
          <div className="flex items-center justify-center py-16 gap-2 text-slate-400 text-sm">
            <div className="w-5 h-5 border-2 border-slate-200 border-t-amber-400 rounded-full animate-spin" />
            Loading referrals…
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-2 text-slate-400">
            <span className="text-4xl">👥</span>
            <p className="text-sm font-semibold text-slate-600">
              {search ? "No results found" : "No referrals yet"}
            </p>
            {!search && (
              <p className="text-xs">Share your QR or link to start earning commissions!</p>
            )}
          </div>
        ) : (
          <>
            {/* Mobile: card list */}
            <div className="lg:hidden divide-y divide-slate-100">
              {filtered.map((r) => (
                <div key={r._id} className="px-4 py-4 flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white text-sm font-black shrink-0">
                    {r.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-slate-800 truncate">{r.name}</p>
                        <p className="text-[11px] text-slate-400 truncate">{r.email}</p>
                        {r.phone && <p className="text-[11px] text-slate-400">{r.phone}</p>}
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap shrink-0 ${
                          r.isActive
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {r.isActive ? "● Active" : "● Pending"}
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between gap-2 text-[10px] text-slate-400">
                      <span>
                        Joined{" "}
                        {new Date(r.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                      {r.totalLeads ? (
                        <span className="font-bold text-amber-700">👥 {r.totalLeads} sub</span>
                      ) : null}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop: table */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 text-xs text-slate-400 uppercase tracking-wide border-b border-slate-100">
                    <th className="px-5 py-3 text-left font-medium">#</th>
                    <th className="px-5 py-3 text-left font-medium">Name</th>
                    <th className="px-5 py-3 text-left font-medium">Contact</th>
                    <th className="px-5 py-3 text-left font-medium">Joined</th>
                    <th className="px-5 py-3 text-left font-medium">Sub-Referrals</th>
                    <th className="px-5 py-3 text-left font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((r, i) => (
                    <tr key={r._id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-3 text-slate-400 text-xs font-medium">
                        {(page - 1) * meta.limit + i + 1}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white text-xs font-black shrink-0">
                            {r.name.charAt(0).toUpperCase()}
                          </div>
                          <p className="font-semibold text-slate-800">{r.name}</p>
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <p className="text-slate-500 text-xs">{r.email}</p>
                        {r.phone && <p className="text-slate-400 text-[10px] mt-0.5">{r.phone}</p>}
                      </td>
                      <td className="px-5 py-3 text-slate-500 text-xs whitespace-nowrap">
                        {new Date(r.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td className="px-5 py-3">
                        {r.totalLeads ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                            👥 {r.totalLeads}
                          </span>
                        ) : (
                          <span className="text-slate-300 text-xs">—</span>
                        )}
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                            r.isActive
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-amber-100 text-amber-700"
                          }`}
                        >
                          {r.isActive ? "Active" : "Pending"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* Pagination */}
        {!loading && meta.totalPages > 1 && (
          <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-t border-slate-100 bg-slate-50">
            <p className="text-xs text-slate-400">
              Page {meta.page} of {meta.totalPages}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 text-slate-600 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                ← Prev
              </button>
              <button
                onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
                disabled={page >= meta.totalPages}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 text-slate-600 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Next →
              </button>
            </div>
          </div>
        )}
      </div>

      <Toast message={toast} />
    </div>
  );
}
