import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { apiBase } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { Button, Card, EmptyState, ErrorBanner, Skeleton, useToast } from '../../components/UI';

export default function MyPrescriptions() {
  const { cart, addToCart } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [list, setList] = useState([]);
  const [meds, setMeds] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  const load = () => {
    setLoading(true);
    setErr('');
    Promise.all([
      api.get('/prescriptions', { params: { search } }),
      api.get('/medicines', { params: { limit: 100 } })
    ])
      .then(([r, m]) => {
        const rows = r.data.data || [];
        setList(rows);
        if (rows.length && !activeId) setActiveId(rows[0].id);
        setMeds(m.data.data || []);
      })
      .catch((e) => setErr(e.response?.data?.message || 'Failed to load prescriptions'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const activeRx = list.find((x) => x.id === activeId) || list[0];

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

  const cartTotal = cart.reduce((s, c) => s + Number(c.price) * c.qty, 0);
  const cartCount = cart.reduce((s, c) => s + c.qty, 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">+ MediCare — Prescription</h1>
          <p className="text-sm text-slate-500">View your prescriptions, print PDFs, and order prescribed medicines</p>
        </div>
        {activeRx && (
          <Button onClick={() => openPrint(activeRx.id)}>Download / Print PDF</Button>
        )}
      </div>

      <Card>
        <form onSubmit={(e) => { e.preventDefault(); load(); }} className="flex gap-2">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by doctor or notes..." className="flex-1 px-3.5 py-2 rounded-lg border border-slate-200 text-sm" />
          <Button type="submit">Search</Button>
        </form>
      </Card>

      {err && <ErrorBanner message={err} onRetry={load} />}
      {loading ? <Skeleton rows={3} /> : !list.length ? (
        <EmptyState icon="💊" title="No prescriptions yet" sub="Prescriptions written by your doctor will appear here." />
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            {list.length > 1 && (
              <div className="flex flex-wrap gap-2">
                {list.map((rx) => (
                  <button
                    key={rx.id}
                    onClick={() => setActiveId(rx.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold ${
                      activeRx?.id === rx.id ? 'bg-[#0F766E] text-white' : 'bg-white border border-slate-200 text-slate-700'
                    }`}
                  >
                    #RX-{rx.id} • {rx.doctor_name} ({rx.appointment_date})
                  </button>
                ))}
              </div>
            )}

            {activeRx && (
              <Card className="space-y-4">
                <div className="border-b border-slate-100 pb-3">
                  <div className="font-bold text-slate-800 text-base">Rx — {activeRx.doctor_name} ({activeRx.specialization})</div>
                  <div className="text-xs text-slate-500 mt-1">
                    Patient: {activeRx.patient_name} • {activeRx.appointment_date} • #RX-{activeRx.id}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-[#F0FDFA] text-slate-700">
                      <tr>
                        <th className="p-2.5">Medicine</th>
                        <th className="p-2.5">Dose</th>
                        <th className="p-2.5">Frequency</th>
                        <th className="p-2.5">Duration</th>
                        <th className="p-2.5">Qty</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(activeRx.items || []).map((it) => (
                        <tr key={it.id}>
                          <td className="p-2.5 font-semibold text-slate-800">{it.medicine_name}</td>
                          <td className="p-2.5">{it.dose}</td>
                          <td className="p-2.5">{it.frequency}</td>
                          <td className="p-2.5">{it.duration}</td>
                          <td className="p-2.5">{it.quantity}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="bg-slate-50 rounded-lg p-3 text-xs text-slate-700">
                  <strong>Advice:</strong> {activeRx.notes || 'Follow prescribed dosage.'}
                </div>
                <div className="text-[11px] text-slate-400 italic pt-2 border-t border-slate-100">
                  Doctor signature &amp; digital seal appear here.
                </div>
              </Card>
            )}
          </div>

          <Card className="flex flex-col justify-between gap-4">
            <div>
              <h2 className="text-sm font-bold text-slate-800">Pharmacy — Order Medicines</h2>
              <p className="text-xs text-slate-500 mt-0.5 mb-3">Stock is checked &amp; reduced on order</p>
              <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                {meds.slice(0, 8).map((m) => {
                  const unavailable = m.out_of_stock || m.expired;
                  return (
                    <div key={m.id} className="p-3 rounded-lg border border-slate-200 flex items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-bold text-slate-800">{m.name}</div>
                        <div className="text-xs text-slate-500">₹{m.price}</div>
                        {m.expired ? (
                          <div className="text-[11px] font-semibold text-red-600">Expired</div>
                        ) : m.out_of_stock ? (
                          <div className="text-[11px] font-semibold text-red-600">Out of stock</div>
                        ) : m.low_stock ? (
                          <div className="text-[11px] font-semibold text-amber-600">Low stock • {m.stock}</div>
                        ) : (
                          <div className="text-[11px] font-semibold text-emerald-600">In stock • {m.stock}</div>
                        )}
                      </div>
                      {unavailable ? (
                        <button disabled className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-400 text-xs font-semibold cursor-not-allowed">
                          Notify
                        </button>
                      ) : (
                        <Button onClick={() => { addToCart(m, 1); toast(`Added ${m.name}`); }}>Add</Button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              onClick={() => navigate(activeRx ? `/patient/pharmacy?rx=${activeRx.id}` : '/patient/pharmacy')}
              className="w-full py-2.5 rounded-lg bg-[#0F2A3D] hover:bg-[#163a54] text-white text-xs font-semibold"
            >
              View Cart ({cartCount}) • ₹{cartTotal.toFixed(0)} -&gt;
            </button>
          </Card>
        </div>
      )}
    </div>
  );
}
