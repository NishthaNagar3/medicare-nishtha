import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { Card, ErrorBanner, KpiCard, Skeleton, StatusPill } from '../../components/UI';

export default function DoctorDashboard() {
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');

  const load = () => {
    setErr('');
    api.get('/dashboard/doctor').then((r) => setData(r.data)).catch((e) => setErr(e.response?.data?.message || 'Failed to load dashboard'));
  };

  useEffect(() => { load(); }, []);

  if (err) return <ErrorBanner message={err} onRetry={load} />;
  if (!data) return <Skeleton rows={4} />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[#0F2A3D]">Doctor Dashboard</h1>
        <Link to="/doctor/queue" className="px-4 py-2 rounded-lg bg-[#0F766E] text-white text-sm font-semibold">
          Open Today's Queue
        </Link>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Today's Patients" value={data.todayCount} icon="🩺" />
        <KpiCard label="Completed Today" value={data.completedToday} icon="✓" />
        <KpiCard label="Pending Today" value={data.pendingToday} icon="⏳" />
        <KpiCard label="Total Rx Written" value={data.totalPrescriptions} icon="📋" />
      </div>

      <Card>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold text-[#0F2A3D]">Today's Queue</h2>
          <Link to="/doctor/queue" className="text-xs font-semibold text-[#0F766E] hover:underline">Manage queue</Link>
        </div>
        {!data.queue.length ? (
          <p className="text-sm text-slate-500 py-4">No appointments scheduled for today.</p>
        ) : (
          <div className="divide-y">
            {data.queue.map((q) => (
              <div key={q.id} className="py-3 flex items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-semibold text-[#0F2A3D]">{q.slot_time} — {q.patient_name}</div>
                  <div className="text-xs text-slate-500">{q.reason || 'Consultation'} • Allergies: {q.allergies || 'None'}</div>
                </div>
                <StatusPill status={q.status} />
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
