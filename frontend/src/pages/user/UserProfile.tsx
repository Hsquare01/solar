import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import Toast, { useToast } from "../../components/Toast";

export default function UserProfile() {
  const { user } = useAuth();
  const { toast, showToast } = useToast();
  const [form, setForm] = useState({
    name: user?.name ?? "",
    phone: (user as any)?.phone ?? "",
    email: user?.email ?? "",
    city: "",
    upi: "",
  });

  const set = (key: keyof typeof form, val: string) =>
    setForm((p) => ({ ...p, [key]: val }));

  return (
    <div className="space-y-5 max-w-3xl mx-auto" data-testid="user-profile-page">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Header banner */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-amber-900 px-5 sm:px-7 py-6 relative overflow-hidden">
          <span className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-amber-400/10 blur-3xl" />
          <div className="relative flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-300 to-amber-500 flex items-center justify-center text-2xl font-black text-slate-900 shadow-lg shadow-amber-500/30">
              {form.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-widest text-amber-300">Affiliate Account</p>
              <h2 className="font-black text-white text-lg sm:text-xl truncate">{form.name}</h2>
              <p className="text-xs text-white/60 truncate">{form.email}</p>
            </div>
          </div>
          <div className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-bold bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 px-2.5 py-1 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            Active Affiliate
          </div>
        </div>

        {/* Form */}
        <div className="p-5 sm:p-7 space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              { label: "Full Name", key: "name", type: "text", placeholder: "Your name" },
              { label: "Phone Number", key: "phone", type: "tel", placeholder: "+91 …" },
              { label: "Email", key: "email", type: "email", placeholder: "you@example.com" },
              { label: "City", key: "city", type: "text", placeholder: "e.g. Ludhiana" },
            ].map((field) => (
              <div key={field.key}>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                  {field.label}
                </label>
                <input
                  type={field.type}
                  value={form[field.key as keyof typeof form]}
                  onChange={(e) => set(field.key as keyof typeof form, e.target.value)}
                  placeholder={field.placeholder}
                  data-testid={`profile-${field.key}-input`}
                  className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition-all"
                />
              </div>
            ))}
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
              Bank Account / UPI for Payouts
            </label>
            <input
              type="text"
              placeholder="Enter UPI ID or bank account"
              value={form.upi}
              onChange={(e) => set("upi", e.target.value)}
              data-testid="profile-upi-input"
              className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition-all"
            />
            <p className="text-[10px] text-slate-400 mt-1.5">
              Your commissions will be paid to this account.
            </p>
          </div>

          <button
            onClick={() => showToast("Profile saved successfully!")}
            data-testid="profile-save-btn"
            className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-slate-900 rounded-xl text-sm font-black transition-all shadow-md shadow-amber-500/20"
          >
            💾 Save Changes
          </button>
        </div>
      </div>

      <Toast message={toast} />
    </div>
  );
}
