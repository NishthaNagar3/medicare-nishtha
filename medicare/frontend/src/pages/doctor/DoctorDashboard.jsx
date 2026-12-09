import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../api/client';
import { Avatar, Button, Card, ErrorBanner, KpiCard, Skeleton, StatusPill } from '../../components/UI';

export default function DoctorDashboard() {
  const navigate = useNavigate();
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
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Doctor Dashboard</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Overview of today&apos;s patient queue and prescriptions</p>
        </div>
        <Button onClick={() => navigate('/doctor/queue')}>Open Today&apos;s Queue -&gt;</Button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Today's Patients" value={data.todayCount} sub="scheduled" icon="🩺" onClick={() => navigate('/doctor/queue')} />
        <KpiCard label="Completed Today" value={data.completedToday} sub="visits" icon="✓" onClick={() => navigate('/doctor/queue')} />
        <KpiCard label="Pending Today" value={data.pendingToday} sub="waiting" icon="⏳" onClick={() => navigate('/doctor/queue')} />
        <KpiCard label="Prescriptions" value={data.totalPrescriptions} sub="total written" icon="📋" onClick={() => navigate('/doctor/prescriptions')} />
      </div>

      <Card>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Today&apos;s Queue</h2>
          <Link to="/doctor/queue" className="text-xs font-semibold text-[#0F766E] dark:text-[#14B8A6] hover:underline">Manage queue -&gt;</Link>
        </div>
        {!data.queue.length ? (
          <p className="text-sm text-slate-500 py-4">No appointments scheduled for today.</p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {data.queue.map((q) => {
              const hasAllergy = q.allergies && q.allergies.toLowerCase() !== 'none';
              return (
                <div key={q.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Avatar name={q.patient_name} size="sm" variant="blue" />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-slate-900 dark:text-white">{q.slot_time} — {q.patient_name}</span>
                        {hasAllergy && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 text-[10px] font-bold">
                            ⚠ Allergy: {q.allergies}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{q.reason || 'Consultation'}</div>
                    </div>
                  </div>
                  <StatusPill status={q.status} />
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
