import { useEffect, useState } from 'react';
import { useTheme } from '../context/ThemeContext';

export default function AmbientBackground() {
  const { dark } = useTheme();
  const [ratio, setRatio] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e) => {
      const xRatio = ((e.clientX / window.innerWidth) - 0.5) * -22;
      const yRatio = ((e.clientY / window.innerHeight) - 0.5) * -22;
      setRatio({ x: xRatio, y: yRatio });
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  const stroke = dark ? '%232DD4BF' : '%230F766E';
  const gridOpacity = dark ? '0.11' : '0.11';
  const plusOpacity = dark ? '0.18' : '0.16';
  const svgUrl = `url("data:image/svg+xml,%3Csvg width='48' height='48' viewBox='0 0 48 48' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M48 0H0v48' fill='none' stroke='${stroke}' stroke-opacity='${gridOpacity}' stroke-width='0.6'/%3E%3Cpath d='M24 19v10M19 24h10' stroke='${stroke}' stroke-opacity='${plusOpacity}' stroke-width='1.35' stroke-linecap='round'/%3E%3C/svg%3E")`;

  return (
    <div id="ambient-bg" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div
        className="absolute -top-32 -left-24 w-[480px] h-[480px] rounded-full blur-[110px]"
        style={{
          background: dark ? 'radial-gradient(circle, rgba(20,184,166,0.20), transparent 70%)' : 'radial-gradient(circle, rgba(20,184,166,0.24), transparent 70%)',
          transform: `translate3d(${ratio.x}px, ${ratio.y}px, 0)`,
          transition: 'transform 0.18s ease-out'
        }}
      />
      <div
        className="absolute top-1/3 right-[-120px] w-[420px] h-[420px] rounded-full blur-[120px]"
        style={{
          background: dark ? 'radial-gradient(circle, rgba(16,185,129,0.16), transparent 70%)' : 'radial-gradient(circle, rgba(16,185,129,0.18), transparent 70%)',
          transform: `translate3d(${ratio.x * -0.8}px, ${ratio.y * 0.6}px, 0)`,
          transition: 'transform 0.18s ease-out'
        }}
      />
      <div
        className="absolute -bottom-32 left-1/4 w-[460px] h-[460px] rounded-full blur-[125px]"
        style={{
          background: dark ? 'radial-gradient(circle, rgba(56,189,248,0.14), transparent 70%)' : 'radial-gradient(circle, rgba(245,158,11,0.13), transparent 70%)',
          transform: `translate3d(${ratio.x * 0.5}px, ${ratio.y * -0.9}px, 0)`,
          transition: 'transform 0.18s ease-out'
        }}
      />
      <div
        className="absolute -inset-24"
        style={{
          transform: `translate3d(${ratio.x * 0.55}px, ${ratio.y * 0.55}px, 0)`,
          transition: 'transform 0.18s ease-out'
        }}
      >
        <div
          className="w-full h-full clinical-plus-grid"
          style={{
            backgroundImage: svgUrl,
            backgroundSize: '48px 48px'
          }}
        />
      </div>
    </div>
  );
}
