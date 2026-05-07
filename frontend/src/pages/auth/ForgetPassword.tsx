import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../../lib/api";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await api.post("/auth/forgot-password", { email: email.trim() });
      setDone(true);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 px-4 pt-24 pb-12">
      <div
        data-testid="forgot-password-page"
        className="w-full max-w-md bg-white rounded-2xl shadow-lg p-6 sm:p-8 border border-slate-200"
      >
        <div className="text-center mb-6">
          <h1 className="text-2xl font-semibold text-slate-800">Forgot Password</h1>
          <p className="text-sm text-slate-500 mt-1">
            {done
              ? "Check your inbox for a reset link."
              : "Enter your email to receive a reset link"}
          </p>
        </div>

        {done ? (
          <div
            data-testid="forgot-password-success"
            className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-center"
          >
            <div className="text-3xl mb-2">📩</div>
            <p className="text-sm text-emerald-700 font-medium">
              If an account with <span className="font-bold">{email}</span> exists,
              a password reset link has been sent. Please check your inbox (and spam folder).
              The link expires in 1 hour.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="forgot-email" className="text-sm text-slate-600 font-medium">
                Email Address
              </label>
              <input
                id="forgot-email"
                data-testid="forgot-email-input"
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition"
              />
            </div>

            {error && (
              <p data-testid="forgot-error" className="text-sm text-red-500">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              data-testid="forgot-submit-btn"
              className="w-full bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-white py-2.5 rounded-lg text-sm font-medium transition"
            >
              {loading ? "Sending…" : "Send Reset Link"}
            </button>
          </form>
        )}

        <div className="mt-6 text-center">
          <Link
            to="/login"
            data-testid="forgot-back-to-login"
            className="text-sm text-amber-600 hover:underline font-medium"
          >
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
}
