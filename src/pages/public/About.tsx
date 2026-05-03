import { useEffect, useState } from "react";
import { Stagger, StaggerItem, Reveal } from "../../components/common/Reveal";
import teamImage from "../../assets/solar-team.jpg";

export default function AboutPage() {

  const [motes] = useState(() =>
    Array.from({ length: 16 }, (_, i) => ({
      id: i,
      size: Math.random() * 5 + 2,
      left: Math.random() * 100,
      dur: Math.random() * 16 + 12,
      delay: -Math.random() * 22,
      drift: (Math.random() - 0.5) * 50,
    }))
  );

  useEffect(() => {
    const style = document.createElement("style");
    style.innerHTML = `
      @keyframes about-wave {
        0%   { transform: translateX(-100%) scaleY(1); opacity: 0.06; }
        50%  { scaleY(1.04); opacity: 0.1; }
        100% { transform: translateX(100%) scaleY(1); opacity: 0.06; }
      }
      @keyframes about-leaf {
        0%, 100% { transform: translateY(0px) rotate(0deg) scale(1); opacity: 0.07; }
        33%       { transform: translateY(-14px) rotate(6deg) scale(1.04); opacity: 0.12; }
        66%       { transform: translateY(8px) rotate(-4deg) scale(0.97); opacity: 0.08; }
      }
      @keyframes about-orb {
        0%, 100% { transform: scale(1) translateY(0px); opacity: 0.14; }
        50%       { transform: scale(1.07) translateY(-10px); opacity: 0.22; }
      }
      @keyframes about-mote {
        0%   { transform: translateY(0px) translateX(0px); opacity: 0; }
        10%  { opacity: 0.7; }
        90%  { opacity: 0.3; }
        100% { transform: translateY(-85vh) translateX(var(--mdrift)); opacity: 0; }
      }
      @keyframes about-spin-slow {
        from { transform: rotate(0deg); }
        to   { transform: rotate(360deg); }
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
          radial-gradient(ellipse 60% 50% at 100% 0%,   rgba(120,200,80,0.1)  0%, transparent 60%),
          radial-gradient(ellipse 55% 45% at 0%   100%, rgba(251,176,52,0.11) 0%, transparent 58%),
          radial-gradient(ellipse 45% 40% at 50%  50%,  rgba(180,220,100,0.05) 0%, transparent 55%),
          linear-gradient(150deg, #f6f9f2 0%, #f9f7f0 40%, #f4f8f0 70%, #faf8f3 100%)
        `
      }}>

        {/* Flowing wave lines — horizontal energy currents */}
        {[
          { top: '18%',  height: '1.5px', dur: '18s', delay: '0s',   color: 'rgba(100,180,60,0.22)' },
          { top: '35%',  height: '2px',   dur: '22s', delay: '-6s',  color: 'rgba(251,176,52,0.2)' },
          { top: '52%',  height: '1.5px', dur: '19s', delay: '-11s', color: 'rgba(120,190,70,0.18)' },
          { top: '70%',  height: '1px',   dur: '25s', delay: '-4s',  color: 'rgba(251,140,20,0.15)' },
          { top: '85%',  height: '1.5px', dur: '20s', delay: '-15s', color: 'rgba(100,180,60,0.16)' },
        ].map((w, i) => (
          <div key={i} style={{
            position: 'absolute',
            top: w.top, left: 0,
            width: '100%', height: w.height,
            background: `linear-gradient(90deg, transparent 0%, ${w.color} 20%, ${w.color} 80%, transparent 100%)`,
            animation: `about-wave ${w.dur} linear infinite ${w.delay}`,
          }} />
        ))}

        {/* Dot grid — fine */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: `radial-gradient(circle, rgba(100,160,60,0.12) 1px, transparent 1px)`,
          backgroundSize: '36px 36px',
          opacity: 0.8,
        }} />

        {/* Large green orb — top right */}
        <div style={{
          position: 'absolute',
          width: 380, height: 380,
          top: -80, right: -80,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(100,200,70,0.18) 0%, rgba(120,190,60,0.06) 50%, transparent 75%)',
          filter: 'blur(2px)',
          animation: 'about-orb 10s ease-in-out infinite 0s',
        }} />

        {/* Gold orb — bottom left */}
        <div style={{
          position: 'absolute',
          width: 320, height: 320,
          bottom: -60, left: -60,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(251,176,52,0.2) 0%, rgba(251,140,20,0.06) 50%, transparent 75%)',
          filter: 'blur(2px)',
          animation: 'about-orb 13s ease-in-out infinite -5s',
        }} />

        {/* Mid green orb */}
        <div style={{
          position: 'absolute',
          width: 220, height: 220,
          top: '42%', left: '42%',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(140,210,80,0.1) 0%, transparent 70%)',
          filter: 'blur(3px)',
          animation: 'about-orb 16s ease-in-out infinite -8s',
        }} />

        {/* Rotating sustainability circle — top left */}
        <div style={{
          position: 'absolute',
          width: 260, height: 260,
          top: '8%', left: '5%',
          opacity: 0.055,
          animation: 'about-spin-slow 60s linear infinite',
        }}>
          <svg viewBox="0 0 260 260" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="130" cy="130" r="120" stroke="#4a9e30" strokeWidth="1.5" strokeDasharray="8 6"/>
            <circle cx="130" cy="130" r="90"  stroke="#e8920a" strokeWidth="1"   strokeDasharray="4 8"/>
            <circle cx="130" cy="130" r="60"  stroke="#4a9e30" strokeWidth="1.5" strokeDasharray="6 4"/>
            <circle cx="130" cy="130" r="30"  stroke="#e8920a" strokeWidth="1"   strokeDasharray="3 5"/>
            {[0, 60, 120, 180, 240, 300].map(angle => (
              <line key={angle}
                x1="130" y1="10"
                x2="130" y2="250"
                stroke="#4a9e30" strokeWidth="0.6" strokeOpacity="0.6"
                transform={`rotate(${angle} 130 130)`}
              />
            ))}
          </svg>
        </div>

        {/* Leaf silhouette shapes */}
        {[
          { w: 90,  h: 110, top: '15%', right: '8%',  delay: '0s',  dur: '12s' },
          { w: 65,  h: 80,  top: '65%', left: '6%',   delay: '-5s', dur: '14s' },
          { w: 50,  h: 65,  top: '40%', right: '12%', delay: '-9s', dur: '10s' },
        ].map((l, i) => (
          <div key={i} style={{
            position: 'absolute',
            width: l.w, height: l.h,
            top: l.top, left: (l as any).left, right: (l as any).right,
            opacity: 0.07,
            animation: `about-leaf ${l.dur} ease-in-out infinite ${l.delay}`,
          }}>
            <svg viewBox="0 0 90 110" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M45 5 C70 5, 88 30, 85 60 C82 85, 60 105, 45 105 C30 105, 8 85, 5 60 C2 30, 20 5, 45 5Z"
                fill="#4a9e30" stroke="#3a8020" strokeWidth="2"/>
              <line x1="45" y1="10" x2="45" y2="100" stroke="#3a8020" strokeWidth="1.5"/>
              {[25, 40, 55, 70, 85].map(y => (
                <line key={y} x1="45" y1={y} x2={y < 55 ? 75 : 65} y2={y - 8} stroke="#3a8020" strokeWidth="1" opacity="0.7"/>
              ))}
              {[25, 40, 55, 70, 85].map(y => (
                <line key={`l${y}`} x1="45" y1={y} x2={y < 55 ? 15 : 25} y2={y - 8} stroke="#3a8020" strokeWidth="1" opacity="0.7"/>
              ))}
            </svg>
          </div>
        ))}

        {/* Rising motes */}
        {motes.map(m => (
          <div key={m.id} style={{
            position: 'absolute',
            width: m.size, height: m.size,
            left: `${m.left}%`,
            bottom: '-8px',
            borderRadius: '50%',
            background: m.id % 2 === 0
              ? 'rgba(100,190,60,0.65)'
              : 'rgba(251,176,52,0.6)',
            boxShadow: m.id % 2 === 0
              ? '0 0 5px rgba(80,180,40,0.4)'
              : '0 0 5px rgba(251,176,52,0.4)',
            ['--mdrift' as any]: `${m.drift}px`,
            animation: `about-mote ${m.dur}s linear infinite ${m.delay}s`,
          }} />
        ))}
      </div>

      {/* ── HERO SECTION ── */}
      <section className="py-20 px-6">
        <div className="mx-auto max-w-6xl">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <Reveal direction="right">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">About Us</span>
              <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-5xl text-foreground">
                Building a Sustainable Future with Solar Energy
              </h1>
              <p className="mt-6 text-base leading-relaxed text-muted-foreground">
                Ratandeep Traders and its business associates is a trusted solar solutions provider known for delivering reliable and high-performance solar installations across North India. With a strong and consistent presence in Punjab, Rajasthan, and Haryana, we handle residential, agricultural, and commercial solar projects with complete end-to-end EPC capabilities.
              </p>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                For large-scale industrial and commercial requirements, we also operate pan-India, undertaking installations of 150 kW and above. We have earned a solid reputation for precise system design, practical on-site execution, and dependable long-term performance.
              </p>
            </Reveal>
            <Reveal direction="left" delay={0.15} className="relative">
              <img src={teamImage} alt="Ratandeep Traders solar team at work" className="rounded-2xl shadow-2xl" width={1280} height={720} loading="lazy" />
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── VALUES ── */}
      <section className="py-20 px-6 bg-muted/40 backdrop-blur-sm">
        <div className="mx-auto max-w-6xl">
          <Reveal className="text-center mb-16">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Our Values</span>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground">What Drives Us</h2>
          </Reveal>
          <Stagger className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: "🤝", title: "Integrity",       desc: "Transparent dealings and honest business practices in every project." },
              { icon: "👥", title: "Customer Focus",  desc: "Solutions tailored to each client's unique requirements and budget." },
              { icon: "💡", title: "Innovation",      desc: "Adopting the latest solar technologies for maximum efficiency." },
              { icon: "✅", title: "Quality",         desc: "Only Tier-1 components and certified installation practices." },
            ].map((v) => (
              <StaggerItem key={v.title} className="rounded-2xl border bg-card/80 backdrop-blur-sm p-8 text-center transition-all duration-300 hover:shadow-solar hover:-translate-y-1">
                <span className="text-4xl">{v.icon}</span>
                <h3 className="mt-4 font-bold text-card-foreground">{v.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{v.desc}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* ── FUTURE GOALS ── */}
      <section className="py-20 px-6">
        <div className="mx-auto max-w-4xl">
          <Reveal className="text-center mb-12">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Future Goals</span>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground">Our Vision Ahead</h2>
          </Reveal>
          <Stagger className="space-y-6" stagger={0.1}>
            {[
              { title: "Strengthen Scale of Operations",  desc: "Expanding project capacity across residential, commercial, and industrial sectors." },
              { title: "Enhance Performance Standards",   desc: "Refining installation quality, safety practices, and long-term system efficiency." },
              { title: "Broaden Market Presence",         desc: "Increasing our active regions to deliver solar expertise to more communities." },
              { title: "Sustainable Energy Impact",       desc: "Ensuring each project delivers maximum lifetime value and reduced carbon impact." },
            ].map((goal, i) => (
              <StaggerItem key={goal.title} direction="right" className="flex gap-6 rounded-2xl border bg-card/80 backdrop-blur-sm p-6 transition-all duration-300 hover:shadow-solar">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl gradient-solar text-lg font-bold" style={{ color: "oklch(1 0 0)" }}>
                  {i + 1}
                </div>
                <div>
                  <h3 className="font-bold text-card-foreground">{goal.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{goal.desc}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>
    </main>
  );
}