import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";

/* ───── TYPES ───── */
export type UserRole = "admin" | "user";

export interface AuthUser {
  id:              string;
  email:           string;
  name:            string;
  role:            UserRole;
  phone?:          string;
  // ✅ Added — needed for referral system
  referralCode?:   string;
  totalEarnings?:  number;
  pendingEarnings?: number;
}

interface AuthContextType {
  user:    AuthUser | null;
  token:   string | null;
  loading: boolean;
  login:   (user: AuthUser, token: string) => void;
  logout:  () => void;
}

/* ───── CONTEXT ───── */
const AuthContext = createContext<AuthContextType | undefined>(undefined);

/* ───── PROVIDER ───── */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user,    setUser]    = useState<AuthUser | null>(null);
  const [token,   setToken]   = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  /* 🔁 Restore session on refresh */
  useEffect(() => {
    try {
      const savedUser  = localStorage.getItem("user");
      const savedToken = localStorage.getItem("token");

      if (savedUser && savedToken) {
        setUser(JSON.parse(savedUser));
        setToken(savedToken);
      }
    } catch (err) {
      console.error("Auth restore failed:", err);
      localStorage.clear();
    } finally {
      setLoading(false);
    }
  }, []);

  /* 🔐 LOGIN — saves full user including referralCode */
  const login = (user: AuthUser, token: string) => {
    setUser(user);
    setToken(token);
    localStorage.setItem("user",  JSON.stringify(user));
    localStorage.setItem("token", token);
  };

  /* 🚪 LOGOUT */
  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

/* ───── HOOK ───── */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}