import { useEffect, useState } from 'react';
import { useTheme } from '../context/ThemeContext';

export default function AmbientBackground() {
  const { dark } = useTheme();
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e) => {
      const x = ((e.clientX / window.innerWidth) - 0.5) * -18;
      const y = ((e.clientY / window.innerHeight) - 0.5) * -18;
      setOffset({ x, y });
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  const stroke = dark ? '%232DD4BF' : '%230F766E';
  const opacity = dark ? '0.11' : '0.09';
  const svgUrl = `url("data:image/svg+xml,%3Csvg width='48' height='48' viewBox='0 0 48 48' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M24 18v12M18 24h12' stroke='${stroke}' stroke-opacity='${opacity}' stroke-width='1.5' stroke-linecap='round'/%3E%3C/svg%3E")`;

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div
        className="absolute -top-32 -left-24 w-[480px] h-[480px] rounded-full blur-3xl transition-transform duration-300 ease-out"
        style={{
          background: dark ? 'radial-gradient(circle, rgba(20,184,166,0.18), transparent 70%)' : 'radial-gradient(circle, rgba(20,184,166,0.22), transparent 70%)',
          transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`
        }}
      />
      <div
        className="absolute -bottom-32 -right-24 w-[520px] h-[520px] rounded-full blur-3xl transition-transform duration-300 ease-out"
        style={{
          background: dark ? 'radial-gradient(circle, rgba(15,118,110,0.20), transparent 70%)' : 'radial-gradient(circle, rgba(15,118,110,0.18), transparent 70%)',
          transform: `translate3d(${-offset.x}px, ${-offset.y}px, 0)`
        }}
      />
      <div
        className="absolute -inset-12 clinical-plus-grid transition-transform duration-200 ease-out"
        style={{
          backgroundImage: svgUrl,
          backgroundSize: '48px 48px',
          transform: `translate3d(${offset.x * 0.6}px, ${offset.y * 0.6}px, 0)`
        }}
      />
    </div>
  );
}
