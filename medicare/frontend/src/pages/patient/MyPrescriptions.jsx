import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { apiBase } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { Card, EmptyState, ErrorBanner, Skeleton, useToast } from '../../components/UI';

export default function MyPrescriptions() {
  const { addToCart } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  const load = () => {
    setLoading(true);
    setErr('');
    api.get('/prescriptions')
      .then((r) => setList(r.data.data || []))
      .catch((e) => setErr(e.response?.data?.message || 'Failed to load prescriptions'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const orderMeds = (rx) => {
    let added = 0;
    for (const it of rx.items || []) {
      if (it.is_active && it.stock > 0) {
        addToCart({ id: it.medicine_id, name: it.medicine_name, price: Number(it.price), stock: it.stock }, Math.min(it.quantity, it.stock));
        added++;
      }
    }
    if (!added) return toast('No in-stock medicines in this prescription', 'error');
    toast(`Added ${added} item(s) to cart`);
    navigate(`/patient/pharmacy?rx=${rx.id}`);
  };

  const openPrint = async (id) => {
    try {
      const token = localStorage.getItem('medicare_token');
      const res = await fetch(`${apiBase}/prescriptions/${id}/print`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const html = await res.text();
      const w = window.open('', '_blank');
      if (w) {
        w.document.write(html);
        w.document.close();
      }
    } catch {
      toast('Unable to open print view', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-[#0F2A3D]">My Prescriptions</h1>
      {err && <ErrorBanner message={err} onRetry={load} />}
      {loading ? <Skeleton rows={3} /> : !list.length ? (
        <EmptyState title="No prescriptions yet" sub="Prescriptions written by your doctor will appear here." />
      ) : (
        <div className="space-y-4">
          {list.map((rx) => (
            <Card key={rx.id} className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-bold text-[#0F2A3D]">Rx #{rx.id} • {rx.doctor_name}</div>
                  <div className="text-xs text-[#0F766E] font-semibold">{rx.specialization} • Visit: {rx.appointment_date}</div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => openPrint(rx.id)} className="px-3 py-1.5 rounded-lg border text-xs font-semibold">
                    Print
                  </button>
                  <button onClick={() => orderMeds(rx)} className="px-3 py-1.5 rounded-lg bg-[#0F766E] text-white text-xs font-semibold">
                    Order Medicines
                  </button>
                </div>
              </div>
              {rx.notes && <p className="text-sm text-slate-600 bg-slate-50 p-3 rounded-lg">{rx.notes}</p>}
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#F0FDFA] text-[#0F2A3D]">
                    <tr>
                      <th className="p-2">Medicine</th>
                      <th className="p-2">Dose</th>
                      <th className="p-2">Frequency</th>
                      <th className="p-2">Duration</th>
                      <th className="p-2">Qty</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {(rx.items || []).map((it) => (
                      <tr key={it.id}>
                        <td className="p-2 font-medium">{it.medicine_name}</td>
                        <td className="p-2">{it.dose}</td>
                        <td className="p-2">{it.frequency}</td>
                        <td className="p-2">{it.duration}</td>
                        <td className="p-2">{it.quantity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
