import { useState } from "react";
import Toast, { useToast } from "../../components/Toast";

const PAYOUTS = [
  { date: "Apr 28, 2025", name: "Harpreet Singh", amount: "₹2,000" },
  { date: "Apr 14, 2025", name: "Sukhvinder Gill", amount: "₹3,000" },
  { date: "Mar 28, 2025", name: "Gurpreet Dhillon", amount: "₹4,500" },
  { date: "Mar 10, 2025", name: "Simranjit Arora", amount: "₹5,000" },
  { date: "Feb 28, 2025", name: "Amandeep Soni", amount: "₹2,500" },
  { date: "Feb 12, 2025", name: "Navneet Sharma", amount: "₹1,000" },
  { date: "Jan 30, 2025", name: "Mandeep Kaur", amount: "₹1,500" },
  { date: "Jan 15, 2025", name: "Deepak Mehta", amount: "₹1,800" },
];

const PENDING_LEADS = [
  { name: "Rajesh Kumar", date: "Apr 18, 2025", expected: "₹1,500", stage: "Quote Sent" },
  { name: "Parminder Bains", date: "Apr 05, 2025", expected: "₹1,200", stage: "Contacted" },
  { name: "Jaspreet Walia", date: "Mar 15, 2025", expected: "₹500", stage: "Interested" },
  { name: "Kuldeep Verma", date: "Mar 01, 2025", expected: "₹300", stage: "Contacted" },
];

export default function UserEarnings() {
  const [tab, setTab] = useState<"history" | "pending">("history");
  const { toast, showToast } = useToast();

  return (
    <div className="space-y-5 max-w-6xl mx-auto" data-testid="user-earnings-page">
      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-600 to-green-500 p-5 shadow-sm text-white">
          <span className="pointer-events-none absolute -right-4 -top-4 w-20 h-20 rounded-full bg-white/10" />
          <p className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-widest text-white/70">
            Total Earned
          </p>
          <p className="text-3xl sm:text-4xl font-black tabular-nums mt-1">₹21,300</p>
          <p className="text-xs text-white/70 mt-1">Across 7 conversions</p>
        </div>
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-500 to-yellow-400 p-5 shadow-sm text-white">
          <span className="pointer-events-none absolute -right-4 -top-4 w-20 h-20 rounded-full bg-white/10" />
          <p className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-widest text-white/70">
            Pending Payout
          </p>
          <p className="text-3xl sm:text-4xl font-black tabular-nums mt-1">₹3,700</p>
          <p className="text-xs text-white/70 mt-1">5 leads in pipeline</p>
        </div>
      </div>

      {/* Card */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="flex border-b border-slate-100 px-2 sm:px-5">
          {(["history", "pending"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              data-testid={`earnings-tab-${t}`}
              className={`py-3 px-3 sm:px-4 text-xs sm:text-sm font-bold capitalize border-b-2 -mb-px transition-all ${
                tab === t
                  ? "border-amber-500 text-amber-700"
                  : "border-transparent text-slate-400 hover:text-slate-600"
              }`}
            >
              {t === "history" ? "Payout History" : "Pending"}
            </button>
          ))}
        </div>

        {/* History */}
        {tab === "history" && (
          <>
            {/* Mobile cards */}
            <div className="sm:hidden divide-y divide-slate-100">
              {PAYOUTS.map((p, i) => (
                <div key={i} className="px-4 py-3 flex items-center justify-between">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-slate-800 truncate">{p.name}</p>
                    <p className="text-[11px] text-slate-400">{p.date}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-black text-emerald-600 text-sm">{p.amount}</p>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                      Paid
                    </span>
                  </div>
                </div>
              ))}
            </div>
            {/* Desktop table */}
            <table className="hidden sm:table w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-xs text-slate-400 uppercase tracking-wide">
                  <th className="px-5 py-3 text-left font-medium">Date</th>
                  <th className="px-5 py-3 text-left font-medium">Referral</th>
                  <th className="px-5 py-3 text-left font-medium">Amount</th>
                  <th className="px-5 py-3 text-left font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {PAYOUTS.map((p, i) => (
                  <tr key={i} className="hover:bg-slate-50">
                    <td className="px-5 py-3 text-slate-500">{p.date}</td>
                    <td className="px-5 py-3 font-medium">{p.name}</td>
                    <td className="px-5 py-3 font-bold text-emerald-600">{p.amount}</td>
                    <td className="px-5 py-3">
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700">
                        Paid
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        {/* Pending */}
        {tab === "pending" && (
          <>
            <div className="sm:hidden divide-y divide-slate-100">
              {PENDING_LEADS.map((p, i) => (
                <div key={i} className="px-4 py-3 flex items-center justify-between">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-slate-800 truncate">{p.name}</p>
                    <p className="text-[11px] text-slate-400">{p.date}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-black text-amber-600 text-sm">{p.expected}</p>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">
                      {p.stage}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <table className="hidden sm:table w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-xs text-slate-400 uppercase tracking-wide">
                  <th className="px-5 py-3 text-left font-medium">Lead</th>
                  <th className="px-5 py-3 text-left font-medium">Date</th>
                  <th className="px-5 py-3 text-left font-medium">Expected</th>
                  <th className="px-5 py-3 text-left font-medium">Stage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {PENDING_LEADS.map((p, i) => (
                  <tr key={i} className="hover:bg-slate-50">
                    <td className="px-5 py-3 font-medium">{p.name}</td>
                    <td className="px-5 py-3 text-slate-500">{p.date}</td>
                    <td className="px-5 py-3 font-bold text-amber-600">{p.expected}</td>
                    <td className="px-5 py-3">
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-700">
                        {p.stage}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </div>

      <button
        onClick={() => showToast("Withdrawal request submitted! You will be contacted within 24 hours.")}
        data-testid="request-withdrawal-btn"
        className="w-full py-3 bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-2xl font-black text-sm hover:from-slate-800 hover:to-slate-700 transition-all shadow-lg shadow-slate-900/20"
      >
        💸 Request Withdrawal
      </button>

      <Toast message={toast} />
    </div>
  );
}
