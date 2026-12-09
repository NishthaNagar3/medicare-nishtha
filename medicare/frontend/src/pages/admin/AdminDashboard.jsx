import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { apiBase } from '../../api/client';
import { Button, Card, DataTable, ErrorBanner, KpiCard, Skeleton, StatusPill, useToast } from '../../components/UI';

const COLORS = ['#0F766E', '#14B8A6', '#0F2A3D', '#38BDF8', '#F59E0B', '#64748B'];

function buildSmoothPath(pts) {
  if (!pts.length) return '';
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

function polarToXY(cx, cy, r, deg) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function donutSlicePath(cx, cy, rOut, rIn, startAngle, endAngle) {
  const span = endAngle - startAngle;
  if (span >= 359.9) {
    return `M ${cx} ${cy - rOut} A ${rOut} ${rOut} 0 1 1 ${cx - 0.01} ${cy - rOut} Z M ${cx} ${cy - rIn} A ${rIn} ${rIn} 0 1 0 ${cx - 0.01} ${cy - rIn} Z`;
  }
  const p1 = polarToXY(cx, cy, rOut, startAngle);
  const p2 = polarToXY(cx, cy, rOut, endAngle);
  const p3 = polarToXY(cx, cy, rIn, endAngle);
  const p4 = polarToXY(cx, cy, rIn, startAngle);
  const large = span > 180 ? 1 : 0;
  return `M ${p1.x} ${p1.y} A ${rOut} ${rOut} 0 ${large} 1 ${p2.x} ${p2.y} L ${p3.x} ${p3.y} A ${rIn} ${rIn} 0 ${large} 0 ${p4.x} ${p4.y} Z`;
}

export default function AdminDashboard() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [chart7d, setChart7d] = useState([]);
  const [dept, setDept] = useState([]);
  const [err, setErr] = useState('');
  const [hoverIdx, setHoverIdx] = useState(null);
  const [hoverSlice, setHoverSlice] = useState(null);

  const load = () => {
    setErr('');
    Promise.all([
      api.get('/admin/stats'),
      api.get('/admin/appointments-7d'),
      api.get('/admin/patients-by-department')
    ])
      .then(([s, c, d]) => { setStats(s.data); setChart7d(c.data); setDept(d.data); })
      .catch((e) => setErr(e.response?.data?.message || 'Failed to load admin overview'));
  };

  useEffect(() => { load(); }, []);

  const exportCsv = async () => {
    try {
      const token = localStorage.getItem('medicare_token');
      const res = await fetch(`${apiBase}/admin/export/appointments.csv`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'appointments.csv';
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast('CSV export failed', 'error');
    }
  };

  if (err) return <ErrorBanner message={err} onRetry={load} />;
  if (!stats) return <Skeleton rows={5} />;

  const W = 520;
  const H = 210;
  const PAD_X = 36;
  const PAD_Y = 24;
  const maxVal = Math.max(4, ...chart7d.map((d) => d.count));
  const pts = chart7d.map((d, i) => ({
    ...d,
    x: chart7d.length > 1 ? PAD_X + (i * (W - PAD_X * 2)) / (chart7d.length - 1) : W / 2,
    y: H - PAD_Y - ((d.count / maxVal) * (H - PAD_Y * 2))
  }));
  const linePath = buildSmoothPath(pts);
  const areaPath = pts.length ? `${linePath} L ${pts[pts.length - 1].x} ${H - PAD_Y} L ${pts[0].x} ${H - PAD_Y} Z` : '';

  const hoveredPt = hoverIdx !== null ? pts[hoverIdx] : null;
  const clinicalNote = (cnt) => (cnt >= 4 ? 'Peak clinic volume' : cnt >= 2 ? 'Steady outpatient flow' : 'Low / off-peak day');

  const totalDeptPatients = dept.reduce((s, d) => s + d.value, 0);
  let cursorAngle = 0;
  const slices = dept.map((d, i) => {
    const pct = totalDeptPatients ? (d.value / totalDeptPatients) * 100 : 0;
    const angle = totalDeptPatients ? (d.value / totalDeptPatients) * 360 : 0;
    const startAngle = cursorAngle;
    const endAngle = cursorAngle + angle;
    const midAngle = startAngle + angle / 2;
    cursorAngle = endAngle;
    const rad = ((midAngle - 90) * Math.PI) / 180;
    return {
      ...d,
      idx: i,
      color: COLORS[i % COLORS.length],
      pct: Math.round(pct),
      startAngle,
      endAngle,
      dx: Math.cos(rad) * 8,
      dy: Math.sin(rad) * 8
    };
  });

  const activeSlice = hoverSlice !== null ? slices[hoverSlice] : null;

  const apptCols = [
    { key: 'patient_name', label: 'Patient', render: (r) => <span className="font-semibold text-slate-900 dark:text-white">{r.patient_name}</span> },
    { key: 'doctor_name', label: 'Doctor' },
    { key: 'slot_time', label: 'Time', render: (r) => `${r.appointment_date} ${r.slot_time}` },
    { key: 'status', label: 'Status', render: (r) => <StatusPill status={r.status} textOnly /> }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Admin Overview</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Hospital performance at a glance</p>
        </div>
        <Button variant="secondary" onClick={exportCsv}>Export Report (CSV)</Button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Total Patients" value={stats.totalPatients} sub={`+${stats.newPatientsWeek} this week`} subColor="text-emerald-600 dark:text-emerald-400" icon="👥" onClick={() => navigate('/admin/patients')} />
        <KpiCard label="Doctors" value={stats.totalDoctors} sub={`${stats.departmentsCount} departments`} subColor="text-emerald-600 dark:text-emerald-400" icon="🩺" onClick={() => navigate('/admin/doctors')} />
        <KpiCard label="Appointments" value={stats.totalAppointments} sub={`today: ${stats.todaysAppointments}`} subColor="text-emerald-600 dark:text-emerald-400" icon="📅" onClick={() => navigate('/admin/appointments')} />
        <KpiCard label="Revenue" value={`₹${stats.revenue}`} sub={`₹${stats.revenueMonth} this month`} subColor="text-emerald-600 dark:text-emerald-400" icon="₹" onClick={() => navigate('/admin/appointments')} />
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        <Card lift className="lg:col-span-3 relative">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Appointments — Last 7 Days</h2>
            {hoveredPt && (
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#F0FDFA] dark:bg-teal-500/20 text-[#0F766E] dark:text-[#14B8A6]">
                {hoveredPt.fullDate || hoveredPt.date}: {hoveredPt.count} visits
              </span>
            )}
          </div>
          <div className="relative">
            <svg
              viewBox={`0 0 ${W} ${H}`}
              className="w-full h-56 overflow-visible select-none"
              onMouseLeave={() => setHoverIdx(null)}
              onMouseMove={(e) => {
                if (!pts.length) return;
                const rect = e.currentTarget.getBoundingClientRect();
                const relX = ((e.clientX - rect.left) / rect.width) * W;
                let best = 0;
                let bestDist = Infinity;
                pts.forEach((p, idx) => {
                  const d = Math.abs(p.x - relX);
                  if (d < bestDist) { bestDist = d; best = idx; }
                });
                setHoverIdx(best);
              }}
            >
              <defs>
                <linearGradient id="apptAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#14B8A6" stopOpacity="0.34" />
                  <stop offset="100%" stopColor="#0F766E" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {[0, 0.5, 1].map((f, i) => {
                const y = H - PAD_Y - f * (H - PAD_Y * 2);
                return <line key={i} x1={PAD_X} y1={y} x2={W - PAD_X} y2={y} stroke="currentColor" className="text-slate-200 dark:text-slate-700/60" strokeDasharray="3 3" />;
              })}

              {areaPath && <path d={areaPath} fill="url(#apptAreaGrad)" />}
              {linePath && (
                <path
                  d={linePath}
                  fill="none"
                  stroke="#0F766E"
                  className="dark:stroke-[#14B8A6] animate-line-draw"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              )}

              {hoveredPt && (
                <line
                  x1={hoveredPt.x}
                  y1={PAD_Y - 6}
                  x2={hoveredPt.x}
                  y2={H - PAD_Y}
                  stroke="#14B8A6"
                  strokeWidth="1.5"
                  strokeDasharray="4 3"
                />
              )}

              {pts.map((p, idx) => {
                const isHover = hoverIdx === idx;
                return (
                  <g key={p.date}>
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={isHover ? 7 : 4.5}
                      fill={isHover ? '#F59E0B' : '#0F766E'}
                      stroke="#FFFFFF"
                      strokeWidth="2"
                      className="transition-all duration-150"
                    />
                    <text x={p.x} y={H - 5} textAnchor="middle" className="text-[10px] fill-slate-500 dark:fill-slate-400 font-medium">
                      {p.dayLabel || p.date}
                    </text>
                  </g>
                );
              })}
            </svg>

            {hoveredPt && (
              <div
                className="bg-slate-900 text-white border border-teal-400/30 shadow-xl absolute top-2 right-2 px-3 py-2 rounded-xl text-xs pointer-events-none"
                style={{ minWidth: '170px' }}
              >
                <div className="font-bold">{hoveredPt.fullDate || hoveredPt.date} ({hoveredPt.dayLabel})</div>
                <div className="text-[#5EEAD4] font-bold">{hoveredPt.count} appointment(s)</div>
                <div className="text-[11px] text-slate-300">{clinicalNote(hoveredPt.count)}</div>
              </div>
            )}
          </div>
        </Card>

        <Card lift className="lg:col-span-2 relative flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Patients by Department</h2>
            {activeSlice && (
              <span className="px-2.5 py-1 rounded-full bg-[#0F766E] text-white text-[11px] font-bold shadow-sm">
                {activeSlice.name}: {activeSlice.value} ({activeSlice.pct}%)
              </span>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 my-auto">
            <div className="relative w-48 h-48 shrink-0">
              <svg viewBox="0 0 220 220" className="w-full h-full overflow-visible">
                {slices.map((s) => {
                  const active = hoverSlice === s.idx;
                  return (
                    <path
                      key={s.name}
                      d={donutSlicePath(110, 110, 82, 52, s.startAngle, s.endAngle)}
                      fill={s.color}
                      onMouseEnter={() => setHoverSlice(s.idx)}
                      onMouseLeave={() => setHoverSlice(null)}
                      style={{
                        transformOrigin: '110px 110px',
                        transform: active ? `translate(${s.dx}px, ${s.dy}px) scale(1.04)` : 'translate(0px, 0px) scale(1)',
                        filter: active ? 'drop-shadow(0 6px 10px rgba(15,118,110,0.35))' : 'none',
                        transition: 'transform 0.2s ease, filter 0.2s ease',
                        cursor: 'pointer'
                      }}
                    />
                  );
                })}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-6">
                <span className="text-xl font-bold text-slate-900 dark:text-white">{activeSlice ? activeSlice.value : totalDeptPatients}</span>
                <span className="text-[11px] font-semibold text-[#0F766E] dark:text-[#14B8A6] truncate max-w-[92px]">
                  {activeSlice ? activeSlice.name : 'Total'}
                </span>
                {activeSlice && <span className="text-[10px] text-slate-400">{activeSlice.pct}%</span>}
              </div>
            </div>

            <div className="space-y-1.5 text-xs w-full">
              {slices.map((s) => (
                <button
                  key={s.name}
                  type="button"
                  onMouseEnter={() => setHoverSlice(s.idx)}
                  onMouseLeave={() => setHoverSlice(null)}
                  className={`w-full flex items-center justify-between gap-2 px-2 py-1 rounded-lg transition text-left ${
                    hoverSlice === s.idx ? 'bg-[#F0FDFA] dark:bg-teal-950/40 font-bold' : ''
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: s.color }} />
                    <span className="truncate">{s.name}</span>
                  </span>
                  <span className="font-semibold">{s.pct}%</span>
                </button>
              ))}
            </div>
          </div>
        </Card>
      </div>

      <Card>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Latest Appointments</h2>
          <Link to="/admin/appointments" className="text-xs font-semibold text-[#0F766E] dark:text-[#14B8A6] hover:underline">View all -&gt;</Link>
        </div>
        <DataTable columns={apptCols} rows={stats.latestAppointments} emptyTitle="No appointments yet" />
      </Card>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card lift>
          <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Low Stock Medicines</h2>
          <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            {stats.lowStockMedicines.map((m) => (
              <div key={m.id} className="py-2.5 flex justify-between">
                <span className="font-medium">{m.name}</span>
                <span className="font-bold text-red-600">{m.stock} left</span>
              </div>
            ))}
          </div>
        </Card>

        <Card lift>
          <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Recent Registrations</h2>
          <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            {stats.recentRegistrations.map((u) => (
              <div key={u.id} className="py-2.5 flex justify-between items-center">
                <div>
                  <div className="font-semibold">{u.name}</div>
                  <div className="text-slate-500">{u.email}</div>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-[#F0FDFA] dark:bg-teal-500/20 text-[#0F766E] dark:text-[#14B8A6] font-semibold">{u.role}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
