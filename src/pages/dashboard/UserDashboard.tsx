import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";

type Panel = "dashboard" | "referrals" | "earnings" | "profile";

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
  { name: "Ludhiana Lead", date: "Apr 30, 2025", expected: "₹200", stage: "New" },
];

const statusStyles: Record<string, string> = {
  converted: "bg-amber-100 text-amber-700",
  active: "bg-green-100 text-green-700",
  pending: "bg-yellow-100 text-yellow-700",
};

export default function UserPortal() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activePanel, setActivePanel] = useState<Panel>("dashboard");
  const [filterStatus, setFilterStatus] = useState("all");
  const [earningsTab, setEarningsTab] = useState<"history" | "pending">("history");
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [profileForm, setProfileForm] = useState({
    name: "Ratandeep Traders",
    phone: "+91 98765 43210",
    email: user?.email ?? "",
    city: "Ludhiana, Punjab",
    upi: "",
  });

  const referralLink = `https://yourdomain.com/register?ref=${user?.id ?? "abc123"}`;

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const copyLink = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    showToast("Referral link copied to clipboard!");
    setTimeout(() => setCopied(false), 2500);
  };

  const shareWhatsApp = () => {
    const msg = encodeURIComponent(`Join Ratandeep Traders Solar Division using my referral link: ${referralLink}`);
    window.open(`https://wa.me/?text=${msg}`, "_blank");
  };

  const shareEmail = () => {
    const sub = encodeURIComponent("Join Ratandeep Traders - Solar Division");
    const body = encodeURIComponent(`Hi,\n\nJoin using my referral link:\n\n${referralLink}\n\nThanks!`);
    window.open(`mailto:?subject=${sub}&body=${body}`);
  };

  const filteredReferrals =
    filterStatus === "all"
      ? REFERRALS
      : REFERRALS.filter((r) => r.status === filterStatus);

  const navItems: { id: Panel; label: string; icon: string }[] = [
    { id: "dashboard", label: "Dashboard", icon: "⊞" },
    { id: "referrals", label: "My Referrals", icon: "👥" },
    { id: "earnings", label: "Earnings", icon: "₹" },
    { id: "profile", label: "Profile", icon: "👤" },
  ];

  return (
    <div className="min-h-screen flex font-sans bg-slate-100 text-slate-800">

      {/* ── SIDEBAR ── */}
      <aside className="w-56 bg-slate-900 flex flex-col shrink-0">
        {/* Brand */}
        <div className="px-5 py-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-amber-400 rounded-lg flex items-center justify-center text-slate-900 text-lg font-bold">☀</div>
            <div>
              <div className="text-white text-sm font-bold leading-tight">Ratandeep Traders</div>
              <div className="text-amber-400 text-[10px] tracking-widest font-semibold">SOLAR DIVISION</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActivePanel(item.id)}
              className={`flex items-center gap-3 w-full px-5 py-3 text-sm transition-all border-l-2 ${
                activePanel === item.id
                  ? "text-white bg-amber-400/10 border-amber-400"
                  : "text-white/50 border-transparent hover:text-white hover:bg-white/5"
              }`}
            >
              <span className="text-base">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        {/* Logout */}
        <div className="px-5 py-4 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="w-full py-2.5 rounded-lg text-sm font-semibold bg-red-500/15 text-red-300 border border-red-500/30 hover:bg-red-500/25 transition-all"
          >
            Sign out
          </button>
        </div>
      </aside>

      {/* ── MAIN ── */}
      <div className="flex-1 flex flex-col min-h-screen">

        {/* Top bar */}
        <header className="bg-white border-b border-slate-200 px-7 h-14 flex items-center justify-between shrink-0">
          <h1 className="font-bold text-base text-slate-800">
            {navItems.find((n) => n.id === activePanel)?.label}
          </h1>
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold bg-amber-100 text-amber-700 px-3 py-1 rounded-full">Active Affiliate</span>
            <div className="w-8 h-8 rounded-full bg-amber-400 flex items-center justify-center text-slate-900 text-xs font-bold">RT</div>
          </div>
        </header>

        <div className="flex-1 p-7 overflow-y-auto">

          {/* ══ DASHBOARD ══ */}
          {activePanel === "dashboard" && (
            <div>
              {/* Stats */}
              <div className="grid grid-cols-3 gap-4 mb-6">
                {[
                  { label: "Total Referrals", value: "12", sub: "+2 this month", accent: "border-amber-400", icon: "👥", bg: "bg-amber-50", onClick: () => setActivePanel("referrals") },
                  { label: "Total Earnings", value: "₹25,000", sub: "₹2,000 pending", accent: "border-green-500", icon: "₹", bg: "bg-green-50", onClick: () => setActivePanel("earnings") },
                  { label: "Pending Leads", value: "5", sub: "Awaiting conversion", accent: "border-yellow-400", icon: "⏳", bg: "bg-yellow-50", onClick: undefined },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    onClick={stat.onClick}
                    className={`bg-white rounded-xl border border-slate-200 p-5 relative overflow-hidden ${stat.onClick ? "cursor-pointer hover:shadow-md transition-shadow" : ""}`}
                  >
                    <div className={`absolute top-0 left-0 right-0 h-0.5 ${stat.accent.replace("border-", "bg-")}`} />
                    <div className={`absolute right-4 top-4 w-8 h-8 rounded-lg ${stat.bg} flex items-center justify-center text-base`}>{stat.icon}</div>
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
                      <div className={`w-8 h-8 rounded-full ${item.bg} flex items-center justify-center text-sm shrink-0`}>{item.icon}</div>
                      <div className="flex-1 text-sm text-slate-700">{item.text}</div>
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-md ${item.tagStyle}`}>{item.tag}</span>
                      <span className="text-xs text-slate-400 shrink-0">{item.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ══ REFERRALS ══ */}
          {activePanel === "referrals" && (
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
                <h3 className="font-semibold text-sm">All Referrals ({filteredReferrals.length})</h3>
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
                  {filteredReferrals.map((r, i) => (
                    <tr key={i} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-3 font-medium">{r.name}</td>
                      <td className="px-5 py-3 text-slate-500">{r.date}</td>
                      <td className="px-5 py-3">
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${statusStyles[r.status]}`}>
                          {r.status}
                        </span>
                      </td>
                      <td className="px-5 py-3 font-semibold">{r.earning}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* ══ EARNINGS ══ */}
          {activePanel === "earnings" && (
            <div>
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

              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden mb-4">
                {/* Tabs */}
                <div className="flex border-b border-slate-100 px-5">
                  {(["history", "pending"] as const).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setEarningsTab(tab)}
                      className={`py-3 px-4 text-sm font-medium capitalize border-b-2 -mb-px transition-all ${
                        earningsTab === tab
                          ? "border-amber-400 text-amber-700"
                          : "border-transparent text-slate-400 hover:text-slate-600"
                      }`}
                    >
                      {tab === "history" ? "Payout History" : "Pending"}
                    </button>
                  ))}
                </div>

                {earningsTab === "history" && (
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
                            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-green-100 text-green-700">Paid</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {earningsTab === "pending" && (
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
                            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-yellow-100 text-yellow-700">{p.stage}</span>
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
            </div>
          )}

          {/* ══ PROFILE ══ */}
          {activePanel === "profile" && (
            <div className="bg-white rounded-xl border border-slate-200 p-6">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-14 h-14 rounded-full bg-amber-400 flex items-center justify-center text-xl font-bold text-slate-900">RT</div>
                <div>
                  <div className="font-bold text-lg">{profileForm.name}</div>
                  <div className="text-sm text-slate-400">{profileForm.email}</div>
                  <span className="text-xs font-semibold bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full mt-1 inline-block">Active Affiliate</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                {[
                  { label: "Full Name", key: "name", type: "text" },
                  { label: "Phone Number", key: "phone", type: "tel" },
                  { label: "Email", key: "email", type: "email" },
                  { label: "City", key: "city", type: "text" },
                ].map((field) => (
                  <div key={field.key}>
                    <label className="block text-xs font-medium text-slate-400 uppercase tracking-wide mb-1">{field.label}</label>
                    <input
                      type={field.type}
                      value={profileForm[field.key as keyof typeof profileForm]}
                      onChange={(e) => setProfileForm({ ...profileForm, [field.key]: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-amber-400 transition-colors"
                    />
                  </div>
                ))}
              </div>

              <div className="mb-5">
                <label className="block text-xs font-medium text-slate-400 uppercase tracking-wide mb-1">Bank Account / UPI for Payouts</label>
                <input
                  type="text"
                  placeholder="Enter UPI ID or account number"
                  value={profileForm.upi}
                  onChange={(e) => setProfileForm({ ...profileForm, upi: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-amber-400 transition-colors"
                />
              </div>

              <button
                onClick={() => showToast("Profile saved successfully!")}
                className="px-5 py-2.5 bg-amber-400 text-slate-900 rounded-lg text-sm font-semibold hover:bg-amber-500 transition-all"
              >
                Save Changes
              </button>
            </div>
          )}

        </div>
      </div>

      {/* ── TOAST ── */}
      {toast && (
        <div className="fixed bottom-6 right-6 bg-slate-900 text-white text-sm font-medium px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 z-50 animate-fade-in">
          <span className="text-green-400">✓</span> {toast}
        </div>
      )}
    </div>
  );
}