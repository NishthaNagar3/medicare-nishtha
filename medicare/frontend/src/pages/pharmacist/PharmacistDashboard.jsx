import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../api/client';
import { Button, Card, ErrorBanner, KpiCard, Skeleton, StatusPill } from '../../components/UI';

export default function PharmacistDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');

  const load = () => {
    setErr('');
    api.get('/dashboard/pharmacist').then((r) => setData(r.data)).catch((e) => setErr(e.response?.data?.message || 'Failed to load dashboard'));
  };

  useEffect(() => { load(); }, []);

  if (err) return <ErrorBanner message={err} onRetry={load} />;
  if (!data) return <Skeleton rows={4} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Pharmacist Dashboard</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Inventory alerts, pending orders, and lab queue</p>
        </div>
        <Button onClick={() => navigate('/pharmacist/orders')}>Fulfil Orders -&gt;</Button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Low Stock" value={data.lowStockCount} sub="< 10 units" icon="⚠" onClick={() => navigate('/pharmacist/medicines')} />
        <KpiCard label="Out / Expired" value={data.outOrExpiredCount} sub="unavailable" icon="✕" onClick={() => navigate('/pharmacist/medicines')} />
        <KpiCard label="Pending Orders" value={data.pendingOrdersCount} sub="to deliver" icon="📦" onClick={() => navigate('/pharmacist/orders')} />
        <KpiCard label="Pending Labs" value={data.pendingLabsCount} sub="in progress" icon="🧪" onClick={() => navigate('/pharmacist/labs')} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card lift>
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Low Stock &amp; Expired Alerts</h2>
            <Link to="/pharmacist/medicines" className="text-xs font-semibold text-[#0F766E] dark:text-[#14B8A6] hover:underline">Manage inventory -&gt;</Link>
          </div>
          {data.lowStockList.length ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {data.lowStockList.map((m) => (
                <div key={m.id} className="py-2.5 flex justify-between items-center">
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-white">{m.name}</div>
                    <div className="text-slate-500">Exp: {m.expiry_date} • Stock: {m.stock}</div>
                  </div>
                  <StatusPill status={m.stock === 0 ? 'OUT_OF_STOCK' : 'LOW_STOCK'} />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">All stock healthy.</p>
          )}
        </Card>

        <Card lift>
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Pending Orders</h2>
            <Link to="/pharmacist/orders" className="text-xs font-semibold text-[#0F766E] dark:text-[#14B8A6] hover:underline">View all -&gt;</Link>
          </div>
          {data.pendingOrders.length ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {data.pendingOrders.map((o) => (
                <div key={o.id} className="py-2.5 flex justify-between items-center">
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-white">Order #{o.id} — {o.patient_name}</div>
                    <div className="text-slate-500">₹{o.total_amount}</div>
                  </div>
                  <StatusPill status={o.status} />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No pending orders.</p>
          )}
        </Card>
      </div>
    </div>
  );
}
