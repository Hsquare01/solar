import { useState, useEffect } from "react";

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "", phone: "", email: "",
    projectType: "Residential", message: ""
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [particles] = useState(() =>
    Array.from({ length: 18 }, (_, i) => ({
      id: i,
      size: Math.random() * 5 + 2,
      left: Math.random() * 100,
      dur: Math.random() * 18 + 14,
      delay: -Math.random() * 20,
    }))
  );

  useEffect(() => {
    const style = document.createElement("style");
    style.innerHTML = `
      @keyframes floatOrb {
        0%, 100% { transform: translateY(0px) scale(1); }
        33%       { transform: translateY(-18px) scale(1.03); }
        66%       { transform: translateY(10px) scale(0.97); }
      }
      @keyframes rise {
        0%   { transform: translateY(0px); opacity: 0; }
        10%  { opacity: 0.8; }
        90%  { opacity: 0.5; }
        100% { transform: translateY(-100vh); opacity: 0; }
      }
    `;
    document.head.appendChild(style);
    return () => { document.head.removeChild(style); };
  }, []);

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    // Clear error for this field as user types
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = "Name is required.";
    }

    const phoneDigits = formData.phone.replace(/\D/g, "");
    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required.";
    } else if (phoneDigits.length !== 10) {
      newErrors.phone = "Enter a valid 10-digit phone number.";
    }

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Enter a valid email address.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      const apiBase = (import.meta.env.REACT_APP_BACKEND_URL || import.meta.env.VITE_API_URL || '').replace(/\/+$/, '').replace(/\/api$/, '');
      const res = await fetch(`${apiBase}/api/queries/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) {
        // Try to map API error back to a specific field
        const msg: string = data.message || "Something went wrong.";
        if (msg.toLowerCase().includes("phone")) {
          setErrors((prev) => ({ ...prev, phone: msg }));
        } else if (msg.toLowerCase().includes("email")) {
          setErrors((prev) => ({ ...prev, email: msg }));
        } else if (msg.toLowerCase().includes("name")) {
          setErrors((prev) => ({ ...prev, name: msg }));
        } else {
          setErrors((prev) => ({ ...prev, form: msg }));
        }
        return;
      }
      setSubmitted(true);
    } catch (err: any) {
      setErrors({ form: err.message || "Network error. Please try again." });
    }
  };

  const inputClass = (field: string) =>
    `mt-1 w-full rounded-lg border ${
      errors[field] ? "border-red-400 focus:ring-red-400 focus:border-red-400" : "border-gray-200 focus:ring-[#e8920a] focus:border-[#e8920a]"
    } bg-white/90 px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 transition-all`;

  return (
    <main className="pt-24 relative">

      {/* ── BACKGROUND ── */}
      <div
        style={{
          position: 'fixed', inset: 0, zIndex: -1, overflow: 'hidden',
          background: `
            radial-gradient(ellipse 70% 50% at 15% 15%, rgba(251,176,52,0.16) 0%, transparent 60%),
            radial-gradient(ellipse 60% 50% at 85% 85%, rgba(251,176,52,0.13) 0%, transparent 60%),
            radial-gradient(ellipse 50% 40% at 85% 10%, rgba(255,140,0,0.09) 0%, transparent 50%)
          `
        }}
      >
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: `
            linear-gradient(rgba(251,176,52,0.07) 1px, transparent 1px),
            linear-gradient(90deg, rgba(251,176,52,0.07) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
        }} />

        {[
          { w: 420, h: 420, top: -100, left: -80, dur: 14, delay: 0 },
          { w: 280, h: 280, top: 250, right: -50, dur: 11, delay: -4 },
          { w: 220, h: 220, bottom: 120, left: '22%', dur: 16, delay: -7 },
          { w: 170, h: 170, bottom: 220, right: '24%', dur: 13, delay: -2 },
        ].map((orb, i) => (
          <div key={i} style={{
            position: 'absolute',
            width: orb.w, height: orb.h,
            top: (orb as any).top,
            left: (orb as any).left,
            right: (orb as any).right,
            bottom: (orb as any).bottom,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(251,176,52,0.22) 0%, rgba(251,176,52,0.06) 55%, transparent 75%)',
            filter: 'blur(2px)',
            animation: `floatOrb ${orb.dur}s ease-in-out infinite ${orb.delay}s`,
          }} />
        ))}

        {particles.map(p => (
          <div key={p.id} style={{
            position: 'absolute',
            width: p.size,
            height: p.size,
            left: `${p.left}%`,
            bottom: '-10px',
            borderRadius: '50%',
            background: 'rgba(251,176,52,0.55)',
            animation: `rise ${p.dur}s linear infinite ${p.delay}s`,
          }} />
        ))}
      </div>

      {/* ── PAGE CONTENT ── */}
      <section className="py-20 px-6">
        <div className="mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Contact Us</span>
            <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-5xl text-foreground">Get in Touch</h1>
            <p className="mt-4 text-muted-foreground">Ready to go solar? Reach out for a free consultation.</p>
          </div>

          <div className="grid gap-12 lg:grid-cols-2">

            {/* Contact Info */}
            <div className="space-y-8">
              <div>
                <h2 className="text-xl font-bold text-foreground mb-6">Contact Information</h2>
                <div className="space-y-6">
                  {[
                    { icon: "📞", label: "Phone", value: "98131-16005, 86994-09973", href: "tel:9813116005" },
                    { icon: "✉️", label: "Email", value: "ratandeeptraders1@gmail.com", href: "mailto:ratandeeptraders1@gmail.com" },
                    { icon: "📍", label: "Location", value: "Punjab, India", href: undefined },
                    { icon: "🏢", label: "GSTIN", value: "03ABJPD8951H1ZP", href: undefined },
                  ].map((item) => (
                    <div key={item.label} className="flex items-start gap-4 group">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent text-xl border border-[rgba(251,176,52,0.2)] transition-all group-hover:scale-105 group-hover:bg-[rgba(251,176,52,0.2)]">
                        {item.icon}
                      </span>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{item.label}</p>
                        {item.href
                          ? <a href={item.href} className="text-sm font-medium text-foreground hover:text-primary transition-colors">{item.value}</a>
                          : <p className="text-sm font-medium text-foreground">{item.value}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-[rgba(251,176,52,0.18)] bg-white/70 backdrop-blur-sm p-6">
                <h3 className="font-bold text-card-foreground mb-2">Contact Person</h3>
                <p className="text-sm text-muted-foreground">K. Bansal & K. Singla</p>
                <p className="text-sm text-muted-foreground mt-1">Available Mon-Sat, 9 AM - 7 PM</p>
              </div>
            </div>

            {/* Form */}
            <div className="rounded-2xl border border-[rgba(251,176,52,0.18)] bg-white/80 backdrop-blur-md p-8 shadow-[0_4px_40px_rgba(0,0,0,0.06)]">
              {submitted ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full gradient-solar mb-4">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} className="h-8 w-8" style={{ color: "oklch(1 0 0)" }}>
                      <path d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-card-foreground">Thank You!</h3>
                  <p className="mt-2 text-sm text-muted-foreground">We'll get back to you within 24 hours.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  <h3 className="text-lg font-bold text-card-foreground mb-2">Request a Free Quote</h3>

                  {/* Form-level error */}
                  {errors.form && (
                    <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600">
                      {errors.form}
                    </div>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Name</label>
                      <input
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        type="text"
                        className={inputClass("name")}
                        placeholder="Your name"
                      />
                      {errors.name && (
                        <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                          <span>⚠</span> {errors.name}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Phone</label>
                      <input
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        type="tel"
                        className={inputClass("phone")}
                        placeholder="Your phone"
                        maxLength={10}
                      />
                      {errors.phone && (
                        <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                          <span>⚠</span> {errors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Email</label>
                    <input
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      type="email"
                      className={inputClass("email")}
                      placeholder="Your email"
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                        <span>⚠</span> {errors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Project Type</label>
                    <select name="projectType" value={formData.projectType} onChange={handleChange} className={inputClass("projectType")}>
                      <option>Residential</option>
                      <option>Commercial</option>
                      <option>Industrial</option>
                      <option>Agricultural</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Message</label>
                    <textarea
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      rows={4}
                      className={inputClass("message") + " resize-none"}
                      placeholder="Tell us about your project..."
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-xl py-3.5 text-sm font-semibold gradient-solar shadow-solar transition-all hover:shadow-solar-lg hover:scale-[1.02] hover:-translate-y-0.5"
                    style={{ color: "oklch(1 0 0)" }}
                  >
                    Send Enquiry
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}