import { BrowserRouter, Routes, Route } from "react-router-dom";
import Footer from "./components/Footer";
import WhatsAppButton from "./components/common/WhatsAppButton";
import Header from "./components/Header";
import About from "./pages/public/About";
import Projects from "./pages/public/Projects";
import Service from "./pages/public/Services";
import Home from "./pages/public/Home";
import Contact from "./pages/public/Contact";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminLayout from "./layout/Adminlayout";
import UserLayout from "./layout/UserLayout";
import AdminOverview from "./pages/admin/AdminOverview";
import AdminAnalytics from "./pages/admin/AdminAnalytics";
import AdminQueries from "./pages/admin/AdminQueries";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminUsers from "./pages/admin/AdminUsers";
import UserOverview from "./pages/user/UserOverview";
import UserEarnings from "./pages/user/UserEarning";
import UserProfile from "./pages/user/UserProfile";
import UserReferrals from "./pages/user/UserReferrals";
import ForgetPassword from "./pages/auth/ForgetPassword";

// ✅ PUBLIC LAYOUT (Header + Footer + WhatsApp)
function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      {children}
      <Footer />
      <WhatsAppButton />
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>

          {/* ───── PUBLIC ROUTES ───── */}
          <Route
            path="/"
            element={
              <PublicLayout>
                <Home />
              </PublicLayout>
            }
          />
          <Route
            path="/services"
            element={
              <PublicLayout>
                <Service />
              </PublicLayout>
            }
          />
          <Route
            path="/projects"
            element={
              <PublicLayout>
                <Projects />
              </PublicLayout>
            }
          />
          <Route
            path="/about"
            element={
              <PublicLayout>
                <About />
              </PublicLayout>
            }
          />
          <Route
            path="/contact"
            element={
              <PublicLayout>
                <Contact />
              </PublicLayout>
            }
          />
            <Route
            path="/login"
            element={
              <PublicLayout>
                <Login />
              </PublicLayout>
            }
          />  <Route
            path="/register"
            element={
              <PublicLayout>
                <Register />
              </PublicLayout>
            }
            />
           <Route
            path="/forgot-password"
            element={
              <PublicLayout>
                <ForgetPassword />
              </PublicLayout>
            }
          />

          {/* ───── AUTH ROUTES (no header/footer) ───── */}
          {/* <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} /> */}

          {/* ───── ADMIN ROUTES ───── */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute role="admin">
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminOverview />} />
            <Route path="queries" element={<AdminQueries />} />
            <Route path="analytics" element={<AdminAnalytics />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>

          {/* ───── USER ROUTES ───── */}
          <Route
            path="/user-portal"
            element={
              <ProtectedRoute role="user">
                <UserLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<UserOverview />} />
            <Route path="referrals" element={<UserReferrals />} />
            <Route path="earnings" element={<UserEarnings />} />
            <Route path="profile" element={<UserProfile />} />
          </Route>

          {/* ───── 404 ───── */}
          <Route
            path="*"
            element={
              <PublicLayout>
                <h1 className="text-center mt-20 text-3xl">
                  404 - Page Not Found
                </h1>
              </PublicLayout>
            }
          />

        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;