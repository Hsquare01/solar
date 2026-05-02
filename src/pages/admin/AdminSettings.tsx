import { useState } from "react";
import Toast, { useToast } from "../../components/Toast";

export default function AdminSettings() {
  const { toast, showToast } = useToast();
  const [form, setForm] = useState({
    siteName: "Ratandeep Traders",
    adminEmail: "admin@ratandeeptraders.com",
    phone: "+91 98765 43210",
    address: "Ludhiana, Punjab, India",
    referralBonus: "2000",
    minWithdrawal: "500",
    emailNotifications: true,
    smsNotifications: false,
  });

  const set = (key: keyof typeof form, val: string | boolean) =>
    setForm((p) => ({ ...p, [key]: val }));

  return (
    <>
      <div className="max-w-2xl space-y-6">
        {/* General */}
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h3 className="font-semibold text-sm text-slate-700 mb-4">General Settings</h3>
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: "Site Name", key: "siteName" },
              { label: "Admin Email", key: "adminEmail" },
              { label: "Phone", key: "phone" },
              { label: "Address", key: "address" },
            ].map((f) => (
              <div key={f.key}>
                <label className="block text-xs font-medium text-slate-400 uppercase tracking-wide mb-1">
                  {f.label}
                </label>
                <input
                  type="text"
                  value={form[f.key as keyof typeof form] as string}
                  onChange={(e) => set(f.key as keyof typeof form, e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-amber-400 transition-colors"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Referral */}
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h3 className="font-semibold text-sm text-slate-700 mb-4">Referral Program</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 uppercase tracking-wide mb-1">
                Referral Bonus (₹)
              </label>
              <input
                type="number"
                value={form.referralBonus}
                onChange={(e) => set("referralBonus", e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 uppercase tracking-wide mb-1">
                Min Withdrawal (₹)
              </label>
              <input
                type="number"
                value={form.minWithdrawal}
                onChange={(e) => set("minWithdrawal", e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-amber-400"
              />
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h3 className="font-semibold text-sm text-slate-700 mb-4">Notifications</h3>
          <div className="space-y-3">
            {[
              { key: "emailNotifications", label: "Email notifications for new queries" },
              { key: "smsNotifications", label: "SMS notifications for new queries" },
            ].map((item) => (
              <label key={item.key} className="flex items-center gap-3 cursor-pointer">
                <div
                  onClick={() => set(item.key as keyof typeof form, !form[item.key as keyof typeof form])}
                  className={`w-10 h-5 rounded-full transition-colors relative ${
                    form[item.key as keyof typeof form] ? "bg-amber-400" : "bg-slate-200"
                  }`}
                >
                  <div
                    className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${
                      form[item.key as keyof typeof form] ? "translate-x-5" : "translate-x-0.5"
                    }`}
                  />
                </div>
                <span className="text-sm text-slate-600">{item.label}</span>
              </label>
            ))}
          </div>
        </div>

        <button
          onClick={() => showToast("Settings saved successfully!")}
          className="px-5 py-2.5 bg-amber-400 text-slate-900 rounded-lg text-sm font-semibold hover:bg-amber-500 transition-all"
        >
          Save Settings
        </button>
      </div>

      <Toast message={toast} />
    </>
  );
}