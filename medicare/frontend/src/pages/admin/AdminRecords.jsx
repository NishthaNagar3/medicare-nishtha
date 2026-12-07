import { useEffect, useState } from 'react';
import api from '../../api/client';
import { Card, ErrorBanner, Skeleton, StatusPill } from '../../components/UI';

export default function AdminRecords() {
  const [appts, setAppts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  const load = () => {
    setLoading(true);
    setErr('');
    Promise.all([
      api.get('/appointments', { params: { search } }),
      api.get('/orders', { params: { search } })
    ])
      .then(([a, o]) => { setAppts(a.data.data || []); setOrders(o.data.data || []); })
      .catch((e) => setErr(e.response?.data?.message || 'Failed to load records'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#0F2A3D]">All Appointments & Orders</h1>

      <Card>
        <form onSubmit={(e) => { e.preventDefault(); load(); }} className="flex gap-2">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search patient, doctor, or order ID..." className="flex-1 px-3 py-2 border rounded-lg text-sm" />
          <button className="px-4 py-2 rounded-lg bg-[#0F766E] text-white text-xs font-semibold">Search</button>
        </form>
      </Card>

      {err && <ErrorBanner message={err} onRetry={load} />}
      {loading ? <Skeleton rows={4} /> : (
        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <h2 className="text-base font-bold text-[#0F2A3D] mb-3">Appointments ({appts.length})</h2>
            <div className="divide-y text-xs">
              {appts.map((a) => (
                <div key={a.id} className="py-2.5 flex justify-between items-center gap-2">
                  <div>
                    <div className="font-semibold">#{a.id} • {a.patient_name} → {a.doctor_name}</div>
                    <div className="text-slate-500">{a.appointment_date} {a.slot_time}</div>
                  </div>
                  <StatusPill status={a.status} />
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <h2 className="text-base font-bold text-[#0F2A3D] mb-3">Pharmacy Orders ({orders.length})</h2>
            <div className="divide-y text-xs">
              {orders.map((o) => (
                <div key={o.id} className="py-2.5 flex justify-between items-center gap-2">
                  <div>
                    <div className="font-semibold">Order #{o.id} • {o.patient_name}</div>
                    <div className="text-slate-500">₹{o.total_amount}</div>
                  </div>
                  <StatusPill status={o.status} />
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
