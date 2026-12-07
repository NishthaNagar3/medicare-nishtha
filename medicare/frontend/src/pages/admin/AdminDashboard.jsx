import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import api, { apiBase } from '../../api/client';
import { Card, ErrorBanner, KpiCard, Skeleton, StatusPill, useToast } from '../../components/UI';

const COLORS = ['#0F766E', '#14B8A6', '#0F2A3D', '#38BDF8', '#F59E0B', '#64748B'];

export default function AdminDashboard() {
  const { toast } = useToast();
  const [stats, setStats] = useState(null);
  const [chart7d, setChart7d] = useState([]);
  const [dept, setDept] = useState([]);
  const [err, setErr] = useState('');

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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-[#0F2A3D]">Admin Overview</h1>
        <button onClick={exportCsv} className="px-4 py-2 rounded-lg bg-[#0F766E] text-white text-sm font-semibold">
          Export Appointments CSV
        </button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Total Patients" value={stats.totalPatients} icon="👥" />
        <KpiCard label="Total Doctors" value={stats.totalDoctors} icon="🩺" />
        <KpiCard label="Today's Appts" value={stats.todaysAppointments} sub={`Total: ${stats.totalAppointments}`} icon="📅" />
        <KpiCard label="Total Revenue" value={`₹${stats.revenue}`} icon="₹" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-base font-bold text-[#0F2A3D] mb-4">Appointments (Last 7 Days)</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chart7d}>
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#0F766E" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h2 className="text-base font-bold text-[#0F2A3D] mb-4">Patients by Department</h2>
          <div className="h-64 flex items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={dept} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3}>
                  {dept.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-1.5 text-xs shrink-0 pr-2">
              {dept.map((d, i) => (
                <div key={d.name} className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                  <span>{d.name}: <strong>{d.value}</strong></span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card>
          <h2 className="text-sm font-bold text-[#0F2A3D] mb-3">Latest Appointments</h2>
          <div className="divide-y text-xs">
            {stats.latestAppointments.map((a) => (
              <div key={a.id} className="py-2 flex justify-between items-center gap-2">
                <div>
                  <div className="font-semibold">{a.patient_name} → {a.doctor_name}</div>
                  <div className="text-slate-500">{a.appointment_date} {a.slot_time}</div>
                </div>
                <StatusPill status={a.status} />
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h2 className="text-sm font-bold text-[#0F2A3D] mb-3">Low Stock Medicines</h2>
          <div className="divide-y text-xs">
            {stats.lowStockMedicines.map((m) => (
              <div key={m.id} className="py-2 flex justify-between">
                <span>{m.name}</span>
                <span className="font-bold text-red-600">{m.stock} left</span>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h2 className="text-sm font-bold text-[#0F2A3D] mb-3">Recent Registrations</h2>
          <div className="divide-y text-xs">
            {stats.recentRegistrations.map((u) => (
              <div key={u.id} className="py-2 flex justify-between">
                <div>
                  <div className="font-semibold">{u.name}</div>
                  <div className="text-slate-500">{u.email}</div>
                </div>
                <span className="px-2 py-0.5 rounded bg-[#F0FDFA] text-[#0F766E] font-semibold h-fit">{u.role}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
