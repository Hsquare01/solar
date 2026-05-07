import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { QRCodeCanvas } from "qrcode.react";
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
  referralCode: string;
  totalEarnings: number;
  pendingEarnings: number;
  totalLeads: number;
  referredUsers: ReferredUser[];
};

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 30) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export default function UserOverview() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast, showToast } = useToast();

  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [showQR, setShowQR] = useState(false);

  useEffect(() => {
    api.get("/referrals/my-stats")
      .then((res) => setStats(res.data))
      .catch(() => showToast("Could not load referral stats"))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
      `☀️ Going Solar? Join me through Ratandeep Traders!\n\nUse my referral link to register & get a free consultation:\n${referralLink}\n\nThey'll handle everything from quotes to installation. Powering India with clean energy 🌱`
    );
    window.open(`https://wa.me/?text=${msg}`, "_blank");
  };

  const shareEmail = () => {
    const sub = encodeURIComponent("Going Solar? Use my Ratandeep Traders referral");
    const body = encodeURIComponent(
      `Hi,\n\nI'd like to invite you to switch to solar energy through Ratandeep Traders — they've been my trusted solar installer.\n\nUse my referral link:\n${referralLink}\n\nThanks!`
    );
    window.open(`mailto:?subject=${sub}&body=${body}`);
  };

  const downloadQR = () => {
    const canvas = document.querySelector<HTMLCanvasElement>(
      'canvas[data-testid="referral-qr-canvas"]'
    );
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = url;
    link.download = `referral-qr-${referralCode}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("QR code downloaded!");
  };

  const recentActivity = (stats?.referredUsers ?? []).slice(0, 4);

  return (
    <div className="space-y-5 max-w-6xl mx-auto" data-testid="user-overview-page">
      {/* Welcome banner */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-amber-900 rounded-2xl p-5 sm:p-7 text-white relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-amber-400/10 blur-3xl" />
        <div className="absolute -bottom-12 -left-12 w-40 h-40 rounded-full bg-amber-500/10 blur-3xl" />
        <div className="relative">
          <p className="text-[11px] uppercase tracking-widest text-amber-300 font-bold">Welcome back</p>
          <h1 className="text-2xl sm:text-3xl font-black mt-1">{user?.name?.split(" ")[0] ?? "Affiliate"} 👋</h1>
          <p className="text-sm text-white/70 mt-1">Track your referrals and earnings — every project you bring earns you commission.</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {[
          {
            label: "Total Referrals",
            value: loading ? "…" : String(stats?.totalLeads ?? 0),
            sub: referralCode ? `Code · ${referralCode}` : "Loading…",
            icon: "👥",
            grad: "from-slate-800 to-slate-700",
            link: "/user-portal/referrals",
          },
          {
            label: "Total Earnings",
            value: loading ? "…" : `₹${(stats?.totalEarnings ?? 0).toLocaleString("en-IN")}`,
            sub: loading ? "" : `₹${(stats?.pendingEarnings ?? 0).toLocaleString("en-IN")} pending`,
            icon: "💰",
            grad: "from-emerald-600 to-green-500",
            link: "/user-portal/earnings",
          },
          {
            label: "Pending Leads",
            value: loading
              ? "…"
              : String((stats?.referredUsers ?? []).filter((u) => !u.isActive).length),
            sub: "Awaiting conversion",
            icon: "⏳",
            grad: "from-amber-500 to-yellow-400",
            link: undefined as string | undefined,
          },
        ].map((stat) => (
          <button
            key={stat.label}
            onClick={() => stat.link && navigate(stat.link)}
            data-testid={`kpi-${stat.label.toLowerCase().replace(/\s+/g, "-")}`}
            disabled={!stat.link}
            className={`text-left relative overflow-hidden rounded-2xl bg-gradient-to-br ${stat.grad} p-4 sm:p-5 shadow-sm transition-transform ${
              stat.link ? "hover:scale-[1.02] hover:shadow-md cursor-pointer" : "cursor-default"
            } col-span-2 lg:col-span-1 first:col-span-2 lg:first:col-span-1`}
          >
            <span className="pointer-events-none absolute -right-4 -top-4 w-20 h-20 rounded-full bg-white/10" />
            <div className="relative">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.18em] text-white/70">
                  {stat.label}
                </span>
                <span className="text-lg sm:text-xl">{stat.icon}</span>
              </div>
              <div className="text-2xl sm:text-3xl font-black text-white tabular-nums">{stat.value}</div>
              <div className="text-[10px] sm:text-xs text-white/70 mt-1 truncate">{stat.sub}</div>
            </div>
          </button>
        ))}
      </div>

      {/* Referral Card with QR */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-amber-400 to-amber-500 px-5 py-4 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-amber-900/70">Your Referral</p>
            <p className="text-slate-900 font-bold text-lg">Share & Earn</p>
          </div>
          {referralCode && (
            <span
              data-testid="referral-code-badge"
              className="text-xs font-black px-3 py-1.5 bg-slate-900 text-amber-300 rounded-full font-mono"
            >
              {referralCode}
            </span>
          )}
        </div>

        <div className="p-5 space-y-4">
          {loading ? (
            <div className="space-y-3">
              <div className="h-10 bg-slate-100 rounded-lg animate-pulse" />
              <div className="h-32 bg-slate-100 rounded-lg animate-pulse" />
            </div>
          ) : referralLink ? (
            <div className="grid lg:grid-cols-[1fr,auto] gap-5 items-start">
              {/* Left: link + actions */}
              <div className="space-y-3 min-w-0">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5 block">
                    Your shareable link
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={referralLink}
                      readOnly
                      data-testid="referral-link-input"
                      className="flex-1 min-w-0 px-3 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-700 outline-none select-all font-mono"
                    />
                    <button
                      onClick={copyLink}
                      data-testid="copy-referral-link-btn"
                      className={`px-4 py-2.5 rounded-lg text-sm font-bold transition-all whitespace-nowrap ${
                        copied
                          ? "bg-emerald-500 text-white"
                          : "bg-slate-900 text-amber-300 hover:bg-slate-800"
                      }`}
                    >
                      {copied ? "✓ Copied" : "📋 Copy"}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5 block">
                    Or share via
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={shareWhatsApp}
                      data-testid="share-whatsapp-btn"
                      className="px-3 py-2.5 rounded-lg text-sm font-bold bg-green-500 hover:bg-green-600 text-white transition-colors flex items-center justify-center gap-2"
                    >
                      💬 WhatsApp
                    </button>
                    <button
                      onClick={shareEmail}
                      data-testid="share-email-btn"
                      className="px-3 py-2.5 rounded-lg text-sm font-bold bg-sky-500 hover:bg-sky-600 text-white transition-colors flex items-center justify-center gap-2"
                    >
                      ✉ Email
                    </button>
                    <button
                      onClick={() => setShowQR(true)}
                      data-testid="show-qr-btn"
                      className="px-3 py-2.5 rounded-lg text-sm font-bold bg-violet-500 hover:bg-violet-600 text-white transition-colors flex items-center justify-center gap-2 col-span-2 lg:col-span-1"
                    >
                      📱 Show QR
                    </button>
                    <button
                      onClick={downloadQR}
                      data-testid="download-qr-btn"
                      className="px-3 py-2.5 rounded-lg text-sm font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors flex items-center justify-center gap-2 col-span-2 lg:col-span-1"
                    >
                      ⬇ Download QR
                    </button>
                  </div>
                </div>
              </div>

              {/* Right: inline QR */}
              <div className="hidden lg:flex flex-col items-center bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 rounded-2xl p-4 shrink-0">
                <div className="bg-white rounded-xl p-2 shadow-sm">
                  <QRCodeCanvas
                    value={referralLink}
                    size={140}
                    level="M"
                    bgColor="#ffffff"
                    fgColor="#0f172a"
                    data-testid="referral-qr-canvas"
                  />
                </div>
                <p className="text-[10px] font-bold text-amber-700 mt-2 tracking-wider uppercase">Scan to register</p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-400 italic text-center py-6">
              Referral link unavailable. Please log out and log back in.
            </p>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div>
            <h3 className="font-bold text-sm text-slate-800">Recent Referral Activity</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Latest people who joined through your link</p>
          </div>
          <button
            onClick={() => navigate("/user-portal/referrals")}
            data-testid="view-all-referrals-btn"
            className="text-xs text-amber-600 hover:text-amber-700 font-bold whitespace-nowrap"
          >
            View all →
          </button>
        </div>

        <div className="p-5">
          {loading ? (
            <div className="space-y-2">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-14 bg-slate-100 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : recentActivity.length === 0 ? (
            <div className="text-center py-10 text-slate-400">
              <p className="text-4xl mb-2">👥</p>
              <p className="text-sm font-semibold text-slate-600">No referrals yet</p>
              <p className="text-xs mt-1">Share your link or QR above to start earning commissions!</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentActivity.map((ref) => (
                <div
                  key={ref._id}
                  className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white text-sm font-black shrink-0 shadow-sm">
                    {ref.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-800 truncate">{ref.name}</p>
                    <p className="text-[10px] text-slate-400 truncate">{ref.email}</p>
                  </div>
                  <div className="flex flex-col items-end gap-0.5 shrink-0">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap ${
                        ref.isActive
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {ref.isActive ? "● Active" : "● Pending"}
                    </span>
                    <span className="text-[10px] text-slate-400">{timeAgo(ref.createdAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* QR Modal */}
      {showQR && referralLink && (
        <div
          data-testid="qr-modal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowQR(false);
          }}
        >
          <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden">
            <div className="bg-gradient-to-r from-amber-400 to-amber-500 px-6 py-4 text-center relative">
              <button
                onClick={() => setShowQR(false)}
                data-testid="qr-modal-close"
                className="absolute right-3 top-3 w-8 h-8 rounded-full bg-slate-900/15 hover:bg-slate-900/30 text-slate-900 flex items-center justify-center font-bold transition-colors"
              >
                ✕
              </button>
              <p className="text-[10px] font-bold uppercase tracking-widest text-amber-900/70">Your Referral QR</p>
              <h3 className="text-slate-900 font-black text-lg">Show this to anyone</h3>
            </div>

            <div className="p-6 flex flex-col items-center gap-4">
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-5 rounded-2xl border border-amber-200">
                <div className="bg-white p-3 rounded-xl">
                  <QRCodeCanvas
                    value={referralLink}
                    size={240}
                    level="M"
                    bgColor="#ffffff"
                    fgColor="#0f172a"
                    data-testid="referral-qr-modal-canvas"
                  />
                </div>
              </div>
              <p className="text-xs text-slate-500 text-center leading-relaxed">
                When someone scans this QR with their phone camera, they'll land on the registration page with your code{" "}
                <span className="font-bold font-mono text-slate-900">{referralCode}</span> pre-filled.
              </p>
              <button
                onClick={downloadQR}
                data-testid="qr-modal-download-btn"
                className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-300 text-sm font-black transition-colors"
              >
                ⬇ Download as Image
              </button>
            </div>
          </div>
        </div>
      )}

      <Toast message={toast} />
    </div>
  );
}
