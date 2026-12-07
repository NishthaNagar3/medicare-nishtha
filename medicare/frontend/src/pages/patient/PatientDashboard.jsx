import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { Card, ErrorBanner, KpiCard, Skeleton, StatusPill } from '../../components/UI';

export default function PatientDashboard() {
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');

  const load = () => {
    setErr('');
    api.get('/dashboard/patient').then((r) => setData(r.data)).catch((e) => setErr(e.response?.data?.message || 'Failed to load dashboard'));
  };

  useEffect(() => { load(); }, []);

  if (err) return <ErrorBanner message={err} onRetry={load} />;
  if (!data) return <Skeleton rows={4} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-[#0F2A3D]">Patient Dashboard</h1>
        <Link to="/patient/doctors" className="px-4 py-2 rounded-lg bg-[#0F766E] text-white text-sm font-semibold">
          Book Appointment
        </Link>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Upcoming Visits" value={data.upcomingCount} icon="📅" />
        <KpiCard label="Active Prescriptions" value={data.activePrescriptions} icon="💊" />
        <KpiCard label="Lab Reports Ready" value={data.labsReady} icon="🧪" />
        <KpiCard label="Medicine Spend (Mo)" value={`₹${data.medicineSpendMonth}`} icon="₹" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-[#0F2A3D]">Next Appointment</h2>
            <Link to="/patient/appointments" className="text-xs font-semibold text-[#0F766E] hover:underline">View all</Link>
          </div>
          {data.nextAppointment ? (
            <div className="p-4 rounded-xl bg-[#F0FDFA] border border-teal-100 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#0F2A3D]">{data.nextAppointment.doctor_name}</span>
                <StatusPill status={data.nextAppointment.status} />
              </div>
              <div className="text-xs font-semibold text-[#0F766E]">{data.nextAppointment.specialization}</div>
              <div className="text-sm text-slate-700">
                {data.nextAppointment.appointment_date} at <span className="font-semibold">{data.nextAppointment.slot_time}</span>
              </div>
              <div className="text-xs text-slate-500">Reason: {data.nextAppointment.reason || 'Consultation'}</div>
            </div>
          ) : (
            <p className="text-sm text-slate-500 py-6">No upcoming appointments scheduled.</p>
          )}
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-[#0F2A3D]">Recent Visits</h2>
            <Link to="/patient/prescriptions" className="text-xs font-semibold text-[#0F766E] hover:underline">Prescriptions</Link>
          </div>
          {data.recentVisits.length ? (
            <div className="divide-y divide-slate-100">
              {data.recentVisits.map((v) => (
                <div key={v.id} className="py-3 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-[#0F2A3D]">{v.doctor_name}</div>
                    <div className="text-xs text-slate-500">{v.specialization} • {v.appointment_date} {v.slot_time}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusPill status={v.status} />
                    {v.prescription_id && (
                      <Link to="/patient/prescriptions" className="text-xs font-semibold text-[#0F766E]">Rx</Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 py-6">No past visits yet.</p>
          )}
        </Card>
      </div>
    </div>
  );
}
