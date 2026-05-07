import servicesImage from "../../assets/solar-services.jpg";
import projectImage from "../../assets/solar-project.jpg";
import heroImage from "../../assets/hero-solar.jpg";
import teamImage from "../../assets/solar-team.jpg";

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Stagger, StaggerItem, Reveal } from "../../components/common/Reveal";

export default function ProjectsPage() {
  const projects = [
    { title: "Ardhan Plywood", location: "Hanumangarh Town", kw: "300 kW", type: "Industrial", image: projectImage },
    { title: "Gurpreet Industries", location: "Hanumangarh Junction", kw: "100 kW", type: "Industrial", image: heroImage },
    { title: "Kia Showroom", location: "Hisar", kw: "150 kW", type: "Commercial", image: servicesImage },
    { title: "Residential Project", location: "Patiala, Punjab", kw: "20 kW", type: "Residential", image: teamImage },
  ];

  const [sparks] = useState(() =>
    Array.from({ length: 22 }, (_, i) => ({
      id: i,
      size: Math.random() * 4 + 1.5,
      left: Math.random() * 100,
      dur: Math.random() * 14 + 10,
      delay: -Math.random() * 20,
      drift: (Math.random() - 0.5) * 80,
    }))
  );

  // Inject keyframes
  useEffect(() => {
    const style = document.createElement("style");
    style.innerHTML = `
      @keyframes sunRayRotate {
        0%   { transform: rotate(0deg) scaleY(1); opacity: 0.07; }
        50%  { opacity: 0.13; scaleY(1.05); }
        100% { transform: rotate(360deg) scaleY(1); opacity: 0.07; }
      }
      @keyframes pulseSun {
        0%, 100% { transform: scale(1); opacity: 0.18; }
        50%       { transform: scale(1.08); opacity: 0.25; }
      }
      @keyframes floatPanel {
        0%, 100% { transform: translateY(0px) rotate(-1deg); }
        50%       { transform: translateY(-12px) rotate(1deg); }
      }
      @keyframes sparkRise {
        0%   { transform: translateY(0px) translateX(0px); opacity: 0; }
        10%  { opacity: 0.9; }
        90%  { opacity: 0.4; }
        100% { transform: translateY(-90vh) translateX(var(--drift)); opacity: 0; }
      }
      @keyframes shimmer {
        0%, 100% { opacity: 0.03; }
        50%       { opacity: 0.07; }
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
          radial-gradient(ellipse 55% 45% at 50% -5%, rgba(251,176,52,0.18) 0%, transparent 65%),
          radial-gradient(ellipse 40% 35% at 15% 60%, rgba(251,130,10,0.07) 0%, transparent 55%),
          radial-gradient(ellipse 50% 40% at 88% 75%, rgba(251,176,52,0.06) 0%, transparent 55%),
          linear-gradient(175deg, #f5f0e8 0%, #faf8f4 40%, #f0ede6 100%)
        `
      }}>

        {/* Sun orb at top center */}
        <div style={{
          position: 'absolute',
          width: 340, height: 340,
          top: -170, left: '50%',
          transform: 'translateX(-50%)',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,200,60,0.3) 0%, rgba(251,176,52,0.12) 40%, transparent 70%)',
          animation: 'pulseSun 6s ease-in-out infinite',
        }} />

        {/* Sun rays — rotating conic lines */}
        <div style={{
          position: 'absolute',
          width: 900, height: 900,
          top: -450, left: '50%',
          transform: 'translateX(-50%)',
          background: `conic-gradient(
            from 0deg,
            transparent 0deg, rgba(251,176,52,0.08) 2deg, transparent 4deg,
            transparent 28deg, rgba(251,176,52,0.07) 30deg, transparent 32deg,
            transparent 58deg, rgba(251,176,52,0.09) 60deg, transparent 62deg,
            transparent 88deg, rgba(251,176,52,0.07) 90deg, transparent 92deg,
            transparent 118deg, rgba(251,176,52,0.08) 120deg, transparent 122deg,
            transparent 148deg, rgba(251,176,52,0.07) 150deg, transparent 152deg,
            transparent 178deg, rgba(251,176,52,0.09) 180deg, transparent 182deg,
            transparent 208deg, rgba(251,176,52,0.07) 210deg, transparent 212deg,
            transparent 238deg, rgba(251,176,52,0.08) 240deg, transparent 242deg,
            transparent 268deg, rgba(251,176,52,0.07) 270deg, transparent 272deg,
            transparent 298deg, rgba(251,176,52,0.09) 300deg, transparent 302deg,
            transparent 328deg, rgba(251,176,52,0.07) 330deg, transparent 332deg,
            transparent 358deg, rgba(251,176,52,0.08) 360deg
          )`,
          animation: 'sunRayRotate 40s linear infinite',
          borderRadius: '50%',
        }} />

        {/* Solar panel grid pattern overlay */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: `
            linear-gradient(rgba(251,176,52,0.06) 1px, transparent 1px),
            linear-gradient(90deg, rgba(251,176,52,0.06) 1px, transparent 1px),
            linear-gradient(rgba(100,120,180,0.025) 2px, transparent 2px),
            linear-gradient(90deg, rgba(100,120,180,0.025) 2px, transparent 2px)
          `,
          backgroundSize: '30px 30px, 30px 30px, 150px 150px, 150px 150px',
          animation: 'shimmer 8s ease-in-out infinite',
        }} />

        {/* Floating solar panel silhouette — left */}
        <div style={{
          position: 'absolute',
          bottom: '12%', left: '-40px',
          width: 220, height: 140,
          opacity: 0.055,
          animation: 'floatPanel 9s ease-in-out infinite 0s',
        }}>
          <svg viewBox="0 0 220 140" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="220" height="140" rx="4" fill="#e8920a"/>
            {[0,1,2,3].map(row => [0,1,2,3,4].map(col => (
              <rect key={`${row}-${col}`} x={col*44+2} y={row*34+2} width="40" height="30" rx="2" fill="none" stroke="#c87010" strokeWidth="1.5"/>
            )))}
            {[0,1,2,3].map(row => <line key={row} x1="0" y1={row*35} x2="220" y2={row*35} stroke="#c87010" strokeWidth="0.8"/>)}
            {[0,1,2,3,4].map(col => <line key={col} x1={col*44} y1="0" x2={col*44} y2="140" stroke="#c87010" strokeWidth="0.8"/>)}
          </svg>
        </div>

        {/* Floating solar panel silhouette — right */}
        <div style={{
          position: 'absolute',
          top: '25%', right: '-30px',
          width: 180, height: 115,
          opacity: 0.05,
          animation: 'floatPanel 11s ease-in-out infinite -5s',
        }}>
          <svg viewBox="0 0 180 115" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="180" height="115" rx="4" fill="#e8920a"/>
            {[0,1,2].map(row => [0,1,2,3].map(col => (
              <rect key={`${row}-${col}`} x={col*45+2} y={row*37+2} width="41" height="33" rx="2" fill="none" stroke="#c87010" strokeWidth="1.5"/>
            )))}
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
              ? 'rgba(255,210,60,0.7)'
              : s.id % 3 === 1
              ? 'rgba(251,140,20,0.6)'
              : 'rgba(255,255,150,0.5)',
            boxShadow: '0 0 4px rgba(251,176,52,0.4)',
            ['--drift' as any]: `${s.drift}px`,
            animation: `sparkRise ${s.dur}s linear infinite ${s.delay}s`,
          }} />
        ))}
      </div>

      {/* ── PAGE CONTENT ── */}
      <section className="py-20 px-6">
        <div className="mx-auto max-w-6xl">
          <Reveal className="text-center mb-16">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Our Portfolio</span>
            <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-5xl text-foreground">Select Projects</h1>
            <p className="mt-4 max-w-2xl mx-auto text-muted-foreground">
              A selection from our extensive portfolio of solar installations across North India
            </p>
          </Reveal>

          <Stagger className="grid gap-8 md:grid-cols-2">
            {projects.map((p) => (
              <StaggerItem key={p.title} className="group relative overflow-hidden rounded-2xl border bg-card/80 backdrop-blur-sm transition-all duration-300 hover:shadow-solar-lg hover:-translate-y-1">
                <div className="relative h-64 overflow-hidden">
                  <img src={p.image} alt={`${p.title} solar installation`} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" loading="lazy" />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy/80 to-transparent" />
                  <div className="absolute top-4 right-4 flex gap-2">
                    <span className="rounded-full px-3 py-1 text-xs font-semibold" style={{ background: "oklch(0.75 0.16 65 / 90%)", color: "oklch(1 0 0)" }}>{p.kw}</span>
                    <span className="rounded-full px-3 py-1 text-xs font-semibold" style={{ background: "oklch(1 0 0 / 20%)", color: "oklch(1 0 0)", backdropFilter: "blur(8px)" }}>{p.type}</span>
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-bold text-card-foreground">{p.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground flex items-center gap-1.5">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-3.5 w-3.5">
                      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0116 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                    {p.location}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6 gradient-solar">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-bold" style={{ color: "oklch(1 0 0)" }}>Have a Project in Mind?</h2>
          <p className="mt-4 text-lg" style={{ color: "oklch(1 0 0 / 80%)" }}>Let us design the perfect solar solution for your needs.</p>
          <Link to="/contact" className="mt-8 inline-block rounded-xl px-8 py-4 text-sm font-semibold transition-all hover:scale-105" style={{ background: "oklch(1 0 0)", color: "oklch(0.55 0.15 50)" }}>
            Start Your Project
          </Link>
        </div>
      </section>
    </main>
  );
}