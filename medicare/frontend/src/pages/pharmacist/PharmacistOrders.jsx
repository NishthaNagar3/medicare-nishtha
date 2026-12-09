import { useEffect, useState } from 'react';
import api from '../../api/client';
import { Button, Card, EmptyState, ErrorBanner, Skeleton, StatusPill, useToast } from '../../components/UI';

const FILTERS = ['All', 'PENDING', 'DELIVERED', 'CANCELLED'];

export default function PharmacistOrders() {
  const { toast } = useToast();
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  const load = (st = filter) => {
    setLoading(true);
    setErr('');
    api.get('/orders', { params: { search, status: st === 'All' ? '' : st } })
      .then((r) => setOrders(r.data.data || []))
      .catch((e) => setErr(e.response?.data?.message || 'Failed to load orders'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filter]);

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/orders/${id}/status`, { status });
      toast(status === 'CANCELLED' ? `Order #${id} cancelled & stock restored` : `Order #${id} marked ${status}`);
      load();
    } catch (e) {
      toast(e.response?.data?.message || 'Update failed', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Pharmacy Orders</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Fulfil pending medicine orders or cancel to atomically restore stock</p>
      </div>
      <Card className="space-y-3">
        <form onSubmit={(e) => { e.preventDefault(); load(); }} className="flex gap-2">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by patient or order ID..." className="flex-1 px-3.5 py-2 border border-slate-200 dark:border-teal-400/20 bg-white/85 dark:bg-[#08161E]/85 rounded-lg text-sm" />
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
              {f === 'All' ? 'All' : f.charAt(0) + f.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </Card>
      {err && <ErrorBanner message={err} onRetry={() => load()} />}
      {loading ? <Skeleton rows={3} /> : !orders.length ? <EmptyState icon="📦" title="No orders found" /> : (
        <div className="space-y-3">
          {orders.map((o) => (
            <Card key={o.id} lift className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900 dark:text-white">Order #{o.id} • {o.patient_name}</span>
                  <StatusPill status={o.status} />
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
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
