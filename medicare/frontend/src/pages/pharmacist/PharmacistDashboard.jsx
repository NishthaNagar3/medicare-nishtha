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
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[#0F2A3D]">Pharmacist Dashboard</h1>
        <Link to="/pharmacist/orders" className="px-4 py-2 rounded-lg bg-[#0F766E] text-white text-sm font-semibold">Fulfil Orders</Link>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Low Stock Items" value={data.lowStockCount} icon="⚠" />
        <KpiCard label="Out / Expired" value={data.outOrExpiredCount} icon="✕" />
        <KpiCard label="Pending Orders" value={data.pendingOrdersCount} icon="📦" />
        <KpiCard label="Pending Labs" value={data.pendingLabsCount} icon="🧪" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-base font-bold text-[#0F2A3D]">Low Stock & Expired Alerts</h2>
            <Link to="/pharmacist/medicines" className="text-xs font-semibold text-[#0F766E] hover:underline">Manage inventory</Link>
          </div>
          {data.lowStockList.length ? (
            <div className="divide-y text-sm">
              {data.lowStockList.map((m) => (
                <div key={m.id} className="py-2.5 flex justify-between">
                  <div>
                    <div className="font-semibold text-[#0F2A3D]">{m.name}</div>
                    <div className="text-xs text-slate-500">Exp: {m.expiry_date}</div>
                  </div>
                  <span className="text-xs font-bold text-red-600">Stock: {m.stock}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">All stock healthy.</p>
          )}
        </Card>

        <Card>
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-base font-bold text-[#0F2A3D]">Pending Orders</h2>
            <Link to="/pharmacist/orders" className="text-xs font-semibold text-[#0F766E] hover:underline">View all</Link>
          </div>
          {data.pendingOrders.length ? (
            <div className="divide-y text-sm">
              {data.pendingOrders.map((o) => (
                <div key={o.id} className="py-2.5 flex justify-between items-center">
                  <div>
                    <div className="font-semibold">Order #{o.id} — {o.patient_name}</div>
                    <div className="text-xs text-slate-500">₹{o.total_amount}</div>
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
