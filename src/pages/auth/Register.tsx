import { useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../lib/api";
import heroImage from "../../assets/hero-solar.jpg";

export default function Register() {
  const navigate = useNavigate();
  const auth = useAuth();
  const [searchParams] = useSearchParams();

  // ✅ FIXED
  const referrer = searchParams.get("ref");

  const [formData, setFormData] = useState({
    email: "",
    phone: "",
    firstName: "",
    lastName: "",
    password: "",
    confirmPassword: "",
    referrerCode: referrer || "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e: any) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e: any) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      return setError("Passwords do not match!");
    }

    setLoading(true);
    setError("");

    try {
      const payload = {
        name: `${formData.firstName} ${formData.lastName}`,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
        role: "user",

        // ✅ FIXED
        referredBy: formData.referrerCode || null,
      };

      const res = await api.post("/auth/register", payload);

      auth.login(res.data.user, res.data.token);
      localStorage.setItem("role", "user");

      navigate("/user-portal");
    } catch (err: any) {
      setError(err?.response?.data?.message || "Registration failed");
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
      <div className="absolute inset-0 bg-black/40 backdrop-blur-md"></div>

      {/* Container */}
      <div className="relative z-10 w-full max-w-3xl px-4">
        {/* Card */}
        <div className="bg-white/10 border border-white/30 backdrop-blur-xl rounded-2xl shadow-2xl p-8 md:p-10">
          <h1 className="text-3xl font-bold text-yellow-400 text-center mb-6">
            Join Solar Referral
          </h1>

          <form onSubmit={handleSubmit} className="space-y-4">
              {/* Name Row */}
            <div className="grid md:grid-cols-2 gap-4">
              <input
                type="text"
                name="firstName"
                placeholder="First Name"
                onChange={handleChange}
                required
                className="w-full px-4 py-3 rounded-lg bg-black/40 text-white border border-white/20 placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
              <input
                type="text"
                name="lastName"
                placeholder="Last Name"
                onChange={handleChange}
                required
                className="w-full px-4 py-3 rounded-lg bg-black/40 text-white border border-white/20 placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
            </div>

            {/* Email + Phone */}
            <div className="grid md:grid-cols-2 gap-4">
              <input
                type="email"
                name="email"
                placeholder="Email"
                onChange={handleChange}
                required
                className="w-full px-4 py-3 rounded-lg bg-black/40 text-white border border-white/20 placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
              <input
                type="tel"
                name="phone"
                placeholder="Phone"
                onChange={handleChange}
                required
                className="w-full px-4 py-3 rounded-lg bg-black/40 text-white border border-white/20 placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
            </div>

            {/* Password Row */}
            <div className="grid md:grid-cols-2 gap-4">
              <input
                type="password"
                name="password"
                placeholder="Password"
                onChange={handleChange}
                required
                className="w-full px-4 py-3 rounded-lg bg-black/40 text-white border border-white/20 placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
              <input
                type="password"
                name="confirmPassword"
                placeholder="Confirm Password"
                onChange={handleChange}
                required
                className="w-full px-4 py-3 rounded-lg bg-black/40 text-white border border-white/20 placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
            </div>

            {/* Error */}
            {error && (
              <p className="text-red-400 text-sm text-center">{error}</p>
            )}

            {/* Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg font-bold bg-gradient-to-r from-yellow-400 to-yellow-500 text-black hover:opacity-90 transition"
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          {/* Footer */}
          <p className="text-white/90 text-sm text-center mt-4">
            Already have an account?{" "}
            <Link to="/login" className="text-yellow-400 hover:underline">
              Login here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}