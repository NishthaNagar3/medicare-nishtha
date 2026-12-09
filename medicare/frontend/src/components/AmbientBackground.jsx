import { useEffect, useState } from 'react';

export default function AmbientBackground() {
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

  return (
    <div id="ambient-bg" className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#EAF4F2] dark:bg-[#061016] transition-colors duration-200">
      <div
        className="absolute -top-32 -left-24 w-[480px] h-[480px] rounded-full blur-[115px] bg-teal-400/20 dark:bg-teal-500/12"
        style={{
          transform: `translate3d(${ratio.x}px, ${ratio.y}px, 0)`,
          transition: 'transform 0.18s ease-out'
        }}
      />
      <div
        className="absolute top-1/3 right-[-120px] w-[420px] h-[420px] rounded-full blur-[115px] bg-emerald-400/16 dark:bg-emerald-500/10"
        style={{
          transform: `translate3d(${ratio.x * -0.8}px, ${ratio.y * 0.6}px, 0)`,
          transition: 'transform 0.18s ease-out'
        }}
      />
      <div
        className="absolute -bottom-32 left-1/4 w-[460px] h-[460px] rounded-full blur-[115px] bg-amber-300/12 dark:bg-cyan-500/9"
        style={{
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
        <svg className="w-full h-full clinical-plus-grid clinical-plus-layer" aria-hidden="true">
          <defs>
            <pattern id="clinical-plus-pattern" width="48" height="48" patternUnits="userSpaceOnUse">
              <path d="M48 0H0v48" fill="none" stroke="currentColor" strokeOpacity="0.11" strokeWidth="0.6" />
              <path d="M24 19v10M19 24h10" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#clinical-plus-pattern)" />
        </svg>
      </div>
    </div>
  );
}
