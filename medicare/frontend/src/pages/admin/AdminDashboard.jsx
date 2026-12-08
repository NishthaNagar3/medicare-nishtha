import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LabelList } from 'recharts';
import api, { apiBase } from '../../api/client';
import { Button, Card, DataTable, ErrorBanner, KpiCard, Skeleton, StatusPill, useToast } from '../../components/UI';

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

  const maxBar = Math.max(0, ...chart7d.map((d) => d.count));
  const totalDeptPatients = dept.reduce((s, d) => s + d.value, 0);

  const apptCols = [
    { key: 'patient_name', label: 'Patient', render: (r) => <span className="font-semibold text-slate-800">{r.patient_name}</span> },
    { key: 'doctor_name', label: 'Doctor' },
    { key: 'slot_time', label: 'Time', render: (r) => `${r.appointment_date} ${r.slot_time}` },
    { key: 'status', label: 'Status', render: (r) => <StatusPill status={r.status} textOnly /> }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Admin Overview</h1>
          <p className="text-sm text-slate-500">Hospital performance at a glance</p>
        </div>
        <Button variant="secondary" onClick={exportCsv}>Export Report (CSV)</Button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Total Patients" value={stats.totalPatients} sub={`+${stats.newPatientsWeek} this week`} subColor="text-emerald-600" icon="👥" />
        <KpiCard label="Doctors" value={stats.totalDoctors} sub={`${stats.departmentsCount} departments`} subColor="text-emerald-600" icon="🩺" />
        <KpiCard label="Appointments" value={stats.totalAppointments} sub={`today: ${stats.todaysAppointments}`} subColor="text-emerald-600" icon="📅" />
        <KpiCard label="Revenue" value={`₹${stats.revenue}`} sub={`₹${stats.revenueMonth} this month`} subColor="text-emerald-600" icon="₹" />
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        <Card className="lg:col-span-3">
          <h2 className="text-base font-bold text-slate-800 mb-4">Appointments — Last 7 Days</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chart7d} margin={{ top: 18, right: 10, left: -10, bottom: 0 }}>
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {chart7d.map((entry, idx) => (
                    <Cell key={idx} fill={entry.count === maxBar && maxBar > 0 ? '#F59E0B' : '#0F766E'} />
                  ))}
                  <LabelList dataKey="count" position="top" style={{ fontSize: 11, fill: '#334155', fontWeight: 600 }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <h2 className="text-base font-bold text-slate-800 mb-4">Patients by Department</h2>
          <div className="h-64 flex flex-col sm:flex-row items-center gap-2">
            <div className="relative w-full h-48 sm:h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={dept} dataKey="value" nameKey="name" innerRadius={50} outerRadius={78} paddingAngle={3}>
                    {dept.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-lg font-bold text-slate-800">{totalDeptPatients}</span>
                <span className="text-[10px] text-slate-400">total</span>
              </div>
            </div>
            <div className="space-y-1.5 text-xs shrink-0">
              {dept.map((d, i) => {
                const pct = totalDeptPatients ? Math.round((d.value / totalDeptPatients) * 100) : 0;
                return (
                  <div key={d.name} className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
                    <span className="text-slate-600">{d.name} <strong className="text-slate-800">{pct}%</strong></span>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>
      </div>

      <Card>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold text-slate-800">Latest Appointments</h2>
          <Link to="/admin/appointments" className="text-xs font-semibold text-[#0F766E] hover:underline">View all -&gt;</Link>
        </div>
        <DataTable columns={apptCols} rows={stats.latestAppointments} emptyTitle="No appointments yet" />
      </Card>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-sm font-bold text-slate-800 mb-3">Low Stock Medicines</h2>
          <div className="divide-y divide-slate-100 text-xs">
            {stats.lowStockMedicines.map((m) => (
              <div key={m.id} className="py-2.5 flex justify-between">
                <span className="font-medium text-slate-700">{m.name}</span>
                <span className="font-bold text-red-600">{m.stock} left</span>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h2 className="text-sm font-bold text-slate-800 mb-3">Recent Registrations</h2>
          <div className="divide-y divide-slate-100 text-xs">
            {stats.recentRegistrations.map((u) => (
              <div key={u.id} className="py-2.5 flex justify-between items-center">
                <div>
                  <div className="font-semibold text-slate-800">{u.name}</div>
                  <div className="text-slate-500">{u.email}</div>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-[#F0FDFA] text-[#0F766E] font-semibold">{u.role}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
