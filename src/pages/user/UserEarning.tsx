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
    <>
      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-4 mb-5">
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="text-xs text-slate-400 uppercase tracking-wide font-medium mb-1">Total Earned</div>
          <div className="text-2xl font-bold text-green-600">₹21,300</div>
          <div className="text-xs text-slate-400 mt-1">Across 7 conversions</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="text-xs text-slate-400 uppercase tracking-wide font-medium mb-1">Pending Payout</div>
          <div className="text-2xl font-bold text-amber-600">₹3,700</div>
          <div className="text-xs text-slate-400 mt-1">5 leads in pipeline</div>
        </div>
      </div>

      {/* Table card */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden mb-4">
        <div className="flex border-b border-slate-100 px-5">
          {(["history", "pending"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`py-3 px-4 text-sm font-medium capitalize border-b-2 -mb-px transition-all ${
                tab === t
                  ? "border-amber-400 text-amber-700"
                  : "border-transparent text-slate-400 hover:text-slate-600"
              }`}
            >
              {t === "history" ? "Payout History" : "Pending"}
            </button>
          ))}
        </div>

        {tab === "history" && (
          <table className="w-full text-sm">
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
                  <td className="px-5 py-3 font-semibold">{p.amount}</td>
                  <td className="px-5 py-3">
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-green-100 text-green-700">
                      Paid
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === "pending" && (
          <table className="w-full text-sm">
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
                  <td className="px-5 py-3 font-semibold">{p.expected}</td>
                  <td className="px-5 py-3">
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-yellow-100 text-yellow-700">
                      {p.stage}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <button
        onClick={() => showToast("Withdrawal request submitted! You will be contacted within 24 hours.")}
        className="w-full py-3 bg-slate-900 text-white rounded-xl font-semibold text-sm hover:bg-slate-700 transition-all"
      >
        Request Withdrawal
      </button>

      <Toast message={toast} />
    </>
  );
}