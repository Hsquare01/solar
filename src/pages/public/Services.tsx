import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Stagger, StaggerItem, Reveal } from "../../components/common/Reveal";
import servicesImage from "../../assets/solar-services.jpg";

export default function ServicesPage() {

  const [sparks] = useState(() =>
    Array.from({ length: 20 }, (_, i) => ({
      id: i,
      size: Math.random() * 4 + 1.5,
      left: Math.random() * 100,
      dur: Math.random() * 14 + 10,
      delay: -Math.random() * 20,
      drift: (Math.random() - 0.5) * 60,
    }))
  );

  useEffect(() => {
    const style = document.createElement("style");
    style.innerHTML = `
      @keyframes services-drift {
        0%, 100% { transform: translateX(0px) translateY(0px); opacity: 0.06; }
        33%       { transform: translateX(12px) translateY(-8px); opacity: 0.11; }
        66%       { transform: translateX(-8px) translateY(6px); opacity: 0.07; }
      }
      @keyframes services-beam {
        0%, 100% { opacity: 0.04; transform: scaleX(1); }
        50%       { opacity: 0.09; transform: scaleX(1.03); }
      }
      @keyframes services-pulse {
        0%, 100% { transform: scale(1); opacity: 0.12; }
        50%       { transform: scale(1.06); opacity: 0.2; }
      }
      @keyframes services-spark {
        0%   { transform: translateY(0px) translateX(0px); opacity: 0; }
        10%  { opacity: 0.85; }
        90%  { opacity: 0.35; }
        100% { transform: translateY(-88vh) translateX(var(--sdrift)); opacity: 0; }
      }
      @keyframes services-hex-shimmer {
        0%, 100% { opacity: 0.03; }
        50%       { opacity: 0.065; }
      }
    `;
    document.head.appendChild(style);
    return () => { document.head.removeChild(style); };
  }, []);

  return (
    <main className="pt-24 relative">

      {/* ── BACKGROUND ── */}
      <div style={{
        position: 'fixed', inset: 0, zIndex: -1, overflow: 'hidden',
        background: `
          radial-gradient(ellipse 65% 45% at 0% 50%, rgba(251,176,52,0.1) 0%, transparent 60%),
          radial-gradient(ellipse 55% 40% at 100% 20%, rgba(251,140,20,0.09) 0%, transparent 58%),
          radial-gradient(ellipse 45% 35% at 55% 95%, rgba(255,180,50,0.07) 0%, transparent 55%),
          linear-gradient(160deg, #faf7f0 0%, #f8f5ee 35%, #f4f0e8 70%, #faf8f3 100%)
        `
      }}>

        {/* Diagonal light beam — top left to bottom right */}
        {[
          { top: '-10%', left: '-5%', width: '140%', height: '3px', rotate: '18deg', dur: '7s', delay: '0s' },
          { top: '20%',  left: '-5%', width: '120%', height: '2px', rotate: '18deg', dur: '9s', delay: '-3s' },
          { top: '55%',  left: '-5%', width: '130%', height: '2px', rotate: '18deg', dur: '8s', delay: '-5s' },
          { top: '80%',  left: '-5%', width: '110%', height: '1.5px', rotate: '18deg', dur: '11s', delay: '-7s' },
        ].map((b, i) => (
          <div key={i} style={{
            position: 'absolute',
            top: b.top, left: b.left,
            width: b.width, height: b.height,
            background: 'linear-gradient(90deg, transparent 0%, rgba(251,176,52,0.35) 30%, rgba(255,210,80,0.5) 50%, rgba(251,176,52,0.35) 70%, transparent 100%)',
            transform: `rotate(${b.rotate})`,
            transformOrigin: 'left center',
            animation: `services-beam ${b.dur} ease-in-out infinite ${b.delay}`,
          }} />
        ))}

        {/* Honeycomb / hex SVG pattern */}
        <svg style={{
          position: 'absolute', inset: 0, width: '100%', height: '100%',
          animation: 'services-hex-shimmer 10s ease-in-out infinite',
        }} xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="hex" x="0" y="0" width="56" height="48" patternUnits="userSpaceOnUse">
              <polygon points="28,2 52,14 52,34 28,46 4,34 4,14"
                fill="none" stroke="rgba(251,176,52,0.18)" strokeWidth="1"/>
              <polygon points="56,26 80,14 80,34 56,46 32,34 32,14"
                fill="none" stroke="rgba(251,176,52,0.12)" strokeWidth="0.8"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#hex)" />
        </svg>

        {/* Floating energy orbs — left side */}
        {[
          { w: 300, h: 300, top: '5%',  left: '-80px', dur: '13s', delay: '0s' },
          { w: 200, h: 200, top: '50%', left: '-40px', dur: '10s', delay: '-5s' },
          { w: 160, h: 160, top: '80%', left: '10%',   dur: '15s', delay: '-8s' },
        ].map((orb, i) => (
          <div key={i} style={{
            position: 'absolute',
            width: orb.w, height: orb.h,
            top: orb.top, left: orb.left,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(251,176,52,0.2) 0%, rgba(251,176,52,0.05) 55%, transparent 75%)',
            filter: 'blur(2px)',
            animation: `services-drift ${orb.dur} ease-in-out infinite ${orb.delay}`,
          }} />
        ))}

        {/* Floating energy orbs — right side */}
        {[
          { w: 260, h: 260, top: '10%', right: '-60px', dur: '12s', delay: '-3s' },
          { w: 180, h: 180, top: '60%', right: '-30px', dur: '14s', delay: '-6s' },
        ].map((orb, i) => (
          <div key={i} style={{
            position: 'absolute',
            width: orb.w, height: orb.h,
            top: orb.top, right: orb.right,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255,160,30,0.16) 0%, rgba(251,176,52,0.04) 55%, transparent 75%)',
            filter: 'blur(2px)',
            animation: `services-pulse ${orb.dur} ease-in-out infinite ${orb.delay}`,
          }} />
        ))}

        {/* Floating solar panel silhouette — bottom right */}
        <div style={{
          position: 'absolute',
          bottom: '8%', right: '-20px',
          width: 200, height: 128,
          opacity: 0.05,
          animation: 'services-drift 12s ease-in-out infinite -4s',
        }}>
          <svg viewBox="0 0 200 128" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="200" height="128" rx="4" fill="#e8920a"/>
            {[0,1,2].map(row => [0,1,2,3].map(col => (
              <rect key={`${row}-${col}`} x={col*50+2} y={row*42+2} width="46" height="38" rx="2" fill="none" stroke="#c87010" strokeWidth="1.5"/>
            )))}
            {[0,1,2,3].map(col => <line key={col} x1={col*50} y1="0" x2={col*50} y2="128" stroke="#c87010" strokeWidth="0.8"/>)}
            {[0,1,2].map(row => <line key={row} x1="0" y1={row*42} x2="200" y2={row*42} stroke="#c87010" strokeWidth="0.8"/>)}
          </svg>
        </div>

        {/* Rising energy sparks */}
        {sparks.map(s => (
          <div key={s.id} style={{
            position: 'absolute',
            width: s.size, height: s.size,
            left: `${s.left}%`,
            bottom: '-8px',
            borderRadius: '50%',
            background: s.id % 3 === 0
              ? 'rgba(255,210,60,0.75)'
              : s.id % 3 === 1
              ? 'rgba(251,140,20,0.65)'
              : 'rgba(255,230,100,0.55)',
            boxShadow: '0 0 5px rgba(251,176,52,0.45)',
            ['--sdrift' as any]: `${s.drift}px`,
            animation: `services-spark ${s.dur}s linear infinite ${s.delay}s`,
          }} />
        ))}
      </div>

      {/* ── HERO ── */}
      <section className="relative py-20 px-6 overflow-hidden" style={{ background: "oklch(0.18 0.03 260)" }}>
        <div className="mx-auto max-w-6xl">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <Reveal direction="right">
              <span className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: "oklch(0.75 0.16 65)" }}>Our Services</span>
              <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-5xl" style={{ color: "oklch(0.96 0.005 90)" }}>
                Complete Solar EPC Solutions
              </h1>
              <p className="mt-6 text-base leading-relaxed" style={{ color: "oklch(0.96 0.005 90 / 60%)" }}>
                From initial site survey to final commissioning, we handle every aspect of your solar installation with precision and expertise.
              </p>
            </Reveal>
            <Reveal direction="left" delay={0.15}>
              <img src={servicesImage} alt="Solar installation" className="rounded-2xl shadow-2xl" width={1280} height={720} loading="lazy" />
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── SERVICES GRID ── */}
      <section className="py-20 px-6">
        <div className="mx-auto max-w-6xl">
          <Stagger className="grid gap-8 md:grid-cols-2">
            {[
              { icon: "🏠", title: "Residential Solar", desc: "Rooftop solar systems for homes, designed to reduce electricity bills and provide energy independence. Includes net-metering support and complete documentation.", kw: "1-20 kW" },
              { icon: "🏢", title: "Commercial Solar", desc: "Large-scale rooftop and ground-mounted systems for offices, showrooms, and commercial establishments. Optimized for maximum ROI and energy savings.", kw: "20-500 kW" },
              { icon: "🏭", title: "Industrial Solar", desc: "High-capacity solar installations for factories, warehouses, and manufacturing units. Pan-India capability for projects 150 kW and above.", kw: "150 kW+" },
              { icon: "🌾", title: "Agricultural Solar", desc: "Solar pumping solutions and farm installations designed for Indian agricultural needs. Subsidy assistance and government scheme support included.", kw: "5-50 kW" },
            ].map((s) => (
              <StaggerItem key={s.title} className="rounded-2xl border bg-card/80 backdrop-blur-sm p-8 transition-all duration-300 hover:shadow-solar hover:-translate-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-4xl">{s.icon}</span>
                  <span className="rounded-full px-3 py-1 text-xs font-semibold bg-accent text-accent-foreground">{s.kw}</span>
                </div>
                <h3 className="mt-5 text-xl font-bold text-card-foreground">{s.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{s.desc}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* ── PROCESS ── */}
      <section className="py-20 px-6 bg-muted/40 backdrop-blur-sm">
        <div className="mx-auto max-w-4xl">
          <Reveal className="text-center mb-16">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Our Process</span>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground">How We Work</h2>
            <p className="mt-3 text-muted-foreground">A structured, transparent & time-bound approach for smooth project delivery</p>
          </Reveal>
          <Stagger className="space-y-6" stagger={0.1}>
            {[
              { step: "01", title: "Site Survey & Feasibility", items: ["Location assessment & shadow analysis", "Load evaluation & system feasibility", "Client requirement finalization"] },
              { step: "02", title: "System Design & Engineering", items: ["Customized solar system design", "Structural & electrical planning", "Compliance with MNRE & DISCOM norms"] },
              { step: "03", title: "Material Procurement", items: ["Tier-1 solar modules & branded inverters", "Quality-tested mounting structures", "Certified BOS components"] },
              { step: "04", title: "Installation & Execution", items: ["Professional structure erection", "Safe & efficient module installation", "DC/AC cabling, earthing & protection"] },
              { step: "05", title: "Testing & Commissioning", items: ["System testing & performance verification", "Net-metering support", "Final handover with documentation"] },
            ].map((p) => (
              <StaggerItem key={p.step} direction="right" className="flex gap-6 rounded-2xl border bg-card/80 backdrop-blur-sm p-6 transition-all duration-300 hover:shadow-solar">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl gradient-solar text-lg font-bold" style={{ color: "oklch(1 0 0)" }}>
                  {p.step}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-card-foreground">{p.title}</h3>
                  <ul className="mt-2 space-y-1">
                    {p.items.map((item) => (
                      <li key={item} className="flex items-center gap-2 text-sm text-muted-foreground">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} className="h-3 w-3 shrink-0 text-primary">
                          <path d="M5 13l4 4L19 7" />
                        </svg>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-20 px-6 gradient-solar">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-bold" style={{ color: "oklch(1 0 0)" }}>Need a Custom Solar Solution?</h2>
          <p className="mt-4 text-lg" style={{ color: "oklch(1 0 0 / 80%)" }}>Contact us for a free site assessment and customized proposal.</p>
          <Link to="/contact" className="mt-8 inline-block rounded-xl px-8 py-4 text-sm font-semibold transition-all hover:scale-105" style={{ background: "oklch(1 0 0)", color: "oklch(0.55 0.15 50)" }}>
            Request a Quote
          </Link>
        </div>
      </section>
    </main>
  );
}