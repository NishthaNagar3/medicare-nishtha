import { useEffect, useState } from 'react';
import api from '../../api/client';
import { Card, EmptyState, ErrorBanner, Skeleton, StatusPill, useToast } from '../../components/UI';

export default function PharmacistOrders() {
  const { toast } = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  const load = () => {
    setLoading(true);
    setErr('');
    api.get('/orders')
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
      <h1 className="text-2xl font-bold text-[#0F2A3D]">Pharmacy Orders</h1>
      {err && <ErrorBanner message={err} onRetry={load} />}
      {loading ? <Skeleton rows={3} /> : !orders.length ? <EmptyState title="No orders found" /> : (
        <div className="space-y-3">
          {orders.map((o) => (
            <Card key={o.id} className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[#0F2A3D]">Order #{o.id} • {o.patient_name}</span>
                  <StatusPill status={o.status} />
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  Total: ₹{o.total_amount} • Items: {(o.items || []).map((i) => `${i.medicine_name} x${i.qty}`).join(', ')}
                </div>
              </div>
              {o.status === 'PENDING' && (
                <div className="flex gap-2">
                  <button onClick={() => updateStatus(o.id, 'DELIVERED')} className="px-3.5 py-1.5 rounded-lg bg-[#0F766E] text-white text-xs font-semibold">
                    Mark Delivered
                  </button>
                  <button onClick={() => updateStatus(o.id, 'CANCELLED')} className="px-3.5 py-1.5 rounded-lg bg-red-50 text-red-700 text-xs font-semibold">
                    Cancel
                  </button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
