import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Toast, { useToast } from "../../components/Toast";

export default function UserOverview() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast, showToast } = useToast();
  const [copied, setCopied] = useState(false);

  const referralLink = `https://yourdomain.com/register?ref=${user?.id ?? "abc123"}`;

  const copyLink = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    showToast("Referral link copied!");
    setTimeout(() => setCopied(false), 2500);
  };

  const shareWhatsApp = () => {
    const msg = encodeURIComponent(`Join Ratandeep Traders Solar Division: ${referralLink}`);
    window.open(`https://wa.me/?text=${msg}`, "_blank");
  };

  const shareEmail = () => {
    const sub = encodeURIComponent("Join Ratandeep Traders - Solar Division");
    const body = encodeURIComponent(`Hi,\n\nJoin using my referral link:\n\n${referralLink}\n\nThanks!`);
    window.open(`mailto:?subject=${sub}&body=${body}`);
  };

  return (
    <>
      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          {
            label: "Total Referrals",
            value: "12",
            sub: "+2 this month",
            accent: "bg-amber-400",
            icon: "👥",
            bg: "bg-amber-50",
            link: "/user-portal/referrals",
          },
          {
            label: "Total Earnings",
            value: "₹25,000",
            sub: "₹2,000 pending",
            accent: "bg-green-500",
            icon: "₹",
            bg: "bg-green-50",
            link: "/user-portal/earnings",
          },
          {
            label: "Pending Leads",
            value: "5",
            sub: "Awaiting conversion",
            accent: "bg-yellow-400",
            icon: "⏳",
            bg: "bg-yellow-50",
            link: undefined,
          },
        ].map((stat) => (
          <div
            key={stat.label}
            onClick={() => stat.link && navigate(stat.link)}
            className={`bg-white rounded-xl border border-slate-200 p-5 relative overflow-hidden ${
              stat.link ? "cursor-pointer hover:shadow-md transition-shadow" : ""
            }`}
          >
            <div className={`absolute top-0 left-0 right-0 h-0.5 ${stat.accent}`} />
            <div className={`absolute right-4 top-4 w-8 h-8 rounded-lg ${stat.bg} flex items-center justify-center text-base`}>
              {stat.icon}
            </div>
            <div className="text-xs text-slate-500 font-medium uppercase tracking-wide mb-2">{stat.label}</div>
            <div className="text-3xl font-bold text-slate-800">{stat.value}</div>
            <div className="text-xs text-slate-400 mt-1">{stat.sub}</div>
          </div>
        ))}
      </div>

      {/* Referral Link */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 mb-5">
        <h3 className="font-semibold text-sm mb-3">Your Referral Link</h3>
        <div className="flex gap-2 mb-3">
          <input
            type="text"
            value={referralLink}
            readOnly
            className="flex-1 px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-500 outline-none"
          />
          <button
            onClick={copyLink}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              copied ? "bg-green-500 text-white" : "bg-amber-400 text-slate-900 hover:bg-amber-500"
            }`}
          >
            {copied ? "Copied!" : "Copy"}
          </button>
        </div>
        <div className="flex gap-2 flex-wrap">
          {[
            { label: "📱 WhatsApp", fn: shareWhatsApp },
            { label: "✉ Email", fn: shareEmail },
            { label: "🔗 Copy URL", fn: copyLink },
          ].map((btn) => (
            <button
              key={btn.label}
              onClick={btn.fn}
              className="text-xs px-3 py-1.5 border border-slate-200 rounded-md hover:border-amber-400 hover:text-amber-700 transition-all"
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-sm">Recent Activity</h3>
          <span className="text-xs text-slate-400">Last 7 days</span>
        </div>
        <div className="divide-y divide-slate-100">
          {[
            { icon: "👤", bg: "bg-green-50", text: "User A joined using your referral", tag: "Joined", tagStyle: "bg-green-100 text-green-700", time: "2h ago" },
            { icon: "₹", bg: "bg-amber-50", text: "₹2,000 earned from referral", tag: "Earned", tagStyle: "bg-amber-100 text-amber-700", time: "1d ago" },
            { icon: "📋", bg: "bg-blue-50", text: "User B registered via your link", tag: "Registered", tagStyle: "bg-blue-100 text-blue-700", time: "2d ago" },
            { icon: "⏳", bg: "bg-yellow-50", text: "Lead from Ludhiana — pending quote", tag: "Pending", tagStyle: "bg-yellow-100 text-yellow-700", time: "3d ago" },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-3 py-3">
              <div className={`w-8 h-8 rounded-full ${item.bg} flex items-center justify-center text-sm shrink-0`}>
                {item.icon}
              </div>
              <div className="flex-1 text-sm text-slate-700">{item.text}</div>
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-md ${item.tagStyle}`}>{item.tag}</span>
              <span className="text-xs text-slate-400 shrink-0">{item.time}</span>
            </div>
          ))}
        </div>
      </div>

      <Toast message={toast} />
    </>
  );
}