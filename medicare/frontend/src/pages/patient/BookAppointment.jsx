import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../../api/client';
import { Card, ErrorBanner, Skeleton, useToast } from '../../components/UI';

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

function getMonthKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export default function BookAppointment() {
  const { doctorId } = useParams();
  const { toast } = useToast();
  const [doc, setDoc] = useState(null);
  const [month, setMonth] = useState(() => getMonthKey(new Date()));
  const [calDays, setCalDays] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [reason, setReason] = useState('');
  const [bookingId, setBookingId] = useState(null);
  const [err, setErr] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get(`/doctors/${doctorId}`).then((r) => setDoc(r.data)).catch((e) => setErr(e.response?.data?.message || 'Doctor not found'));
  }, [doctorId]);

  useEffect(() => {
    api.get(`/doctors/${doctorId}/calendar`, { params: { month } })
      .then((r) => {
        const days = r.data.days || [];
        setCalDays(days);
        if (!selectedDate || !selectedDate.startsWith(month)) {
          const firstOpen = days.find((d) => !d.isPast && !d.isOff && !d.fullyBooked);
          if (firstOpen) setSelectedDate(firstOpen.date);
        }
      })
      .catch(() => setCalDays([]));
  }, [doctorId, month]);

  useEffect(() => {
    if (!selectedDate) return;
    setSelectedSlot('');
    api.get(`/doctors/${doctorId}/slots`, { params: { date: selectedDate } })
      .then((r) => setSlots(r.data.slots || []))
      .catch(() => setSlots([]));
  }, [doctorId, selectedDate]);

  const shiftMonth = (delta) => {
    const [y, m] = month.split('-').map(Number);
    const d = new Date(y, m - 1 + delta, 1);
    setMonth(getMonthKey(d));
  };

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
      toast(e.response?.data?.message || 'Slot booked, please pick another', 'error');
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
        <h2 className="text-xl font-bold text-slate-800">Appointment Confirmed</h2>
        <p className="text-sm text-slate-600">Appointment ID: <strong className="text-[#0F766E]">#{bookingId}</strong></p>
        <p className="text-sm text-slate-600">{doc.name} ({doc.specialization}) on {selectedDate} at {selectedSlot}</p>
        <div className="pt-3 flex justify-center gap-3">
          <Link to="/patient/appointments" className="px-4 py-2 rounded-lg bg-[#0F766E] text-white text-xs font-semibold">My Appointments</Link>
          <Link to="/patient/dashboard" className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold">Dashboard</Link>
        </div>
      </Card>
    );
  }

  const [yr, mo] = month.split('-').map(Number);
  const monthLabel = new Date(yr, mo - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const firstDayMon = (new Date(yr, mo - 1, 1).getDay() + 6) % 7;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Book Appointment — {doc.name}, {doc.specialization}</h1>
        <p className="text-xs text-slate-500 mt-0.5">Step 2 of 3 • Select date &amp; time slot • Available slots are fetched from backend</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass-card rounded-xl p-5 flex flex-col justify-between bg-[#F0FDFA]/85 dark:bg-[#0D232E]/80">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-slate-800 text-sm">{monthLabel}</h2>
              <div className="flex gap-1.5">
                <button type="button" onClick={() => shiftMonth(-1)} className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs">&lt;</button>
                <button type="button" onClick={() => shiftMonth(1)} className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs">&gt;</button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold text-slate-500 mb-2">
              {WEEKDAYS.map((w) => <div key={w}>{w}</div>)}
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {Array.from({ length: firstDayMon }).map((_, i) => <div key={`e-${i}`} />)}
              {calDays.map((d) => {
                const dayNum = Number(d.date.slice(-2));
                const disabled = d.isPast || d.isOff;
                const active = selectedDate === d.date;
                return (
                  <button
                    key={d.date}
                    type="button"
                    disabled={disabled}
                    onClick={() => setSelectedDate(d.date)}
                    className={`w-9 h-9 mx-auto rounded-full text-xs font-semibold transition flex items-center justify-center ${
                      disabled
                        ? 'bg-slate-200/70 dark:bg-[#08161E]/75 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                        : active
                        ? 'bg-[#0F766E] dark:bg-[#14B8A6] text-white dark:text-slate-950 shadow-sm'
                        : d.fullyBooked
                        ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300'
                        : 'bg-white dark:bg-[#0B1F28] text-slate-800 dark:text-slate-100 hover:bg-teal-100 dark:hover:bg-teal-900/50 border border-teal-200 dark:border-teal-400/25'
                    }`}
                  >
                    {dayNum}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap gap-4 mt-5 pt-3 border-t border-teal-100 text-[11px] text-slate-600">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#0F766E]" /> Selected</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-200" /> Fully booked</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-white border border-teal-400" /> Available</span>
          </div>
        </div>

        <Card className="flex flex-col justify-between gap-4">
          <div>
            <h2 className="text-sm font-bold text-slate-800 mb-3">Available Slots — {selectedDate || 'Select date'}</h2>
            <div className="grid grid-cols-2 gap-2.5 max-h-64 overflow-y-auto pr-1">
              {slots.map((s) => {
                const active = selectedSlot === s.time;
                return (
                  <button
                    key={s.time}
                    type="button"
                    disabled={!s.available}
                    onClick={() => setSelectedSlot(s.time)}
                    className={`py-2.5 px-3 rounded-lg text-xs font-semibold border transition flex items-center justify-between ${
                      !s.available
                        ? 'bg-slate-100 dark:bg-[#08161E]/75 text-slate-400 dark:text-slate-500 border-slate-200 dark:border-teal-400/15 cursor-not-allowed'
                        : active
                        ? 'bg-[#0F766E] dark:bg-[#14B8A6] text-white dark:text-slate-950 border-[#0F766E] dark:border-[#14B8A6]'
                        : 'bg-white dark:bg-[#0D232E] text-[#0F766E] dark:text-[#14B8A6] border-[#0F766E] dark:border-teal-400/35 hover:bg-[#F0FDFA] dark:hover:bg-teal-950/50'
                    }`}
                  >
                    <span>{s.time}</span>
                    {s.booked && <span className="text-[10px] font-medium">Booked</span>}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Reason for visit</label>
            <input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Chest pain since 2 days..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#0F766E]"
            />
          </div>
        </Card>
      </div>

      <div className="bg-[#0F2A3D] text-white rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-sm font-semibold">
            Summary: {doc.name} • {selectedDate || '-'}, {selectedSlot || 'Pick a slot'} • ₹{doc.consultation_fee}
          </div>
          <div className="text-xs text-slate-300 mt-0.5">You will receive confirmation immediately. Backend blocks double-booking.</div>
        </div>
        <button
          disabled={submitting || !selectedSlot}
          onClick={confirmBooking}
          className="px-6 py-2.5 rounded-lg bg-[#14B8A6] hover:bg-teal-400 text-[#0F2A3D] font-bold text-xs disabled:opacity-50"
        >
          {submitting ? 'Confirming...' : 'Confirm Booking ->'}
        </button>
      </div>
    </div>
  );
}
