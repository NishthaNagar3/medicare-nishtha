import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { apiBase } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { Button, Card, EmptyState, ErrorBanner, Modal, Skeleton, useToast } from '../../components/UI';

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
  const [printHtml, setPrintHtml] = useState('');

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

  const openPrintModal = async (id) => {
    try {
      const token = localStorage.getItem('medicare_token');
      const res = await fetch(`${apiBase}/prescriptions/${id}/print`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPrintHtml(await res.text());
    } catch {
      toast('Unable to load print view', 'error');
    }
  };

  const printNow = () => {
    const w = window.open('', '_blank');
    if (w) { w.document.write(printHtml); w.document.close(); }
  };

  const cartTotal = cart.reduce((s, c) => s + Number(c.price) * c.qty, 0);
  const cartCount = cart.reduce((s, c) => s + c.qty, 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">+ MediCare — Prescriptions</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Verified e-prescriptions linked to your consultations</p>
        </div>
        {activeRx && (
          <Button onClick={() => openPrintModal(activeRx.id)}>Download / Print PDF</Button>
        )}
      </div>

      <Card>
        <form onSubmit={(e) => { e.preventDefault(); load(); }} className="flex gap-2">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by doctor or clinical notes..." className="flex-1 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-teal-400/20 bg-white/85 dark:bg-[#08161E]/85 text-sm" />
          <Button type="submit">Search</Button>
        </form>
      </Card>

      {err && <ErrorBanner message={err} onRetry={load} />}
      {loading ? <Skeleton rows={3} /> : !list.length ? (
        <EmptyState icon="💊" title="No prescriptions yet" sub="Prescriptions written by your doctor will appear here." />
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex flex-wrap gap-2">
              {list.map((rx) => (
                <button
                  key={rx.id}
                  onClick={() => setActiveId(rx.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                    activeRx?.id === rx.id
                      ? 'bg-[#0F766E] dark:bg-[#14B8A6] text-white dark:text-slate-950 shadow-sm'
                      : 'glass-card text-slate-700 dark:text-slate-300'
                  }`}
                >
                  #RX-{rx.id} • {rx.doctor_name}
                </button>
              ))}
            </div>

            {activeRx && (
              <Card className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-200 dark:border-slate-700 pb-3">
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white text-base">Rx — {activeRx.doctor_name} ({activeRx.specialization})</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Patient: {activeRx.patient_name} • {activeRx.appointment_date} • #RX-{activeRx.id}
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-[11px] font-semibold">
                    ✓ Verified e-Rx Record
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-[#F0FDFA] dark:bg-teal-950/40 text-slate-700 dark:text-slate-200">
                      <tr>
                        <th className="p-2.5">Medicine</th>
                        <th className="p-2.5">Dose</th>
                        <th className="p-2.5">Frequency</th>
                        <th className="p-2.5">Duration</th>
                        <th className="p-2.5">Qty</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {(activeRx.items || []).map((it) => (
                        <tr key={it.id}>
                          <td className="p-2.5 font-semibold">{it.medicine_name}</td>
                          <td className="p-2.5">{it.dose}</td>
                          <td className="p-2.5">{it.frequency}</td>
                          <td className="p-2.5">{it.duration}</td>
                          <td className="p-2.5">{it.quantity}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="bg-slate-50/90 dark:bg-[#0D232E]/80 border border-slate-200/70 dark:border-teal-400/20 rounded-lg p-3 text-xs">
                  <strong>Advice:</strong> {activeRx.notes || 'Follow prescribed dosage.'}
                </div>
                <div className="text-[11px] text-slate-400 italic pt-2 border-t border-slate-200 dark:border-slate-700">
                  Linked to appointment #{activeRx.appointment_id} • Verified clinical record.
                </div>
              </Card>
            )}
          </div>

          <Card className="flex flex-col justify-between gap-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Pharmacy — Order Medicines</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-3">Stock is checked &amp; reduced on order</p>
              <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                {meds.slice(0, 8).map((m) => {
                  const unavailable = m.out_of_stock || m.expired;
                  return (
                    <div key={m.id} className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-bold">{m.name}</div>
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
                        <button disabled className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-[#08161E]/75 text-slate-400 dark:text-slate-500 text-xs font-semibold cursor-not-allowed">
                          Notify
                        </button>
                      ) : (
                        <Button onClick={() => { addToCart(m, 1); toast(`Added ${m.name} to cart`); }}>Add</Button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <Button variant="navy" className="w-full py-2.5" onClick={() => navigate(activeRx ? `/patient/pharmacy?rx=${activeRx.id}` : '/patient/pharmacy')}>
              View Cart ({cartCount}) • ₹{cartTotal.toFixed(0)} -&gt;
            </Button>
          </Card>
        </div>
      )}

      <Modal open={!!printHtml} onClose={() => setPrintHtml('')} title={`Prescription Preview (#RX-${activeRx?.id})`} maxWidth="max-w-2xl">
        <iframe title="Rx Preview" srcDoc={printHtml} className="w-full h-96 rounded-lg border border-slate-200 bg-white" />
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setPrintHtml('')}>Close</Button>
          <Button onClick={printNow}>Print / Save PDF</Button>
        </div>
      </Modal>
    </div>
  );
}
