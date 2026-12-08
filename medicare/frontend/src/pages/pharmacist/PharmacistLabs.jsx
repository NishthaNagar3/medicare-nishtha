import { useEffect, useState } from 'react';
import api from '../../api/client';
import { Button, Card, EmptyState, ErrorBanner, Skeleton, StatusPill, useToast } from '../../components/UI';

export default function PharmacistLabs() {
  const { toast } = useToast();
  const [bookings, setBookings] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  const load = () => {
    setLoading(true);
    setErr('');
    api.get('/lab-bookings', { params: { search } })
      .then((r) => setBookings(r.data.data || []))
      .catch((e) => setErr(e.response?.data?.message || 'Failed to load lab bookings'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/lab-bookings/${id}/status`, { status });
      toast(`Lab #${id} updated to ${status}`);
      load();
    } catch (e) {
      toast(e.response?.data?.message || 'Update failed', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Lab Bookings Management</h1>
        <p className="text-sm text-slate-500">Update sample collection and report readiness status</p>
      </div>
      <Card>
        <form onSubmit={(e) => { e.preventDefault(); load(); }} className="flex gap-2">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search test or patient..." className="flex-1 px-3.5 py-2 border border-slate-200 rounded-lg text-sm" />
          <Button type="submit">Search</Button>
        </form>
      </Card>
      {err && <ErrorBanner message={err} onRetry={load} />}
      {loading ? <Skeleton rows={3} /> : !bookings.length ? <EmptyState icon="🧪" title="No lab bookings" /> : (
        <div className="space-y-3">
          {bookings.map((b) => (
            <Card key={b.id} className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-800">#{b.id} • {b.test_name}</span>
                  <StatusPill status={b.status} />
                </div>
                <div className="text-xs text-slate-500 mt-1">Patient: {b.patient_name} • Date: {b.booking_date}</div>
              </div>
              <div className="flex gap-2">
                {b.status === 'BOOKED' && (
                  <Button variant="secondary" onClick={() => updateStatus(b.id, 'SAMPLE_COLLECTED')}>
                    Mark Sample Collected
                  </Button>
                )}
                {b.status !== 'REPORT_READY' && (
                  <Button onClick={() => updateStatus(b.id, 'REPORT_READY')}>
                    Mark Report Ready
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
