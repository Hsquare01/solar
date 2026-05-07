import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import type { JSX } from "react/jsx-runtime";

export default function ProtectedRoute({
  children,
  role,
}: {
  children: JSX.Element;
  role?: "admin" | "user";
}) {
  const { user, token, loading } = useAuth();

  /* ✅ WAIT until auth is restored */
  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  /* ❌ Not logged in */
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  /* ❌ Wrong role */
  if (role && user?.role !== role) {
    return <Navigate to="/" replace />;
  }

  /* ✅ Allowed */
  return children;
}