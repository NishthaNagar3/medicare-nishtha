import { useEffect, useState } from 'react';
import api, { apiBase } from '../../api/client';
import { Button, Card, EmptyState, ErrorBanner, Modal, Skeleton, StatusPill, useToast } from '../../components/UI';

export default function LabTests() {
  const { toast } = useToast();
  const [tests, setTests] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [search, setSearch] = useState('');
  const [bookingDate, setBookingDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [pdfUrl, setPdfUrl] = useState('');

  const load = () => {
    setLoading(true);
    setErr('');
    Promise.all([api.get('/lab-tests', { params: { search } }), api.get('/lab-bookings', { params: { search } })])
      .then(([t, b]) => { setTests(t.data.data || []); setBookings(b.data.data || []); })
      .catch((e) => setErr(e.response?.data?.message || 'Failed to load labs'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    const onBot = (e) => {
      if (e.detail?.action === 'open_lab_report') {
        const ready = bookings.find((b) => b.status === 'REPORT_READY');
        if (ready) openReport(ready);
      }
    };
    window.addEventListener('medicare:bot-action', onBot);
    return () => window.removeEventListener('medicare:bot-action', onBot);
  }, [bookings]);

  const bookTest = async (testId) => {
    try {
      await api.post('/lab-bookings', { lab_test_id: testId, booking_date: bookingDate });
      toast('Lab test booked');
      load();
    } catch (e) {
      toast(e.response?.data?.message || 'Booking failed', 'error');
    }
  };

  const openReport = async (b) => {
    try {
      const token = localStorage.getItem('medicare_token');
      const res = await fetch(`${apiBase}/lab-bookings/${b.id}/report`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Unauthorized');
      const blob = await res.blob();
      setPdfUrl(URL.createObjectURL(blob));
    } catch {
      toast('Unable to load lab report', 'error');
    }
  };

  if (err) return <ErrorBanner message={err} onRetry={load} />;
  if (loading) return <Skeleton rows={4} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Diagnostic Lab Tests</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Book diagnostic tests and preview verified PDF reports</p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="font-semibold text-slate-600 dark:text-slate-300">Booking Date:</span>
          <input type="date" value={bookingDate} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setBookingDate(e.target.value)} className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-teal-400/20 bg-white dark:bg-[#08161E]" />
        </div>
      </div>

      <Card>
        <form onSubmit={(e) => { e.preventDefault(); load(); }} className="flex gap-2">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search lab tests..." className="flex-1 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-teal-400/20 bg-white/85 dark:bg-[#08161E]/85 text-sm" />
          <Button type="submit">Search</Button>
        </form>
      </Card>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {tests.map((t) => (
          <Card key={t.id} lift className="flex flex-col justify-between gap-3">
            <div>
              <div className="flex justify-between items-start gap-2">
                <h3 className="font-bold text-slate-900 dark:text-white text-sm">{t.name}</h3>
                <span className="font-bold text-[#0F766E] dark:text-[#14B8A6] text-sm">₹{t.price}</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{t.description}</p>
              <p className="text-[11px] text-slate-400 mt-2">Turnaround: {t.turnaround_hours} hrs</p>
            </div>
            <Button onClick={() => bookTest(t.id)}>Book Test</Button>
          </Card>
        ))}
      </div>

      <Card>
        <h2 className="text-base font-bold text-slate-900 dark:text-white mb-3">My Lab Bookings</h2>
        {!bookings.length ? (
          <EmptyState icon="🧪" title="No lab bookings yet" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#F0FDFA] dark:bg-teal-950/40 text-slate-700 dark:text-slate-200">
                <tr>
                  <th className="p-2.5">Test</th>
                  <th className="p-2.5">Date</th>
                  <th className="p-2.5">Ordered By</th>
                  <th className="p-2.5">Status</th>
                  <th className="p-2.5">Report</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {bookings.map((b) => (
                  <tr key={b.id}>
                    <td className="p-2.5 font-semibold">{b.test_name}</td>
                    <td className="p-2.5">{b.booking_date}</td>
                    <td className="p-2.5">{b.ordered_by_doctor_name || 'Self'}</td>
                    <td className="p-2.5"><StatusPill status={b.status} /></td>
                    <td className="p-2.5">
                      {b.status === 'REPORT_READY' ? (
                        <button onClick={() => openReport(b)} className="text-[#0F766E] dark:text-[#14B8A6] font-semibold hover:underline">
                          View PDF Report
                        </button>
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

      <Modal open={!!pdfUrl} onClose={() => { URL.revokeObjectURL(pdfUrl); setPdfUrl(''); }} title="Verified Lab Report PDF" maxWidth="max-w-2xl">
        <iframe title="Lab Report PDF" src={pdfUrl} className="w-full h-96 rounded-lg border border-slate-200 bg-white" />
        <div className="flex justify-end gap-2">
          <a href={pdfUrl} download="lab-report.pdf" className="px-4 py-2 rounded-lg bg-[#0F766E] text-white text-xs font-semibold">Download PDF</a>
          <Button variant="secondary" onClick={() => { URL.revokeObjectURL(pdfUrl); setPdfUrl(''); }}>Close</Button>
        </div>
      </Modal>
    </div>
  );
}
