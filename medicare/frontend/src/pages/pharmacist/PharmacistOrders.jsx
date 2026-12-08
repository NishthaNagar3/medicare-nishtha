import { useEffect, useState } from 'react';
import api from '../../api/client';
import { Button, Card, EmptyState, ErrorBanner, Skeleton, StatusPill, useToast } from '../../components/UI';

export default function PharmacistOrders() {
  const { toast } = useToast();
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  const load = () => {
    setLoading(true);
    setErr('');
    api.get('/orders', { params: { search } })
      .then((r) => setOrders(r.data.data || []))
      .catch((e) => setErr(e.response?.data?.message || 'Failed to load orders'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/orders/${id}/status`, { status });
      toast(`Order #${id} marked ${status}`);
      load();
    } catch (e) {
      toast(e.response?.data?.message || 'Update failed', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Pharmacy Orders</h1>
        <p className="text-sm text-slate-500">Fulfil pending medicine orders or cancel to restore stock</p>
      </div>
      <Card>
        <form onSubmit={(e) => { e.preventDefault(); load(); }} className="flex gap-2">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by patient or order ID..." className="flex-1 px-3.5 py-2 border border-slate-200 rounded-lg text-sm" />
          <Button type="submit">Search</Button>
        </form>
      </Card>
      {err && <ErrorBanner message={err} onRetry={load} />}
      {loading ? <Skeleton rows={3} /> : !orders.length ? <EmptyState icon="📦" title="No orders found" /> : (
        <div className="space-y-3">
          {orders.map((o) => (
            <Card key={o.id} className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-800">Order #{o.id} • {o.patient_name}</span>
                  <StatusPill status={o.status} />
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  Total: ₹{o.total_amount} • Items: {(o.items || []).map((i) => `${i.medicine_name} x${i.qty}`).join(', ')}
                </div>
              </div>
              {o.status === 'PENDING' && (
                <div className="flex gap-2">
                  <Button onClick={() => updateStatus(o.id, 'DELIVERED')}>Mark Delivered</Button>
                  <Button variant="danger" onClick={() => updateStatus(o.id, 'CANCELLED')}>Cancel</Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
