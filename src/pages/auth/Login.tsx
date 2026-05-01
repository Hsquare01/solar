import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';

import "./Auth.css";
import heroImage from "../../assets/hero-solar.jpg";

export default function Login() {
  const navigate = useNavigate();
  const auth = useAuth();
  
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e: { target: { name: any; value: any; }; }) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e: { preventDefault: () => void; }) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await api.post('/auth/login', formData);
      const { user, token } = response.data;
      
      auth.login(user, token);
      localStorage.setItem('role', user.role);

      // Redirect based on role
      if (user.role === 'admin') {
        navigate('/admin-portal');
      } else {
        navigate('/user-portal');
      }
    } catch (err) {
      setError('Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
 <div
  className="relative min-h-screen flex items-center justify-center bg-cover bg-center"
  style={{ backgroundImage: `url(${heroImage})` }}
>
  {/* Overlay */}
  <div className="absolute inset-0 bg-black/40 backdrop-blur-sm z-0"></div>

  {/* Container */}
  <div className="relative z-10 w-full max-w-md px-5">
    
    {/* Card */}
    <div className="bg-white/10 border border-white/30 backdrop-blur-xl rounded-2xl p-10 shadow-2xl text-center">
      
      {/* Heading */}
      <h1 className="text-3xl font-extrabold text-yellow-400 mb-6 drop-shadow-md">
        Login
      </h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        
        {/* Email */}
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleChange}
          required
          className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/20 text-white placeholder-white/70 focus:outline-none focus:border-yellow-400"
        />

        {/* Password */}
        <input
          type="password"
          name="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
          required
          className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/20 text-white placeholder-white/70 focus:outline-none focus:border-yellow-400"
        />

        {/* Forgot */}
        <div className="text-right text-sm">
          <Link to="/forgot-password" className="text-yellow-400 hover:underline">
            Forgot Password?
          </Link>
        </div>

        {/* Error */}
        {error && (
          <div className="text-red-400 text-sm">{error}</div>
        )}

        {/* Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 mt-2 rounded-xl bg-gradient-to-r from-yellow-400 to-yellow-500 text-black font-bold uppercase tracking-wide shadow-lg hover:scale-[1.02] transition"
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>

      {/* Footer */}
      <p className="mt-4 text-white/90 text-sm">
        Don’t have an account?{" "}
        <Link to="/register" className="text-yellow-400 hover:underline">
          Register here
        </Link>
      </p>
    </div>
  </div>
</div>
);

}