import { useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../lib/api";
import heroImage from "../../assets/hero-solar.jpg";

export default function Register() {
  const navigate = useNavigate();
  const auth = useAuth();
  const [searchParams] = useSearchParams();

  // ✅ FIX 1: Read "ref" not "referrer" — matches the link format ?ref=SHUBL-UNUH
  const refFromUrl = searchParams.get("ref") || "";

  const [formData, setFormData] = useState({
    email:           "",
    phone:           "",
    firstName:       "",
    lastName:        "",
    password:        "",
    confirmPassword: "",
    referredBy:      refFromUrl, // ✅ FIX 2: field name matches your User model
  });

  const [error,   setError]   = useState("");
  const [loading, setLoading] = useState(false);
  const [refValid, setRefValid] = useState<string | null>(
    refFromUrl ? `Referred by code: ${refFromUrl}` : null
  );

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Live-validate referral code as user types
    if (name === "referredBy" && value.length >= 4) {
      api.get(`/referrals/validate/${value}`)
        .then((res) => setRefValid(`✅ ${res.data.message}`))
        .catch(() => setRefValid("❌ Invalid referral code"));
    } else if (name === "referredBy" && value.length === 0) {
      setRefValid(null);
    }
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      return setError("Passwords do not match!");
    }

    setLoading(true);
    setError("");

    try {
      const payload = {
        name:       `${formData.firstName} ${formData.lastName}`.trim(),
        email:      formData.email,
        password:   formData.password,
        phone:      formData.phone,
        role:       "user",
        // ✅ FIX 2: send as "referredBy" to match your User model field
        referredBy: formData.referredBy || undefined,
      };

      const res = await api.post("/auth/register", payload);

      auth.login(res.data.user, res.data.token);
      localStorage.setItem("role", "user");

      navigate("/user-portal");
    } catch (err: any) {
      setError(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="relative min-h-screen flex items-center justify-center bg-cover bg-center pt-24"
      style={{ backgroundImage: `url(${heroImage})` }}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-md" />

      {/* Container */}
      <div className="relative z-10 w-full max-w-3xl px-4 py-8">
        <div className="bg-white/10 border border-white/30 backdrop-blur-xl rounded-2xl shadow-2xl p-8 md:p-10">
          <h1 className="text-3xl font-bold text-yellow-400 text-center mb-2">
            Join Solar Referral
          </h1>

          {/* Show referral banner if link had ?ref= */}
          {refFromUrl && (
            <div className="mb-5 flex items-center gap-2 bg-yellow-400/20 border border-yellow-400/40 rounded-xl px-4 py-3">
              <span className="text-yellow-400 text-lg">🔗</span>
              <div>
                <p className="text-yellow-300 text-xs font-bold uppercase tracking-widest">Referral Link Detected</p>
                <p className="text-white text-sm font-medium">
                  You were invited with code <span className="text-yellow-400 font-black">{refFromUrl}</span>
                </p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Name */}
            <div className="grid md:grid-cols-2 gap-4">
              <input
                type="text" name="firstName" placeholder="First Name"
                onChange={handleChange} required
                className="w-full px-4 py-3 rounded-lg bg-black/40 text-white border border-white/20 placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
              <input
                type="text" name="lastName" placeholder="Last Name"
                onChange={handleChange} required
                className="w-full px-4 py-3 rounded-lg bg-black/40 text-white border border-white/20 placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
            </div>

            {/* Email + Phone */}
            <div className="grid md:grid-cols-2 gap-4">
              <input
                type="email" name="email" placeholder="Email"
                onChange={handleChange} required
                className="w-full px-4 py-3 rounded-lg bg-black/40 text-white border border-white/20 placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
              <input
                type="tel" name="phone" placeholder="Phone"
                onChange={handleChange} required
                className="w-full px-4 py-3 rounded-lg bg-black/40 text-white border border-white/20 placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
            </div>

            {/* Password */}
            <div className="grid md:grid-cols-2 gap-4">
              <input
                type="password" name="password" placeholder="Password"
                onChange={handleChange} required
                className="w-full px-4 py-3 rounded-lg bg-black/40 text-white border border-white/20 placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
              <input
                type="password" name="confirmPassword" placeholder="Confirm Password"
                onChange={handleChange} required
                className="w-full px-4 py-3 rounded-lg bg-black/40 text-white border border-white/20 placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
            </div>

            {/* Referral code — pre-filled if came via link, editable manually */}
            <div>
              <input
                type="text"
                name="referredBy"
                placeholder="Referral Code (optional)"
                value={formData.referredBy}
                onChange={handleChange}
                className={`w-full px-4 py-3 rounded-lg bg-black/40 text-white border placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-yellow-400 transition-colors ${
                  refValid?.startsWith("✅")
                    ? "border-green-400/60"
                    : refValid?.startsWith("❌")
                    ? "border-red-400/60"
                    : "border-white/20"
                }`}
              />
              {/* Validation feedback */}
              {refValid && (
                <p className={`text-xs mt-1.5 font-medium ${
                  refValid.startsWith("✅") ? "text-green-400"
                  : refValid.startsWith("❌") ? "text-red-400"
                  : "text-yellow-300"
                }`}>
                  {refValid}
                </p>
              )}
            </div>

            {/* Error */}
            {error && (
              <p className="text-red-400 text-sm text-center bg-red-400/10 border border-red-400/30 rounded-lg py-2">
                {error}
              </p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg font-bold bg-gradient-to-r from-yellow-400 to-yellow-500 text-black hover:opacity-90 transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "Creating Account…" : "Create Account"}
            </button>
          </form>

          <p className="text-white/90 text-sm text-center mt-4">
            Already have an account?{" "}
            <Link to="/login" className="text-yellow-400 hover:underline">Login here</Link>
          </p>
        </div>
      </div>
    </div>
  );
}