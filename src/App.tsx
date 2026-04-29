import { Route,  BrowserRouter,  Routes } from "react-router-dom";
import Home from "./pages/index";
import About from "./pages/about";
import Service from "./pages/services";
import Header from "./components/Header";
import Footer from "./components/Footer"; 
import  Contact  from "./pages/contact";
import Projects from "./pages/projects";
import WhatsAppButton from "./components/WhatsAppButton";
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
        <Route path="*" element={<WhatsAppButton />} />
      </Routes>
      <Footer />
    </BrowserRouter>
  );
}

export default App;