import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { Card, ErrorBanner, KpiCard, Skeleton, StatusPill } from '../../components/UI';

export default function PharmacistDashboard() {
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
          <h1 className="text-2xl font-bold text-slate-800">Pharmacist Dashboard</h1>
          <p className="text-sm text-slate-500">Inventory alerts, pending orders, and lab queue</p>
        </div>
        <Link to="/pharmacist/orders" className="px-4 py-2 rounded-lg bg-[#0F766E] hover:bg-[#0d655e] text-white text-xs font-semibold">
          Fulfil Orders -&gt;
        </Link>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Low Stock" value={data.lowStockCount} sub="< 10 units" icon="⚠" />
        <KpiCard label="Out / Expired" value={data.outOrExpiredCount} sub="unavailable" icon="✕" />
        <KpiCard label="Pending Orders" value={data.pendingOrdersCount} sub="to deliver" icon="📦" />
        <KpiCard label="Pending Labs" value={data.pendingLabsCount} sub="in progress" icon="🧪" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-base font-bold text-slate-800">Low Stock &amp; Expired Alerts</h2>
            <Link to="/pharmacist/medicines" className="text-xs font-semibold text-[#0F766E] hover:underline">Manage inventory -&gt;</Link>
          </div>
          {data.lowStockList.length ? (
            <div className="divide-y divide-slate-100 text-xs">
              {data.lowStockList.map((m) => (
                <div key={m.id} className="py-2.5 flex justify-between items-center">
                  <div>
                    <div className="font-semibold text-slate-800">{m.name}</div>
                    <div className="text-slate-500">Exp: {m.expiry_date}</div>
                  </div>
                  <StatusPill status={m.stock === 0 ? 'OUT_OF_STOCK' : 'LOW_STOCK'} />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">All stock healthy.</p>
          )}
        </Card>

        <Card>
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-base font-bold text-slate-800">Pending Orders</h2>
            <Link to="/pharmacist/orders" className="text-xs font-semibold text-[#0F766E] hover:underline">View all -&gt;</Link>
          </div>
          {data.pendingOrders.length ? (
            <div className="divide-y divide-slate-100 text-xs">
              {data.pendingOrders.map((o) => (
                <div key={o.id} className="py-2.5 flex justify-between items-center">
                  <div>
                    <div className="font-semibold text-slate-800">Order #{o.id} — {o.patient_name}</div>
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
