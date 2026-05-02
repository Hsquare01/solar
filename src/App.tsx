import { Route,  BrowserRouter,  Routes } from "react-router-dom";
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
import UserOverview from "./pages/user/UserOverview";
import AdminAnalytics from "./pages/admin/AdminAnalytics";
import AdminQueries from "./pages/admin/AdminQueries";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminUsers from "./pages/admin/AdminUsers";
import UserEarnings from "./pages/user/UserEarning";
import UserProfile from "./pages/user/UserProfile";
import UserReferrals from "./pages/user/UserReferrals";

function App() {
  return (
    <AuthProvider>
    <BrowserRouter>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/services" element={<Service/>} />
        <Route path="/projects" element={<Projects />} /> 
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        {/* --- NEW LOGIN ROUTE --- */}
        <Route path="/login" element={<Login />} />
         {/* --- NEW REGISTER ROUTE --- */}
        <Route path="/register" element={<Register />} />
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
 
          {/* ── User portal: /user-portal/* ── */}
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
 
        <Route path="*" element={<h1 className="text-center mt-20 text-3xl">404 - Page Not Found</h1>} />
         </Routes>
      <Footer />
      <WhatsAppButton />
    </BrowserRouter>
    </AuthProvider>
  );
}

export default App;