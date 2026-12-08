import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { Avatar, Button, Card, DataTable, ErrorBanner, KpiCard, Modal, Skeleton, StatusPill, useToast } from '../../components/UI';

export default function PatientDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');
  const [selectedVisit, setSelectedVisit] = useState(null);
  const [reschedOpen, setReschedOpen] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [newDate, setNewDate] = useState('');
  const [slots, setSlots] = useState([]);
  const [newSlot, setNewSlot] = useState('');

  const load = () => {
    setErr('');
    api.get('/dashboard/patient').then((r) => setData(r.data)).catch((e) => setErr(e.response?.data?.message || 'Failed to load dashboard'));
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (!reschedOpen || !data?.nextAppointment || !newDate) return;
    api.get(`/doctors/${data.nextAppointment.doctor_id}/slots`, { params: { date: newDate } })
      .then((r) => setSlots((r.data.slots || []).filter((s) => s.available)))
      .catch(() => setSlots([]));
  }, [reschedOpen, newDate]);

  const cancelNext = async () => {
    if (!data?.nextAppointment) return;
    try {
      await api.put(`/appointments/${data.nextAppointment.id}/cancel`);
      toast('Appointment cancelled');
      setConfirmCancel(false);
      load();
    } catch (e) {
      toast(e.response?.data?.message || 'Cancel failed', 'error');
    }
  };

  const submitReschedule = async () => {
    try {
      await api.put(`/appointments/${data.nextAppointment.id}/reschedule`, { appointment_date: newDate, slot_time: newSlot });
      toast('Appointment rescheduled');
      setReschedOpen(false);
      load();
    } catch (e) {
      toast(e.response?.data?.message || 'Reschedule failed', 'error');
    }
  };

  if (err) return <ErrorBanner message={err} onRetry={load} />;
  if (!data) return <Skeleton rows={4} />;

  const firstName = (user?.name || 'Patient').split(' ')[0];
  const today = new Date().toISOString().slice(0, 10);
  const tmwD = new Date(); tmwD.setDate(tmwD.getDate() + 1);
  const tmw = tmwD.toISOString().slice(0, 10);

  const next = data.nextAppointment;
  const nextDateLabel = next ? (next.appointment_date === today ? 'Today' : next.appointment_date === tmw ? 'Tomorrow' : next.appointment_date) : '';

  const columns = [
    { key: 'appointment_date', label: 'Date' },
    { key: 'doctor_name', label: 'Doctor', render: (r) => <span className="font-semibold text-slate-900 dark:text-white">{r.doctor_name}</span> },
    { key: 'reason', label: 'Reason', render: (r) => r.reason || 'Consultation' },
    { key: 'status', label: 'Status', render: (r) => <StatusPill status={r.status} textOnly /> }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Namaste, {firstName}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Here&apos;s your health summary for today</p>
        </div>
        <span className="px-3.5 py-1.5 rounded-full bg-[#F0FDFA] dark:bg-teal-500/15 border border-teal-200 dark:border-teal-500/30 text-[#0F766E] dark:text-[#14B8A6] text-xs font-semibold">
          • {data.notificationCount} notifications
        </span>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Upcoming Appointments" value={data.upcomingCount} sub="scheduled" icon="📅" onClick={() => navigate('/patient/appointments')} />
        <KpiCard label="Prescriptions" value={data.activePrescriptions} sub="active" icon="💊" onClick={() => navigate('/patient/prescriptions')} />
        <KpiCard label="Lab Reports" value={data.labsReady} sub="ready" icon="🧪" onClick={() => navigate('/patient/labs')} />
        <KpiCard label="Medicines" value={`₹${data.medicineSpendMonth}`} sub="this month" icon="₹" onClick={() => navigate('/patient/pharmacy')} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card lift>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Next Appointment</h2>
            <Link to="/patient/appointments" className="text-xs font-semibold text-[#0F766E] dark:text-[#14B8A6] hover:underline">View all</Link>
          </div>
          {next ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3.5">
                <Avatar name={next.doctor_name} size="lg" />
                <div>
                  <div className="font-bold text-slate-900 dark:text-white">{next.doctor_name}</div>
                  <div className="text-xs font-semibold text-[#0F766E] dark:text-[#14B8A6]">{next.specialization} • {next.slot_time}, {nextDateLabel}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Reason: {next.reason || 'Consultation'}</div>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button onClick={() => setSelectedVisit(next)}>View Details</Button>
                <Button variant="secondary" onClick={() => { setReschedOpen(true); setNewDate(next.appointment_date); setNewSlot(''); }}>
                  Reschedule
                </Button>
                <Button variant="danger" onClick={() => setConfirmCancel(true)}>Cancel</Button>
              </div>
            </div>
          ) : (
            <div className="py-6 text-sm text-slate-500 dark:text-slate-400">
              No upcoming appointments scheduled.{' '}
              <Link to="/patient/doctors" className="text-[#0F766E] dark:text-[#14B8A6] font-semibold hover:underline">Find a doctor</Link>
            </div>
          )}
        </Card>

        <div
          className="hover-lift-card rounded-xl shadow-sm p-5 text-white flex flex-col justify-between"
          style={{ background: 'linear-gradient(135deg, #063431 0%, #0F766E 100%)' }}
        >
          <div>
            <h2 className="text-base font-bold">Quick Actions</h2>
            <p className="text-xs text-teal-100 mt-0.5">Jump straight to any MediCare service</p>
          </div>
          <div className="grid grid-cols-2 gap-3 mt-4">
            <button onClick={() => navigate('/patient/doctors')} className="bg-white/95 text-[#0F766E] hover:bg-white rounded-lg py-3 px-3 text-xs font-bold text-left transition shadow-sm">
              + Book Appointment
            </button>
            <button onClick={() => navigate('/patient/labs')} className="bg-white/95 text-[#0F766E] hover:bg-white rounded-lg py-3 px-3 text-xs font-bold text-left transition shadow-sm">
              + Book Lab Test
            </button>
            <button onClick={() => navigate('/patient/pharmacy')} className="bg-white/95 text-[#0F766E] hover:bg-white rounded-lg py-3 px-3 text-xs font-bold text-left transition shadow-sm">
              + Order Medicine
            </button>
            <button onClick={() => navigate('/patient/labs')} className="bg-white/95 text-[#0F766E] hover:bg-white rounded-lg py-3 px-3 text-xs font-bold text-left transition shadow-sm">
              + Download Report
            </button>
          </div>
        </div>
      </div>

      <Card>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Recent Visits &amp; Prescriptions</h2>
          <Link to="/patient/prescriptions" className="text-xs font-semibold text-[#0F766E] dark:text-[#14B8A6] hover:underline">All Prescriptions</Link>
        </div>
        <DataTable columns={columns} rows={data.recentVisits} onRowClick={(r) => setSelectedVisit(r)} emptyTitle="No past visits yet" />
      </Card>

      <Modal open={!!selectedVisit} onClose={() => setSelectedVisit(null)} title={selectedVisit ? `Appointment #${selectedVisit.id}` : ''}>
        {selectedVisit && (
          <div className="space-y-4">
            <div className="text-sm space-y-1.5">
              <div><strong>Doctor:</strong> {selectedVisit.doctor_name} ({selectedVisit.specialization})</div>
              <div><strong>Date &amp; Time:</strong> {selectedVisit.appointment_date} at {selectedVisit.slot_time}</div>
              <div><strong>Reason:</strong> {selectedVisit.reason || 'Consultation'}</div>
              <div className="pt-1"><StatusPill status={selectedVisit.status} /></div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              {selectedVisit.prescription_id && (
                <Button onClick={() => { setSelectedVisit(null); navigate('/patient/prescriptions'); }}>View Prescription</Button>
              )}
              <Button variant="secondary" onClick={() => setSelectedVisit(null)}>Close</Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={reschedOpen && !!next} onClose={() => setReschedOpen(false)} title={next ? `Reschedule Appointment #${next.id}` : ''}>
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
            <Button variant="secondary" onClick={() => setReschedOpen(false)}>Close</Button>
            <Button disabled={!newSlot} onClick={submitReschedule}>Save Slot</Button>
          </div>
        </div>
      </Modal>

      <Modal open={confirmCancel} onClose={() => setConfirmCancel(false)} title="Cancel Appointment?" maxWidth="max-w-sm">
        <p className="text-sm text-slate-600 dark:text-slate-300">Are you sure you want to cancel appointment #{next?.id} with {next?.doctor_name}?</p>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={() => setConfirmCancel(false)}>Keep</Button>
          <Button variant="danger" onClick={cancelNext}>Confirm Cancel</Button>
        </div>
      </Modal>
    </div>
  );
}
