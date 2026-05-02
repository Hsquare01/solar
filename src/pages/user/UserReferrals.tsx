import { useState } from "react";

const REFERRALS = [
  { name: "Harpreet Singh", date: "Apr 28, 2025", status: "converted", earning: "₹2,000" },
  { name: "Mandeep Kaur", date: "Apr 22, 2025", status: "active", earning: "₹1,500" },
  { name: "Rajesh Kumar", date: "Apr 18, 2025", status: "pending", earning: "—" },
  { name: "Sukhvinder Gill", date: "Apr 14, 2025", status: "converted", earning: "₹3,000" },
  { name: "Navneet Sharma", date: "Apr 10, 2025", status: "active", earning: "₹1,000" },
  { name: "Parminder Bains", date: "Apr 05, 2025", status: "pending", earning: "—" },
  { name: "Gurpreet Dhillon", date: "Mar 28, 2025", status: "converted", earning: "₹4,500" },
  { name: "Amandeep Soni", date: "Mar 20, 2025", status: "active", earning: "₹2,500" },
  { name: "Jaspreet Walia", date: "Mar 15, 2025", status: "pending", earning: "—" },
  { name: "Simranjit Arora", date: "Mar 08, 2025", status: "converted", earning: "₹5,000" },
  { name: "Kuldeep Verma", date: "Mar 01, 2025", status: "pending", earning: "—" },
  { name: "Deepak Mehta", date: "Feb 22, 2025", status: "active", earning: "₹1,800" },
];

const STATUS_STYLES: Record<string, string> = {
  converted: "bg-amber-100 text-amber-700",
  active: "bg-green-100 text-green-700",
  pending: "bg-yellow-100 text-yellow-700",
};

export default function UserReferrals() {
  const [filterStatus, setFilterStatus] = useState("all");

  const filtered =
    filterStatus === "all"
      ? REFERRALS
      : REFERRALS.filter((r) => r.status === filterStatus);

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
        <h3 className="font-semibold text-sm">All Referrals ({filtered.length})</h3>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="text-xs px-2 py-1.5 border border-slate-200 rounded-md text-slate-500 outline-none"
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="pending">Pending</option>
          <option value="converted">Converted</option>
        </select>
      </div>
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-slate-50 text-xs text-slate-400 uppercase tracking-wide">
            <th className="px-5 py-3 text-left font-medium">Name</th>
            <th className="px-5 py-3 text-left font-medium">Date Joined</th>
            <th className="px-5 py-3 text-left font-medium">Status</th>
            <th className="px-5 py-3 text-left font-medium">Earning</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {filtered.map((r, i) => (
            <tr key={i} className="hover:bg-slate-50 transition-colors">
              <td className="px-5 py-3 font-medium">{r.name}</td>
              <td className="px-5 py-3 text-slate-500">{r.date}</td>
              <td className="px-5 py-3">
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${STATUS_STYLES[r.status]}`}>
                  {r.status}
                </span>
              </td>
              <td className="px-5 py-3 font-semibold">{r.earning}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}