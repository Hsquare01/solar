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
import UserPortal from "./pages/dashboard/UserDashboard";
import AdminDashboard from "./pages/dashboard/AdminDashboard";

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
        <Route path="/user-portal" element={<UserPortal />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="*" element={<h1 className="text-center mt-20 text-3xl">404 - Page Not Found</h1>} />
         </Routes>
      <Footer />
      <WhatsAppButton />
    </BrowserRouter>
    </AuthProvider>
  );
}

export default App;