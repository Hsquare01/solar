import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import Toast, { useToast } from "../../components/Toast";

export default function UserProfile() {
  const { user } = useAuth();
  const { toast, showToast } = useToast();
  const [form, setForm] = useState({
    name: "Ratandeep Traders",
    phone: "+91 98765 43210",
    email: user?.email ?? "",
    city: "Ludhiana, Punjab",
    upi: "",
  });

  const set = (key: keyof typeof form, val: string) =>
    setForm((p) => ({ ...p, [key]: val }));

  return (
    <>
      <div className="bg-white rounded-xl border border-slate-200 p-6 max-w-2xl">
        {/* Avatar */}
        <div className="flex items-center gap-4 mb-6">
          <div className="w-14 h-14 rounded-full bg-amber-400 flex items-center justify-center text-xl font-bold text-slate-900">
            {form.name.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="font-bold text-lg">{form.name}</div>
            <div className="text-sm text-slate-400">{form.email}</div>
            <span className="text-xs font-semibold bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full mt-1 inline-block">
              Active Affiliate
            </span>
          </div>
        </div>

        {/* Fields */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          {[
            { label: "Full Name", key: "name", type: "text" },
            { label: "Phone Number", key: "phone", type: "tel" },
            { label: "Email", key: "email", type: "email" },
            { label: "City", key: "city", type: "text" },
          ].map((field) => (
            <div key={field.key}>
              <label className="block text-xs font-medium text-slate-400 uppercase tracking-wide mb-1">
                {field.label}
              </label>
              <input
                type={field.type}
                value={form[field.key as keyof typeof form]}
                onChange={(e) => set(field.key as keyof typeof form, e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-amber-400 transition-colors"
              />
            </div>
          ))}
        </div>

        <div className="mb-5">
          <label className="block text-xs font-medium text-slate-400 uppercase tracking-wide mb-1">
            Bank Account / UPI for Payouts
          </label>
          <input
            type="text"
            placeholder="Enter UPI ID or account number"
            value={form.upi}
            onChange={(e) => set("upi", e.target.value)}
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

      <Toast message={toast} />
    </>
  );
}