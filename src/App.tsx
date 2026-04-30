import { Route,  BrowserRouter,  Routes } from "react-router-dom";
import Footer from "./components/Footer"; 
import WhatsAppButton from "./components/common/WhatsAppButton";
import Header from "./components/Header";
import About from "./pages/public/About";
import Projects from "./pages/public/Projects";
import Service from "./pages/public/Services";
import Home from "./pages/public/Home";
import Contact from "./pages/public/Contact";

function App() {
  return (
    <BrowserRouter>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/services" element={<Service/>} />
        <Route path="/projects" element={<Projects />} /> 
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
      </Routes>
      <Footer />
      <WhatsAppButton />
    </BrowserRouter>
  );
}

export default App;