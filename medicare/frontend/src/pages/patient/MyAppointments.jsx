import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { Avatar, Button, Card, EmptyState, ErrorBanner, Modal, Skeleton, StatusPill, useToast } from '../../components/UI';

export default function MyAppointments() {
  const { toast } = useToast();
  const [appts, setAppts] = useState([]);
  const [tab, setTab] = useState('upcoming');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [resched, setResched] = useState(null);
  const [newDate, setNewDate] = useState('');
  const [slots, setSlots] = useState([]);
  const [newSlot, setNewSlot] = useState('');

  const load = () => {
    setLoading(true);
    setErr('');
    api.get('/appointments', { params: { search, page: 1 } })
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
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">My Appointments</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Manage upcoming visits, reschedules, and past consultations</p>
        </div>
        <div className="flex gap-2">
          {['upcoming', 'past'].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold capitalize transition ${
                tab === t
                  ? 'bg-[#0F766E] dark:bg-[#14B8A6] text-white dark:text-slate-950'
                  : 'glass-card text-slate-600 dark:text-slate-300'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <Card>
        <form onSubmit={(e) => { e.preventDefault(); load(); }} className="flex gap-2">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by doctor, specialization, or reason..."
            className="flex-1 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-teal-400/20 bg-white/85 dark:bg-[#08161E]/85 text-sm"
          />
          <Button type="submit">Search</Button>
        </form>
      </Card>

      {err && <ErrorBanner message={err} onRetry={load} />}
      {loading ? <Skeleton rows={3} /> : !filtered.length ? (
        <EmptyState icon="📅" title={`No ${tab} appointments`} sub="Book a doctor to get started." />
      ) : (
        <div className="space-y-3">
          {filtered.map((a) => (
            <Card key={a.id} lift className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <Avatar name={a.doctor_name} />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 dark:text-white">#{a.id} • {a.doctor_name}</span>
                    <StatusPill status={a.status} />
                  </div>
                  <div className="text-xs font-semibold text-[#0F766E] dark:text-[#14B8A6] mt-0.5">{a.specialization}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{a.appointment_date} at {a.slot_time} • {a.reason || 'Consultation'}</div>
                </div>
              </div>
              <div className="flex gap-2">
                {a.prescription_id && (
                  <Link to="/patient/prescriptions" className="px-3.5 py-2 rounded-lg bg-[#F0FDFA] dark:bg-teal-500/20 text-[#0F766E] dark:text-[#14B8A6] text-xs font-semibold">
                    View Rx
                  </Link>
                )}
                {a.status === 'CONFIRMED' && (
                  <>
                    <Button variant="secondary" onClick={() => { setResched(a); setNewDate(a.appointment_date); setNewSlot(''); }}>
                      Reschedule
                    </Button>
                    <Button variant="danger" onClick={() => cancelAppt(a.id)}>
                      Cancel
                    </Button>
                  </>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={!!resched} onClose={() => setResched(null)} title={resched ? `Reschedule Appointment #${resched.id}` : ''}>
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1">New Date</label>
            <input type="date" value={newDate} min={today} onChange={(e) => setNewDate(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Available Slots</label>
            <div className="grid grid-cols-3 gap-2 max-h-40 overflow-y-auto">
              {slots.map((s) => (
                <button
                  key={s.time}
                  onClick={() => setNewSlot(s.time)}
                  className={`py-1.5 rounded-lg border text-xs font-semibold ${newSlot === s.time ? 'bg-[#0F766E] text-white border-[#0F766E]' : 'border-slate-200 dark:border-slate-700'}`}
                >
                  {s.time}
                </button>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setResched(null)}>Close</Button>
            <Button disabled={!newSlot} onClick={submitReschedule}>Save</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
