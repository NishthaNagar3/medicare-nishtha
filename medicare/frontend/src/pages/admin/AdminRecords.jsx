import { useEffect, useState } from 'react';
import api from '../../api/client';
import { Button, Card, ErrorBanner, Skeleton, StatusPill, useToast } from '../../components/UI';

export default function AdminRecords() {
  const { toast } = useToast();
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

  const updateApptStatus = async (id, status) => {
    try {
      if (status === 'CANCELLED') await api.put(`/appointments/${id}/cancel`);
      else await api.put(`/appointments/${id}/status`, { status });
      toast(`Appointment #${id} updated to ${status}`);
      load();
    } catch (e) {
      toast(e.response?.data?.message || 'Action failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">All Appointments &amp; Orders</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Hospital-wide bookings and pharmacy orders</p>
      </div>

      <Card>
        <form onSubmit={(e) => { e.preventDefault(); load(); }} className="flex gap-2">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search patient, doctor, or order ID..." className="flex-1 px-3.5 py-2 border border-slate-200 dark:border-teal-400/20 bg-white/85 dark:bg-[#08161E]/85 rounded-lg text-sm" />
          <Button type="submit">Search</Button>
        </form>
      </Card>

      {err && <ErrorBanner message={err} onRetry={load} />}
      {loading ? <Skeleton rows={4} /> : (
        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <h2 className="text-base font-bold text-slate-900 dark:text-white mb-3">Appointments ({appts.length})</h2>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[500px] overflow-y-auto pr-1 text-xs">
              {appts.map((a) => (
                <div key={a.id} className="py-3 flex flex-wrap justify-between items-center gap-2">
                  <div>
                    <div className="font-semibold">#{a.id} • {a.patient_name} → {a.doctor_name}</div>
                    <div className="text-slate-500">{a.appointment_date} {a.slot_time}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusPill status={a.status} />
                    {a.status === 'CONFIRMED' && (
                      <div className="flex gap-2">
                        <button onClick={() => updateApptStatus(a.id, 'COMPLETED')} className="text-[#0F766E] dark:text-[#14B8A6] font-semibold">Complete</button>
                        <button onClick={() => updateApptStatus(a.id, 'CANCELLED')} className="text-red-600 font-semibold">Cancel</button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <h2 className="text-base font-bold text-slate-900 dark:text-white mb-3">Pharmacy Orders ({orders.length})</h2>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[500px] overflow-y-auto pr-1 text-xs">
              {orders.map((o) => (
                <div key={o.id} className="py-3 flex justify-between items-center gap-2">
                  <div>
                    <div className="font-semibold">Order #{o.id} • {o.patient_name}</div>
                    <div className="text-slate-500">₹{o.total_amount} • {(o.items || []).map((i) => `${i.medicine_name} x${i.qty}`).join(', ')}</div>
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
