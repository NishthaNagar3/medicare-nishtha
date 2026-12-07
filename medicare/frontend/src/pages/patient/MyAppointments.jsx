import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { Card, EmptyState, ErrorBanner, Skeleton, StatusPill, useToast } from '../../components/UI';

export default function MyAppointments() {
  const { toast } = useToast();
  const [appts, setAppts] = useState([]);
  const [tab, setTab] = useState('upcoming');
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [resched, setResched] = useState(null);
  const [newDate, setNewDate] = useState('');
  const [slots, setSlots] = useState([]);
  const [newSlot, setNewSlot] = useState('');

  const load = () => {
    setLoading(true);
    setErr('');
    api.get('/appointments', { params: { page: 1 } })
      .then((r) => setAppts(r.data.data || []))
      .catch((e) => setErr(e.response?.data?.message || 'Failed to load appointments'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (!resched || !newDate) return;
    api.get(`/doctors/${resched.doctor_id}/slots`, { params: { date: newDate } })
      .then((r) => setSlots((r.data.slots || []).filter((s) => s.available)))
      .catch(() => setSlots([]));
  }, [resched, newDate]);

  const cancelAppt = async (id) => {
    try {
      await api.put(`/appointments/${id}/cancel`);
      toast('Appointment cancelled');
      load();
    } catch (e) {
      toast(e.response?.data?.message || 'Cancel failed', 'error');
    }
  };

  const submitReschedule = async () => {
    try {
      await api.put(`/appointments/${resched.id}/reschedule`, { appointment_date: newDate, slot_time: newSlot });
      toast('Appointment rescheduled');
      setResched(null);
      load();
    } catch (e) {
      toast(e.response?.data?.message || 'Reschedule failed', 'error');
    }
  };

  const today = new Date().toISOString().slice(0, 10);
  const filtered = appts.filter((a) =>
    tab === 'upcoming'
      ? a.status === 'CONFIRMED' && a.appointment_date >= today
      : a.status !== 'CONFIRMED' || a.appointment_date < today
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-[#0F2A3D]">My Appointments</h1>
        <div className="flex gap-2">
          {['upcoming', 'past'].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold capitalize ${
                tab === t ? 'bg-[#0F766E] text-white' : 'bg-white text-slate-600 border'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {err && <ErrorBanner message={err} onRetry={load} />}
      {loading ? <Skeleton rows={3} /> : !filtered.length ? (
        <EmptyState title={`No ${tab} appointments`} sub="Book a doctor to get started." />
      ) : (
        <div className="space-y-3">
          {filtered.map((a) => (
            <Card key={a.id} className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[#0F2A3D]">#{a.id} • {a.doctor_name}</span>
                  <StatusPill status={a.status} />
                </div>
                <div className="text-xs font-semibold text-[#0F766E] mt-0.5">{a.specialization}</div>
                <div className="text-sm text-slate-600 mt-1">{a.appointment_date} at {a.slot_time} • {a.reason || 'Consultation'}</div>
              </div>
              <div className="flex gap-2">
                {a.prescription_id && (
                  <Link to="/patient/prescriptions" className="px-3 py-1.5 rounded-lg bg-[#F0FDFA] text-[#0F766E] text-xs font-semibold">
                    View Rx
                  </Link>
                )}
                {a.status === 'CONFIRMED' && (
                  <>
                    <button
                      onClick={() => { setResched(a); setNewDate(a.appointment_date); setNewSlot(''); }}
                      className="px-3 py-1.5 rounded-lg border text-xs font-semibold text-[#0F2A3D]"
                    >
                      Reschedule
                    </button>
                    <button
                      onClick={() => cancelAppt(a.id)}
                      className="px-3 py-1.5 rounded-lg bg-red-50 text-red-700 text-xs font-semibold"
                    >
                      Cancel
                    </button>
                  </>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {resched && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md space-y-4">
            <h3 className="text-lg font-bold text-[#0F2A3D]">Reschedule Appointment #{resched.id}</h3>
            <div>
              <label className="block text-xs font-semibold mb-1">New Date</label>
              <input type="date" value={newDate} min={today} onChange={(e) => setNewDate(e.target.value)} className="w-full px-3 py-2 rounded-lg border text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Available Slots</label>
              <div className="grid grid-cols-3 gap-2 max-h-40 overflow-y-auto">
                {slots.map((s) => (
                  <button
                    key={s.time}
                    onClick={() => setNewSlot(s.time)}
                    className={`py-1.5 rounded border text-xs font-semibold ${newSlot === s.time ? 'bg-[#0F766E] text-white' : 'bg-white'}`}
                  >
                    {s.time}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => setResched(null)} className="px-4 py-2 rounded-lg border text-xs font-semibold">Close</button>
              <button disabled={!newSlot} onClick={submitReschedule} className="px-4 py-2 rounded-lg bg-[#0F766E] text-white text-xs font-semibold disabled:opacity-50">
                Save
              </button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
