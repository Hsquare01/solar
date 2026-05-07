import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Toast, { useToast } from "../../components/Toast";
import api from "../../lib/api";

type ReferredUser = {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  createdAt: string;
  isActive: boolean;
};

type Stats = {
  referralCode:    string;
  totalEarnings:   number;
  pendingEarnings: number;
  totalLeads:      number;
  referredUsers:   ReferredUser[];
};

// Friendly time ago
function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  if (mins  < 60)  return `${mins}m ago`;
  if (hours < 24)  return `${hours}h ago`;
  if (days  < 30)  return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export default function UserOverview() {
  const { user }  = useAuth();
  const navigate  = useNavigate();
  const { toast, showToast } = useToast();

  const [stats,   setStats]   = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied,  setCopied]  = useState(false);

  // ── Fetch real stats ───────────────────────────────
  useEffect(() => {
    api.get("/referrals/my-stats")
      .then((res) => setStats(res.data))
      .catch(() => showToast("Could not load referral stats"))
      .finally(() => setLoading(false));
  }, []);

  // ── Real referral link using actual referralCode ───
  // referralCode comes from login response (stored in AuthContext)
  // AND from the /my-stats endpoint — use whichever is available first
  const referralCode = stats?.referralCode ?? (user as any)?.referralCode ?? "";
  const referralLink = referralCode
    ? `${window.location.origin}/register?ref=${referralCode}`
    : "";

  const copyLink = () => {
    if (!referralLink) return;
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    showToast("Referral link copied!");
    setTimeout(() => setCopied(false), 2500);
  };

  const shareWhatsApp = () => {
    const msg = encodeURIComponent(
      `Join Ratandeep Traders Solar Division!\nRegister using my referral link:\n${referralLink}`
    );
    window.open(`https://wa.me/?text=${msg}`, "_blank");
  };

  const shareEmail = () => {
    const sub  = encodeURIComponent("Join Ratandeep Traders – Solar Division");
    const body = encodeURIComponent(
      `Hi,\n\nI'd like to invite you to join Ratandeep Traders Solar Division.\n\nUse my referral link to register:\n${referralLink}\n\nThanks!`
    );
    window.open(`mailto:?subject=${sub}&body=${body}`);
  };

  // Recent 4 referred users as activity feed
  const recentActivity = (stats?.referredUsers ?? []).slice(0, 4);

  return (
    <>
      {/* ── KPI Cards ── */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          {
            label:   "Total Referrals",
            value:   loading ? "…" : String(stats?.totalLeads ?? 0),
            sub:     referralCode ? `Code: ${referralCode}` : "Loading…",
            accent:  "bg-amber-400",
            icon:    "👥",
            bg:      "bg-amber-50",
            link:    "/user-portal/referrals",
          },
          {
            label:   "Total Earnings",
            value:   loading ? "…" : `₹${(stats?.totalEarnings ?? 0).toLocaleString("en-IN")}`,
            sub:     loading ? "" : `₹${(stats?.pendingEarnings ?? 0).toLocaleString("en-IN")} pending`,
            accent:  "bg-green-500",
            icon:    "₹",
            bg:      "bg-green-50",
            link:    "/user-portal/earnings",
          },
          {
            label:   "Pending Leads",
            value:   loading ? "…" : String(
              (stats?.referredUsers ?? []).filter((u) => !u.isActive).length
            ),
            sub:     "Awaiting conversion",
            accent:  "bg-yellow-400",
            icon:    "⏳",
            bg:      "bg-yellow-50",
            link:    undefined,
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

      {/* ── Referral Link ── */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 mb-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-sm">Your Referral Link</h3>
          {referralCode && (
            <span className="text-xs font-bold px-2.5 py-1 bg-amber-100 text-amber-700 rounded-full border border-amber-200">
              Code: {referralCode}
            </span>
          )}
        </div>

        {loading ? (
          <div className="h-10 bg-slate-100 rounded-lg animate-pulse mb-3" />
        ) : referralLink ? (
          <>
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={referralLink}
                readOnly
                className="flex-1 px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-500 outline-none select-all"
              />
              <button
                onClick={copyLink}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                  copied
                    ? "bg-green-500 text-white"
                    : "bg-amber-400 text-slate-900 hover:bg-amber-500"
                }`}
              >
                {copied ? "✓ Copied!" : "Copy"}
              </button>
            </div>
            <div className="flex gap-2 flex-wrap">
              {[
                { label: "📱 WhatsApp", fn: shareWhatsApp },
                { label: "✉ Email",     fn: shareEmail    },
                { label: "🔗 Copy URL", fn: copyLink      },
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
          </>
        ) : (
          <p className="text-sm text-slate-400 italic">Referral link unavailable. Please log out and log back in.</p>
        )}
      </div>

      {/* ── Recent Activity (real referred users) ── */}
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-sm">Recent Referral Activity</h3>
          <button
            onClick={() => navigate("/user-portal/referrals")}
            className="text-xs text-amber-600 hover:text-amber-700 font-medium"
          >
            View all →
          </button>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-10 bg-slate-100 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : recentActivity.length === 0 ? (
          <div className="text-center py-8 text-slate-400">
            <p className="text-3xl mb-2">👥</p>
            <p className="text-sm font-medium">No referrals yet</p>
            <p className="text-xs mt-1">Share your link above to start earning!</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentActivity.map((ref) => (
              <div key={ref._id} className="flex items-center gap-3 py-3">
                {/* Avatar */}
                <div className="w-8 h-8 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center text-sm font-bold text-amber-700 shrink-0">
                  {ref.name.charAt(0).toUpperCase()}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-800 truncate">{ref.name}</p>
                  <p className="text-[10px] text-slate-400 truncate">{ref.email}</p>
                </div>

                {/* Status */}
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-md ${
                  ref.isActive
                    ? "bg-green-100 text-green-700"
                    : "bg-yellow-100 text-yellow-700"
                }`}>
                  {ref.isActive ? "Active" : "Pending"}
                </span>

                {/* Time */}
                <span className="text-xs text-slate-400 shrink-0">{timeAgo(ref.createdAt)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <Toast message={toast} />
    </>
  );
}