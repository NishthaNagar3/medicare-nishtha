import { useEffect, useState } from 'react';
import api, { apiBase } from '../../api/client';
import { Card, EmptyState, ErrorBanner, Skeleton, StatusPill, useToast } from '../../components/UI';

export default function LabTests() {
  const { toast } = useToast();
  const [tests, setTests] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [bookingDate, setBookingDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  const load = () => {
    setLoading(true);
    setErr('');
    Promise.all([api.get('/lab-tests'), api.get('/lab-bookings')])
      .then(([t, b]) => { setTests(t.data.data || []); setBookings(b.data.data || []); })
      .catch((e) => setErr(e.response?.data?.message || 'Failed to load labs'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const bookTest = async (testId) => {
    try {
      await api.post('/lab-bookings', { lab_test_id: testId, booking_date: bookingDate });
      toast('Lab test booked');
      load();
    } catch (e) {
      toast(e.response?.data?.message || 'Booking failed', 'error');
    }
  };

  if (err) return <ErrorBanner message={err} onRetry={load} />;
  if (loading) return <Skeleton rows={4} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-[#0F2A3D]">Diagnostic Lab Tests</h1>
        <div className="flex items-center gap-2 text-xs">
          <span className="font-semibold text-slate-600">Booking Date:</span>
          <input type="date" value={bookingDate} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setBookingDate(e.target.value)} className="px-3 py-1.5 rounded-lg border bg-white" />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {tests.map((t) => (
          <Card key={t.id} className="flex flex-col justify-between gap-3">
            <div>
              <div className="flex justify-between items-start gap-2">
                <h3 className="font-bold text-[#0F2A3D] text-sm">{t.name}</h3>
                <span className="font-bold text-[#0F766E] text-sm">₹{t.price}</span>
              </div>
              <p className="text-xs text-slate-600 mt-1">{t.description}</p>
              <p className="text-[11px] text-slate-400 mt-2">Turnaround: {t.turnaround_hours} hrs</p>
            </div>
            <button onClick={() => bookTest(t.id)} className="py-2 rounded-lg bg-[#0F766E] text-white text-xs font-semibold">
              Book Test
            </button>
          </Card>
        ))}
      </div>

      <Card>
        <h2 className="text-base font-bold text-[#0F2A3D] mb-3">My Lab Bookings</h2>
        {!bookings.length ? (
          <EmptyState title="No lab bookings yet" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#F0FDFA] text-[#0F2A3D]">
                <tr>
                  <th className="p-2.5">Test</th>
                  <th className="p-2.5">Date</th>
                  <th className="p-2.5">Ordered By</th>
                  <th className="p-2.5">Status</th>
                  <th className="p-2.5">Report</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {bookings.map((b) => (
                  <tr key={b.id}>
                    <td className="p-2.5 font-semibold">{b.test_name}</td>
                    <td className="p-2.5">{b.booking_date}</td>
                    <td className="p-2.5">{b.ordered_by_doctor_name || 'Self'}</td>
                    <td className="p-2.5"><StatusPill status={b.status} /></td>
                    <td className="p-2.5">
                      {b.status === 'REPORT_READY' ? (
                        <a href={`${apiBase.replace(/\/api$/, '')}${b.report_url}`} target="_blank" rel="noreferrer" className="text-[#0F766E] font-semibold hover:underline">
                          View PDF
                        </a>
                      ) : (
                        <span className="text-slate-400">Pending</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
