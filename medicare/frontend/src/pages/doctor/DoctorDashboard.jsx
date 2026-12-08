import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { Avatar, Card, ErrorBanner, KpiCard, Skeleton, StatusPill } from '../../components/UI';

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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Doctor Dashboard</h1>
          <p className="text-sm text-slate-500">Overview of today&apos;s patient queue and prescriptions</p>
        </div>
        <Link to="/doctor/queue" className="px-4 py-2 rounded-lg bg-[#0F766E] hover:bg-[#0d655e] text-white text-xs font-semibold">
          Open Today&apos;s Queue -&gt;
        </Link>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Today's Patients" value={data.todayCount} sub="scheduled" icon="🩺" />
        <KpiCard label="Completed Today" value={data.completedToday} sub="visits" icon="✓" />
        <KpiCard label="Pending Today" value={data.pendingToday} sub="waiting" icon="⏳" />
        <KpiCard label="Prescriptions" value={data.totalPrescriptions} sub="total written" icon="📋" />
      </div>

      <Card>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold text-slate-800">Today&apos;s Queue</h2>
          <Link to="/doctor/queue" className="text-xs font-semibold text-[#0F766E] hover:underline">Manage queue -&gt;</Link>
        </div>
        {!data.queue.length ? (
          <p className="text-sm text-slate-500 py-4">No appointments scheduled for today.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {data.queue.map((q) => (
              <div key={q.id} className="py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Avatar name={q.patient_name} size="sm" variant="blue" />
                  <div>
                    <div className="text-sm font-semibold text-slate-800">{q.slot_time} — {q.patient_name}</div>
                    <div className="text-xs text-slate-500">{q.reason || 'Consultation'} • Allergies: {q.allergies || 'None'}</div>
                  </div>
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
