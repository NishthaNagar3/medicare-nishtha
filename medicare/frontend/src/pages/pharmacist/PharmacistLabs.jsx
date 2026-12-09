import { useEffect, useState } from 'react';
import api from '../../api/client';
import { Button, Card, EmptyState, ErrorBanner, Skeleton, StatusPill, useToast } from '../../components/UI';

const FILTERS = ['All', 'BOOKED', 'SAMPLE_COLLECTED', 'REPORT_READY'];

export default function PharmacistLabs() {
  const { toast } = useToast();
  const [bookings, setBookings] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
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

  const filtered = bookings.filter((b) => filter === 'All' || b.status === filter);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Lab Bookings Management</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Progress diagnostic bookings from Sample Collected to Report Ready</p>
      </div>
      <Card className="space-y-3">
        <form onSubmit={(e) => { e.preventDefault(); load(); }} className="flex gap-2">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search test or patient..." className="flex-1 px-3.5 py-2 border border-slate-200 dark:border-teal-400/20 bg-white/85 dark:bg-[#08161E]/85 rounded-lg text-sm" />
          <Button type="submit">Search</Button>
        </form>
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold ${
                filter === f ? 'bg-[#0F766E] text-white' : 'bg-[#F0FDFA] dark:bg-teal-500/15 text-[#0F766E] dark:text-[#14B8A6]'
              }`}
            >
              {f === 'All' ? 'All' : f.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()).replace(/\B\w+/g, (w) => w.toLowerCase())}
            </button>
          ))}
        </div>
      </Card>
      {err && <ErrorBanner message={err} onRetry={load} />}
      {loading ? <Skeleton rows={3} /> : !filtered.length ? <EmptyState icon="🧪" title="No lab bookings" /> : (
        <div className="space-y-3">
          {filtered.map((b) => (
            <Card key={b.id} lift className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900 dark:text-white">#{b.id} • {b.test_name}</span>
                  <StatusPill status={b.status} />
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">Patient: {b.patient_name} • Date: {b.booking_date}</div>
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
