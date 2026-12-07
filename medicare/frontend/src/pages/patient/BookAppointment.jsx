import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../../api/client';
import { Card, ErrorBanner, Skeleton, useToast } from '../../components/UI';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function getUpcomingDays(count = 14) {
  const list = [];
  for (let i = 0; i < count; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    list.push({ iso, dayName: DAYS[d.getDay()], label: d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }) });
  }
  return list;
}

export default function BookAppointment() {
  const { doctorId } = useParams();
  const { toast } = useToast();
  const [doc, setDoc] = useState(null);
  const [days] = useState(() => getUpcomingDays(14));
  const [selectedDate, setSelectedDate] = useState('');
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [reason, setReason] = useState('');
  const [bookingId, setBookingId] = useState(null);
  const [err, setErr] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get(`/doctors/${doctorId}`).then((r) => {
      setDoc(r.data);
      const firstOpen = days.find((d) => d.dayName.toLowerCase() !== String(r.data.weekly_off).toLowerCase());
      if (firstOpen) setSelectedDate(firstOpen.iso);
    }).catch((e) => setErr(e.response?.data?.message || 'Doctor not found'));
  }, [doctorId]);

  useEffect(() => {
    if (!selectedDate) return;
    setSelectedSlot('');
    api.get(`/doctors/${doctorId}/slots`, { params: { date: selectedDate } })
      .then((r) => setSlots(r.data.slots || []))
      .catch(() => setSlots([]));
  }, [doctorId, selectedDate]);

  const confirmBooking = async () => {
    if (!selectedDate || !selectedSlot) return toast('Select a date and slot', 'error');
    setSubmitting(true);
    try {
      const { data } = await api.post('/appointments', {
        doctor_id: Number(doctorId),
        appointment_date: selectedDate,
        slot_time: selectedSlot,
        reason
      });
      setBookingId(data.id);
      toast(`Appointment #${data.id} confirmed!`);
    } catch (e) {
      toast(e.response?.data?.message || 'Booking failed', 'error');
      api.get(`/doctors/${doctorId}/slots`, { params: { date: selectedDate } }).then((r) => setSlots(r.data.slots || []));
    } finally {
      setSubmitting(false);
    }
  };

  if (err) return <ErrorBanner message={err} />;
  if (!doc) return <Skeleton rows={3} />;

  if (bookingId) {
    return (
      <Card className="max-w-lg mx-auto text-center py-10 space-y-3">
        <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto text-xl font-bold">✓</div>
        <h2 className="text-xl font-bold text-[#0F2A3D]">Appointment Confirmed</h2>
        <p className="text-sm text-slate-600">Appointment ID: <strong className="text-[#0F766E]">#{bookingId}</strong></p>
        <p className="text-sm text-slate-600">{doc.name} ({doc.specialization}) on {selectedDate} at {selectedSlot}</p>
        <div className="pt-3 flex justify-center gap-3">
          <Link to="/patient/appointments" className="px-4 py-2 rounded-lg bg-[#0F766E] text-white text-sm font-semibold">My Appointments</Link>
          <Link to="/patient/dashboard" className="px-4 py-2 rounded-lg border text-sm font-semibold">Dashboard</Link>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#0F2A3D]">Book with {doc.name}</h1>
        <p className="text-sm text-[#0F766E] font-medium">{doc.specialization} • ₹{doc.consultation_fee} • Weekly Off: {doc.weekly_off}</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-sm font-bold text-[#0F2A3D] mb-3">1. Select Date</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {days.map((d) => {
              const isOff = d.dayName.toLowerCase() === String(doc.weekly_off).toLowerCase();
              const active = selectedDate === d.iso;
              return (
                <button
                  key={d.iso}
                  disabled={isOff}
                  onClick={() => setSelectedDate(d.iso)}
                  className={`p-2.5 rounded-lg border text-xs font-medium text-left transition ${
                    isOff
                      ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      : active
                      ? 'bg-[#0F766E] text-white border-[#0F766E]'
                      : 'hover:bg-[#F0FDFA] border-slate-200'
                  }`}
                >
                  <div>{d.label}</div>
                  {isOff && <div className="text-[10px]">Off</div>}
                </button>
              );
            })}
          </div>
        </Card>

        <Card>
          <h2 className="text-sm font-bold text-[#0F2A3D] mb-3">2. Select Time Slot ({selectedDate})</h2>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {slots.map((s) => {
              const active = selectedSlot === s.time;
              return (
                <button
                  key={s.time}
                  disabled={!s.available}
                  onClick={() => setSelectedSlot(s.time)}
                  className={`py-2 px-2 rounded-lg text-xs font-semibold border transition ${
                    !s.available
                      ? 'bg-slate-200 text-slate-400 border-slate-200 cursor-not-allowed'
                      : active
                      ? 'bg-[#0F766E] text-white border-[#0F766E]'
                      : 'bg-white hover:bg-[#F0FDFA] border-slate-200 text-[#0F2A3D]'
                  }`}
                >
                  {s.time}
                </button>
              );
            })}
          </div>

          <div className="mt-4">
            <label className="block text-xs font-semibold text-slate-600 mb-1">Reason for Visit</label>
            <input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Routine checkup, persistent headache..."
              className="w-full px-3 py-2 rounded-lg border text-sm"
            />
          </div>
        </Card>
      </div>

      <div className="bg-[#0F2A3D] text-white rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="text-sm">
          <span className="text-slate-300">Summary:</span>{' '}
          <strong>{doc.name}</strong> • {selectedDate || '-'} • <strong>{selectedSlot || 'Select a slot'}</strong> • Fee: ₹{doc.consultation_fee}
        </div>
        <button
          disabled={submitting || !selectedSlot}
          onClick={confirmBooking}
          className="px-6 py-2.5 rounded-lg bg-[#14B8A6] hover:bg-teal-400 text-[#0F2A3D] font-bold text-sm disabled:opacity-50"
        >
          {submitting ? 'Confirming...' : 'Confirm Appointment'}
        </button>
      </div>
    </div>
  );
}
