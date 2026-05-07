import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import api from "../../lib/api";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [tokenMissing, setTokenMissing] = useState(false);

  useEffect(() => {
    if (!token) setTokenMissing(true);
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      await api.post("/auth/reset-password", { token, password });
      setSuccess(true);
      setTimeout(() => navigate("/login"), 2500);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Could not reset password. Please request a new link.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 px-4 pt-24 pb-12">
      <div
        data-testid="reset-password-page"
        className="w-full max-w-md bg-white rounded-2xl shadow-lg p-6 sm:p-8 border border-slate-200"
      >
        <div className="text-center mb-6">
          <h1 className="text-2xl font-semibold text-slate-800">Reset Password</h1>
          <p className="text-sm text-slate-500 mt-1">
            {success ? "Password updated successfully." : "Choose a new password for your account."}
          </p>
        </div>

        {tokenMissing ? (
          <div
            data-testid="reset-token-missing"
            className="bg-red-50 border border-red-200 rounded-xl p-4 text-center"
          >
            <div className="text-3xl mb-2">⚠️</div>
            <p className="text-sm text-red-600 font-medium">
              Reset link is missing or invalid. Please request a new one.
            </p>
            <Link
              to="/forgot-password"
              data-testid="reset-request-new-link"
              className="inline-block mt-3 text-sm font-bold text-amber-600 hover:underline"
            >
              Request new link
            </Link>
          </div>
        ) : success ? (
          <div
            data-testid="reset-password-success"
            className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-center"
          >
            <div className="text-3xl mb-2">✅</div>
            <p className="text-sm text-emerald-700 font-medium">
              Your password has been updated. Redirecting you to login…
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm text-slate-600 font-medium">New Password</label>
              <input
                data-testid="reset-password-input"
                type="password"
                required
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition"
              />
            </div>
            <div>
              <label className="text-sm text-slate-600 font-medium">Confirm Password</label>
              <input
                data-testid="reset-confirm-input"
                type="password"
                required
                placeholder="Re-type new password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition"
              />
            </div>

            {error && (
              <p data-testid="reset-error" className="text-sm text-red-500">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              data-testid="reset-submit-btn"
              className="w-full bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-white py-2.5 rounded-lg text-sm font-medium transition"
            >
              {loading ? "Updating…" : "Update Password"}
            </button>
          </form>
        )}

        <div className="mt-6 text-center">
          <Link to="/login" className="text-sm text-amber-600 hover:underline font-medium">
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
}
