import { useEffect, useState } from 'react';
import api from '../../api/client';
import { Card, EmptyState, ErrorBanner, Skeleton, StatusPill, useToast } from '../../components/UI';

export default function PharmacistLabs() {
  const { toast } = useToast();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  const load = () => {
    setLoading(true);
    setErr('');
    api.get('/lab-bookings')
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
      <h1 className="text-2xl font-bold text-[#0F2A3D]">Lab Bookings Management</h1>
      {err && <ErrorBanner message={err} onRetry={load} />}
      {loading ? <Skeleton rows={3} /> : !bookings.length ? <EmptyState title="No lab bookings" /> : (
        <div className="space-y-3">
          {bookings.map((b) => (
            <Card key={b.id} className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[#0F2A3D]">#{b.id} • {b.test_name}</span>
                  <StatusPill status={b.status} />
                </div>
                <div className="text-xs text-slate-500 mt-1">Patient: {b.patient_name} • Date: {b.booking_date}</div>
              </div>
              <div className="flex gap-2">
                {b.status === 'BOOKED' && (
                  <button onClick={() => updateStatus(b.id, 'SAMPLE_COLLECTED')} className="px-3 py-1.5 rounded-lg border text-xs font-semibold">
                    Mark Sample Collected
                  </button>
                )}
                {b.status !== 'REPORT_READY' && (
                  <button onClick={() => updateStatus(b.id, 'REPORT_READY')} className="px-3 py-1.5 rounded-lg bg-[#0F766E] text-white text-xs font-semibold">
                    Upload / Mark Report Ready
                  </button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
