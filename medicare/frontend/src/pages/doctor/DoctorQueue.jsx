import { useEffect, useState } from 'react';
import api from '../../api/client';
import { Card, EmptyState, ErrorBanner, Skeleton, StatusPill, useToast } from '../../components/UI';

export default function DoctorQueue() {
  const { toast } = useToast();
  const [queue, setQueue] = useState([]);
  const [meds, setMeds] = useState([]);
  const [labTests, setLabTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  const [rxAppt, setRxAppt] = useState(null);
  const [medSearch, setMedSearch] = useState('');
  const [notes, setNotes] = useState('');
  const [rxItems, setRxItems] = useState([]);

  const [labAppt, setLabAppt] = useState(null);
  const [selectedLabId, setSelectedLabId] = useState('');

  const load = () => {
    setLoading(true);
    setErr('');
    api.get('/doctor/queue')
      .then((r) => setQueue(r.data || []))
      .catch((e) => setErr(e.response?.data?.message || 'Failed to load queue'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    api.get('/medicines', { params: { limit: 100 } }).then((r) => setMeds(r.data.data || [])).catch(() => {});
    api.get('/lab-tests', { params: { limit: 100 } }).then((r) => setLabTests(r.data.data || [])).catch(() => {});
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/appointments/${id}/status`, { status });
      toast(`Marked ${status}`);
      load();
    } catch (e) {
      toast(e.response?.data?.message || 'Update failed', 'error');
    }
  };

  const addMedRow = (m) => {
    if (rxItems.some((i) => i.medicine_id === m.id)) return;
    setRxItems([...rxItems, { medicine_id: m.id, name: m.name, dose: '500mg', frequency: 'Twice daily', duration: '5 days', quantity: 10 }]);
  };

  const submitRx = async (e) => {
    e.preventDefault();
    if (!rxItems.length) return toast('Add at least one medicine', 'error');
    try {
      await api.post('/prescriptions', { appointment_id: rxAppt.id, notes, items: rxItems });
      toast('Prescription saved');
      setRxAppt(null);
      setRxItems([]);
      setNotes('');
      load();
    } catch (ex) {
      toast(ex.response?.data?.message || 'Failed to save Rx', 'error');
    }
  };

  const submitLab = async (e) => {
    e.preventDefault();
    if (!selectedLabId) return;
    try {
      await api.post('/lab-bookings', {
        lab_test_id: Number(selectedLabId),
        patient_id: labAppt.patient_id,
        booking_date: new Date().toISOString().slice(0, 10)
      });
      toast('Lab test ordered for patient');
      setLabAppt(null);
    } catch (ex) {
      toast(ex.response?.data?.message || 'Failed to order lab test', 'error');
    }
  };

  const filteredMeds = meds.filter((m) => m.name.toLowerCase().includes(medSearch.toLowerCase()));

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-[#0F2A3D]">Today's Patient Queue</h1>
      {err && <ErrorBanner message={err} onRetry={load} />}
      {loading ? <Skeleton rows={4} /> : !queue.length ? (
        <EmptyState title="No patients in today's queue" />
      ) : (
        <div className="space-y-3">
          {queue.map((q) => (
            <Card key={q.id} className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-[#F0FDFA] text-[#0F766E] text-xs font-bold">{q.slot_time}</span>
                  <span className="font-bold text-[#0F2A3D]">{q.patient_name}</span>
                  <StatusPill status={q.status} />
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  {q.age || '-'}y • {q.gender || '-'} • Blood: {q.blood_group || '-'} • Allergies: {q.allergies || 'None'}
                </div>
                <div className="text-sm text-slate-700 mt-1">Reason: {q.reason || 'Consultation'}</div>
              </div>

              <div className="flex flex-wrap gap-2">
                {q.status === 'CONFIRMED' && (
                  <>
                    <button onClick={() => updateStatus(q.id, 'COMPLETED')} className="px-3 py-1.5 rounded-lg bg-[#0F766E] text-white text-xs font-semibold">
                      Complete
                    </button>
                    <button onClick={() => updateStatus(q.id, 'NO_SHOW')} className="px-3 py-1.5 rounded-lg bg-red-50 text-red-700 text-xs font-semibold">
                      No-show
                    </button>
                  </>
                )}
                {!q.prescription_id && q.status !== 'NO_SHOW' && (
                  <button
                    onClick={() => { setRxAppt(q); setRxItems([]); setNotes(''); setMedSearch(''); }}
                    className="px-3 py-1.5 rounded-lg border border-[#0F766E] text-[#0F766E] text-xs font-semibold"
                  >
                    Write Rx
                  </button>
                )}
                {q.prescription_id && <span className="px-3 py-1.5 rounded-lg bg-teal-50 text-teal-800 text-xs font-semibold">Rx #{q.prescription_id}</span>}
                <button
                  onClick={() => { setLabAppt(q); setSelectedLabId(labTests[0]?.id || ''); }}
                  className="px-3 py-1.5 rounded-lg border text-xs font-semibold text-[#0F2A3D]"
                >
                  Order Lab
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {rxAppt && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-[#0F2A3D]">Write Prescription — {rxAppt.patient_name}</h3>
              <button onClick={() => setRxAppt(null)} className="text-slate-500">✕</button>
            </div>
            <div>
              <input
                value={medSearch}
                onChange={(e) => setMedSearch(e.target.value)}
                placeholder="Search medicine to add..."
                className="w-full px-3 py-2 rounded-lg border text-sm"
              />
              <div className="flex flex-wrap gap-1.5 mt-2 max-h-28 overflow-y-auto">
                {filteredMeds.slice(0, 12).map((m) => (
                  <button
                    type="button"
                    key={m.id}
                    onClick={() => addMedRow(m)}
                    className="px-2.5 py-1 rounded-full bg-[#F0FDFA] text-[#0F766E] text-xs font-medium hover:bg-teal-100"
                  >
                    + {m.name}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={submitRx} className="space-y-3">
              {rxItems.map((it, idx) => (
                <div key={it.medicine_id} className="grid grid-cols-2 sm:grid-cols-5 gap-2 p-2.5 rounded-lg bg-slate-50 text-xs items-center">
                  <div className="col-span-2 sm:col-span-1 font-semibold">{it.name}</div>
                  <input value={it.dose} onChange={(e) => { const c = [...rxItems]; c[idx].dose = e.target.value; setRxItems(c); }} placeholder="Dose" className="px-2 py-1 border rounded" required />
                  <input value={it.frequency} onChange={(e) => { const c = [...rxItems]; c[idx].frequency = e.target.value; setRxItems(c); }} placeholder="Freq" className="px-2 py-1 border rounded" required />
                  <input value={it.duration} onChange={(e) => { const c = [...rxItems]; c[idx].duration = e.target.value; setRxItems(c); }} placeholder="Duration" className="px-2 py-1 border rounded" required />
                  <div className="flex gap-1">
                    <input type="number" min={1} value={it.quantity} onChange={(e) => { const c = [...rxItems]; c[idx].quantity = Number(e.target.value); setRxItems(c); }} className="w-14 px-2 py-1 border rounded" required />
                    <button type="button" onClick={() => setRxItems(rxItems.filter((_, i) => i !== idx))} className="text-red-600 px-1">✕</button>
                  </div>
                </div>
              ))}
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Clinical notes & advice..."
                className="w-full px-3 py-2 rounded-lg border text-sm"
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setRxAppt(null)} className="px-4 py-2 rounded-lg border text-xs font-semibold">Cancel</button>
                <button className="px-5 py-2 rounded-lg bg-[#0F766E] text-white text-xs font-semibold">Save Prescription</button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {labAppt && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md space-y-4">
            <h3 className="text-lg font-bold text-[#0F2A3D]">Order Lab Test for {labAppt.patient_name}</h3>
            <form onSubmit={submitLab} className="space-y-4">
              <select value={selectedLabId} onChange={(e) => setSelectedLabId(e.target.value)} className="w-full px-3 py-2 rounded-lg border text-sm">
                {labTests.map((t) => <option key={t.id} value={t.id}>{t.name} (₹{t.price})</option>)}
              </select>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setLabAppt(null)} className="px-4 py-2 rounded-lg border text-xs font-semibold">Cancel</button>
                <button className="px-4 py-2 rounded-lg bg-[#0F766E] text-white text-xs font-semibold">Order Test</button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
